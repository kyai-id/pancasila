import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  DOORS_DATA,
  DEFAULT_LEADERBOARD_RECORDS,
  GENERATED_ASSETS,
  LayoutDef,
  LeaderboardRecord,
  MeshSymbolType,
} from './data/curriculumData';
import { soundEngine } from './utils/soundEngine';
import {
  StudentVideoRecord,
  saveVideoRecordToDB,
  getAllVideosFromDB,
  clearAllVideosDB,
  compressVideoWithQualityPreserved,
} from './utils/videoDb';
import {
  Point2D,
  CompletedPipeLine,
  pointToSegmentDistance,
  segmentCrossesExistingLines,
  computeSmartNonIntersectingPath,
} from './utils/pathLogic';
import {
  SambungMenyambungTitleLockup,
  PancasilaCharacterHero,
  BespokeSymbolIcon,
  IconAudioWave,
  IconFullscreenFrame,
  IconTrophyChalice,
  IconTeacherVault,
  IconGatePortal,
  IconHomeLobby,
  IconUndoPipe,
  IconResetBoard,
  IconSmartHint,
  IconAwardSeal,
  IconVideoReel,
  IconCheckCrest,
  IconLockCrest,
} from './components/BespokeIcons';
import { ThreeCanvas, SceneMode, GameplayNode3D, CenterWalker3D } from './components/ThreeCanvas';
import { CertificateScreen } from './components/CertificateScreen';
import {
  ValveChallengeModal,
  LeaderboardModal,
  TeacherAuthModal,
  TeacherDashboardModal,
  StudentScoreShareModal,
} from './components/GameModals';
import {
  RECORDS_STORAGE_KEY,
  PROFILES_STORAGE_KEY,
  loadRecordsFromStorage,
  loadStudentProfile,
  persistStudentSessionProgress,
  importScoreTokensFromText,
  upsertStudentRecord,
  deleteStudentRecord,
  removeDemoRecordsOnly,
  consumeUrlScoreAndCloudParams,
  subscribeToScoreUpdates,
} from './utils/scoreSync';

type ScreenView = 'LOGIN' | 'DOORS_HUB' | 'DOOR_PROJECT' | 'GAMEPLAY' | 'CERTIFICATE';

interface BoardNode {
  id: string;
  pairId: string;
  role: 'source' | 'target';
  slotIndex: number;
  totalSlots: number;
  meshType: MeshSymbolType;
  color: string;
  title: string;
  info: string;
  baseX: number;
  baseY: number;
  x: number;
  y: number;
  ampX: number;
  ampY: number;
  speedX: number;
  speedY: number;
  phaseX: number;
  phaseY: number;
  connected: boolean;
}

interface WrongLineFlash {
  points: Point2D[];
  createdAt: number;
}

interface BurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  life: number;
}

interface CenterWalker {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  angle: number;
}

export default function App() {
  // Core Navigation & Player State
  const [screen, setScreen] = useState<ScreenView>('LOGIN');
  const [playerName, setPlayerName] = useState('');
  const [playerClass, setPlayerClass] = useState<'4A' | '4B' | '4C' | ''>('');
  const [autoFullscreenOnStart, setAutoFullscreenOnStart] = useState(true);
  const [loginError, setLoginError] = useState<string | null>(null);

  // Audio & Fullscreen State
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Progression & Assessment State
  const [completedLayoutIds, setCompletedLayoutIds] = useState<string[]>([]);
  const [layoutScores, setLayoutScores] = useState<Record<string, number>>({});
  const [projectSubmitted, setProjectSubmitted] = useState(false);
  const [totalAttempts, setTotalAttempts] = useState(0);
  const [correctAttempts, setCorrectAttempts] = useState(0);
  const [currentLayoutId, setCurrentLayoutId] = useState<string>('d1_l1');
  const [hintsLeft, setHintsLeft] = useState<number>(2);
  const [teacherUnlockAll, setTeacherUnlockAll] = useState(false);

  // Door Lock Notice
  const [doorLockNotice, setDoorLockNotice] = useState<string | null>(null);

  // Modals State
  const [showValveModal, setShowValveModal] = useState(false);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [showTeacherAuth, setShowTeacherAuth] = useState(false);
  const [showTeacherDashboard, setShowTeacherDashboard] = useState(false);
  const [showShareScoreModal, setShowShareScoreModal] = useState(false);
  const [urlImportNotice, setUrlImportNotice] = useState<string | null>(null);
  const [leaderboardRecords, setLeaderboardRecords] = useState<LeaderboardRecord[]>(() =>
    loadRecordsFromStorage()
  );
  const [studentVideos, setStudentVideos] = useState<StudentVideoRecord[]>([]);

  // Video Project Upload State
  const [isCompressing, setIsCompressing] = useState(false);
  const [compressPercent, setCompressPercent] = useState(0);
  const [compressedVideoBlob, setCompressedVideoBlob] = useState<Blob | null>(null);
  const [compressedVideoUrl, setCompressedVideoUrl] = useState<string | null>(null);
  const [compressionSummary, setCompressionSummary] = useState<string | null>(null);

  // Gameplay Local Pop-up Inspector (Anchored near the tapped object)
  const [popupNode, setPopupNode] = useState<{
    id: string;
    title: string;
    info: string;
    role: 'source' | 'target';
    meshType: MeshSymbolType;
    color: string;
    x: number;
    y: number;
  } | null>(null);

  // Connected Pair Topic Explanation Pop-up (Appears when 2 objects are connected accurately)
  const [connectedTopicToast, setConnectedTopicToast] = useState<{
    pairId: string;
    sourceTitle: string;
    targetTitle: string;
    sourceMesh: MeshSymbolType;
    targetMesh: MeshSymbolType;
    color: string;
    summary: string;
  } | null>(null);

  const [connectedCount, setConnectedCount] = useState(0);
  const [layoutVersion, setLayoutVersion] = useState(0);

  // Live 60fps Refs Shared Between 2D Canvas and Three.js WebGL Scene
  const nodesLiveRef = useRef<GameplayNode3D[]>([]);
  const walkersLiveRef = useRef<CenterWalker3D[]>([]);
  const drawCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const boardRef = useRef<{
    nodes: BoardNode[];
    walkers: CenterWalker[];
    completedLines: CompletedPipeLine[];
    wrongLines: WrongLineFlash[];
    activeStroke: {
      startNode: BoardNode;
      points: Point2D[];
      lastTickLen: number;
    } | null;
    hintRoute: {
      sourceId: string;
      targetId: string;
      points: Point2D[];
      expiresAt: number;
    } | null;
    particles: BurstParticle[];
    pointerDownPos: Point2D | null;
    didDragMove: boolean;
    activeNodeId: string | null;
  }>({
    nodes: [],
    walkers: [],
    completedLines: [],
    wrongLines: [],
    activeStroke: null,
    hintRoute: null,
    particles: [],
    pointerDownPos: null,
    didDragMove: false,
    activeNodeId: null,
  });

  // Track Fullscreen Changes
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Auto-import ?skor=SM4-... URL tokens and subscribe to live cross-tab score updates
  useEffect(() => {
    const { importedStudentName, records } = consumeUrlScoreAndCloudParams();
    if (importedStudentName) {
      setLeaderboardRecords(records);
      setUrlImportNotice(
        `Berhasil mengumpulkan data skor murid (${importedStudentName}) ke Dashboard Guru!`
      );
      window.setTimeout(() => setUrlImportNotice(null), 5000);
    }
    const unsubscribe = subscribeToScoreUpdates(() => {
      setLeaderboardRecords(loadRecordsFromStorage());
    });
    return unsubscribe;
  }, []);

  // Auto-close centered topic explanation pop-up after optimal reading duration (3.2s)
  useEffect(() => {
    if (!connectedTopicToast) return;
    const timer = window.setTimeout(() => {
      setConnectedTopicToast(null);
    }, 3200);
    return () => window.clearTimeout(timer);
  }, [connectedTopicToast]);

  // Auto-close tapped object explanation pop-up after 2.8s
  useEffect(() => {
    if (!popupNode) return;
    const timer = window.setTimeout(() => {
      setPopupNode(null);
    }, 2800);
    return () => window.clearTimeout(timer);
  }, [popupNode]);

  const requestFullscreenSafe = useCallback(() => {
    if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().catch(() => {});
    }
  }, []);

  const toggleFullscreen = useCallback(() => {
    soundEngine.playTone(640, 'sine', 0.1, 0.08);
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  const handleToggleMute = useCallback(() => {
    const muted = soundEngine.toggleMute();
    setIsMuted(muted);
  }, []);

  // Total Score & Accuracy Computation
  const totalScore = useMemo(() => {
    const sum = Object.values(layoutScores).reduce((acc, v) => acc + v, 0);
    return sum + (projectSubmitted ? 500 : 0);
  }, [layoutScores, projectSubmitted]);

  const accuracyPercent = useMemo(() => {
    if (totalAttempts <= 0) return 100;
    return Math.min(100, Math.round((correctAttempts / totalAttempts) * 100));
  }, [totalAttempts, correctAttempts]);

  const isDoor1Completed = useMemo(
    () =>
      teacherUnlockAll ||
      DOORS_DATA[0].layouts.every((l) => completedLayoutIds.includes(l.id)),
    [completedLayoutIds, teacherUnlockAll]
  );

  const isDoor2Completed = useMemo(
    () =>
      teacherUnlockAll ||
      DOORS_DATA[1].layouts.every((l) => completedLayoutIds.includes(l.id)),
    [completedLayoutIds, teacherUnlockAll]
  );

  const currentLayoutObj = useMemo(() => {
    const all = [...DOORS_DATA[0].layouts, ...DOORS_DATA[1].layouts];
    return all.find((l) => l.id === currentLayoutId) || DOORS_DATA[0].layouts[0];
  }, [currentLayoutId]);

  // Persist Player Record & Individual Student Profile to LocalStorage + Optional Cloud Sync
  const savePlayerProgressRecord = useCallback(
    (
      nextCompletedIds: string[],
      nextScores: Record<string, number>,
      nextProjectDone: boolean,
      nextTotalAtt: number,
      nextCorrectAtt: number,
      overrideName?: string,
      overrideClass?: '4A' | '4B' | '4C'
    ) => {
      const targetName = (overrideName ?? playerName).trim();
      const targetClass = overrideClass ?? playerClass;
      if (!targetName || !targetClass) return;

      const updatedRecords = persistStudentSessionProgress({
        playerName: targetName,
        playerClass: targetClass,
        completedLayoutIds: nextCompletedIds,
        layoutScores: nextScores,
        projectSubmitted: nextProjectDone,
        totalAttempts: nextTotalAtt,
        correctAttempts: nextCorrectAtt,
      });
      setLeaderboardRecords(updatedRecords);
    },
    [playerName, playerClass]
  );

  // Active Student Leaderboard Record (for Setor Skor Modal)
  const activeStudentRecord = useMemo<LeaderboardRecord>(() => {
    const d1Count = DOORS_DATA[0].layouts.filter((l) => completedLayoutIds.includes(l.id)).length;
    const d2Count = DOORS_DATA[1].layouts.filter((l) => completedLayoutIds.includes(l.id)).length;
    const now = new Date();
    const timeStr =
      now.toLocaleDateString('id-ID') +
      ' ' +
      now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    return {
      name: playerName || 'Murid',
      className: (playerClass || '4A') as '4A' | '4B' | '4C',
      score: totalScore,
      door1Done: d1Count,
      door2Done: d2Count,
      projectDone: projectSubmitted,
      accuracy: accuracyPercent,
      completedAt: timeStr,
      isDemo: false,
    };
  }, [playerName, playerClass, totalScore, completedLayoutIds, projectSubmitted, accuracyPercent]);

  /**
   * Compute Best Non-Parallel, Asymmetric Staggered Positions + Dynamic Level Motion
   * - Generous left & right padding (`marginX`) so objects never touch screen edges.
   * - Top and bottom objects are staggered horizontally and vertically so they are NOT parallel/aligned.
   * - Middle area stays completely empty and clean.
   * - Higher levels have dynamic harmonic movement (`ampX`, `ampY`, `speedX`, `speedY`).
   */
  const positionNodesForViewport = useCallback((lay: LayoutDef, preserveConnections = false) => {
    const W = window.innerWidth;
    const H = window.innerHeight;
    const isMobile = W < 640;

    // Safe horizontal distance from left and right edges
    const marginX = isMobile ? Math.max(56, W * 0.16) : Math.max(110, W * 0.17);
    const usableW = Math.max(160, W - marginX * 2);

    // Difficulty tier (1 to 9) scales dynamic motion
    const globalDifficulty = lay.doorId === 1 ? lay.num : lay.num + 2;
    const maxAmpX = isMobile
      ? Math.min(20, 4 + globalDifficulty * 1.8)
      : Math.min(34, 6 + globalDifficulty * 2.8);
    const maxAmpY = isMobile
      ? Math.min(14, 3 + globalDifficulty * 1.2)
      : Math.min(22, 4 + globalDifficulty * 1.8);
    const baseSpeed = 0.55 + globalDifficulty * 0.13;

    // Stagger patterns so top and bottom nodes are non-collinear and organically distributed
    const topYOffsets = [-0.035, 0.04, -0.02, 0.045, -0.03];
    const botYOffsets = [0.035, -0.04, 0.025, -0.035, 0.03];
    const topXShifts = [-0.03, 0.025, -0.02, 0.03, -0.025];
    const botXShifts = [0.04, -0.03, 0.035, -0.025, 0.03];

    boardRef.current.nodes.forEach((n, idx) => {
      const count = n.totalSlots;
      const baseFrac = count === 1 ? 0.5 : n.slotIndex / (count - 1);

      if (n.role === 'source') {
        const xShift = topXShifts[n.slotIndex % topXShifts.length];
        const yOff = topYOffsets[n.slotIndex % topYOffsets.length];
        const clampedFrac = Math.max(0.02, Math.min(0.98, baseFrac + xShift));
        n.baseX = marginX + clampedFrac * usableW;
        n.baseY = Math.max(122, Math.min(H * 0.36, H * (0.25 + yOff)));
      } else {
        const xShift = botXShifts[n.slotIndex % botXShifts.length];
        const yOff = botYOffsets[n.slotIndex % botYOffsets.length];
        const clampedFrac = Math.max(0.02, Math.min(0.98, baseFrac + xShift));
        n.baseX = marginX + clampedFrac * usableW;
        n.baseY = Math.max(H * 0.65, Math.min(H - 92, H * (0.76 + yOff)));
      }

      n.x = n.baseX;
      n.y = n.baseY;
      n.ampX = maxAmpX * (0.75 + (idx % 3) * 0.15);
      n.ampY = maxAmpY * (0.75 + ((idx + 1) % 3) * 0.15);
      n.speedX = baseSpeed * (idx % 2 === 0 ? 1 : -0.88);
      n.speedY = baseSpeed * 0.82 * (idx % 2 === 0 ? 0.9 : -1.05);
      n.phaseX = idx * 1.35 + (n.role === 'target' ? 0.8 : 0);
      n.phaseY = idx * 1.95 + (n.role === 'target' ? 1.6 : 0);
    });

    // Sync initial live ref for ThreeCanvas
    nodesLiveRef.current = boardRef.current.nodes.map((n) => ({
      id: n.id,
      meshType: n.meshType,
      color: n.connected ? '#10B981' : n.color,
      x: n.x,
      y: n.y,
      connected: n.connected,
      selected: boardRef.current.activeNodeId === n.id,
    }));

    // Spawn Center Patrolling Challenge Obstacles (Walkers that cross the center and dynamically avoid lines)
    if (!preserveConnections || boardRef.current.walkers.length === 0) {
      const walkerCount = lay.pairs.length >= 4 ? 2 : 1;
      const walkerSpeed = (isMobile ? 1.45 : 2.1) + globalDifficulty * 0.16;
      const walkerRadius = isMobile ? 17 : 21;
      const newWalkers: CenterWalker[] = [];

      for (let i = 0; i < walkerCount; i++) {
        const startFrac = walkerCount === 1 ? 0.5 : i === 0 ? 0.28 : 0.72;
        const wx = marginX + startFrac * usableW;
        const wy = H * (i % 2 === 0 ? 0.47 : 0.53);
        const dirX = i % 2 === 0 ? 1 : -1;
        const dirY = i % 2 === 0 ? 0.45 : -0.45;
        newWalkers.push({
          id: `walker_${i}`,
          x: wx,
          y: wy,
          vx: dirX * walkerSpeed,
          vy: dirY * walkerSpeed,
          radius: walkerRadius,
          angle: i * Math.PI * 0.5,
        });
      }
      boardRef.current.walkers = newWalkers;
    }

    walkersLiveRef.current = boardRef.current.walkers.map((w) => ({
      id: w.id,
      x: w.x,
      y: w.y,
      angle: w.angle,
    }));

    if (!preserveConnections) {
      boardRef.current.completedLines = [];
      boardRef.current.wrongLines = [];
      boardRef.current.activeStroke = null;
      boardRef.current.hintRoute = null;
    }

    setLayoutVersion((v) => v + 1);
  }, []);

  // Launch a Gameplay Layout Directly
  const launchLayout = useCallback(
    (layoutId: string) => {
      const all = [...DOORS_DATA[0].layouts, ...DOORS_DATA[1].layouts];
      const lay = all.find((l) => l.id === layoutId);
      if (!lay) return;

      soundEngine.playConnectSuccess();
      setCurrentLayoutId(layoutId);
      setHintsLeft(2);
      setPopupNode(null);
      setConnectedTopicToast(null);
      setShowValveModal(false);
      setConnectedCount(0);
      boardRef.current.activeNodeId = null;

      const count = lay.pairs.length;
      const targetOrder = lay.pairs.map((_, i) => i);
      for (let i = targetOrder.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [targetOrder[i], targetOrder[j]] = [targetOrder[j], targetOrder[i]];
      }
      if (count >= 2 && targetOrder.every((val, idx) => val === idx)) {
        [targetOrder[0], targetOrder[1]] = [targetOrder[1], targetOrder[0]];
      }

      const nodes: BoardNode[] = [];
      lay.pairs.forEach((p, idx) => {
        nodes.push({
          id: `src_${p.pairId}`,
          pairId: p.pairId,
          role: 'source',
          slotIndex: idx,
          totalSlots: count,
          meshType: p.sourceMesh,
          color: p.color,
          title: p.sourceTitle,
          info: p.sourceInfo,
          baseX: 0,
          baseY: 0,
          x: 0,
          y: 0,
          ampX: 0,
          ampY: 0,
          speedX: 0,
          speedY: 0,
          phaseX: 0,
          phaseY: 0,
          connected: false,
        });
      });

      targetOrder.forEach((pairIdx, slotIdx) => {
        const p = lay.pairs[pairIdx];
        nodes.push({
          id: `tgt_${p.pairId}`,
          pairId: p.pairId,
          role: 'target',
          slotIndex: slotIdx,
          totalSlots: count,
          meshType: p.targetMesh,
          color: p.color,
          title: p.targetTitle,
          info: p.targetInfo,
          baseX: 0,
          baseY: 0,
          x: 0,
          y: 0,
          ampX: 0,
          ampY: 0,
          speedX: 0,
          speedY: 0,
          phaseX: 0,
          phaseY: 0,
          connected: false,
        });
      });

      boardRef.current.nodes = nodes;
      positionNodesForViewport(lay, false);
      setScreen('GAMEPLAY');
    },
    [positionNodesForViewport]
  );

  /**
   * Clicking Gate 1 or Gate 2 immediately enters Gameplay at the current active level!
   */
  const handleEnterGateDirectly = useCallback(
    (doorId: number) => {
      setDoorLockNotice(null);
      if (doorId === 1) {
        const nextUncompleted =
          DOORS_DATA[0].layouts.find((l) => !completedLayoutIds.includes(l.id)) ||
          DOORS_DATA[0].layouts[0];
        launchLayout(nextUncompleted.id);
      } else if (doorId === 2) {
        const nextUncompleted =
          DOORS_DATA[1].layouts.find((l) => !completedLayoutIds.includes(l.id)) ||
          DOORS_DATA[1].layouts[0];
        launchLayout(nextUncompleted.id);
      } else if (doorId === 3) {
        soundEngine.playConnectSuccess();
        setScreen('DOOR_PROJECT');
      }
    },
    [completedLayoutIds, launchLayout]
  );

  // Keep Draw Canvas Sized & Reposition on Viewport Resize
  useEffect(() => {
    const onResize = () => {
      const c = drawCanvasRef.current;
      if (c) {
        c.width = window.innerWidth;
        c.height = window.innerHeight;
      }
      if (screen === 'GAMEPLAY') {
        positionNodesForViewport(currentLayoutObj, true);
      } else {
        setLayoutVersion((v) => v + 1);
      }
    };
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [screen, currentLayoutObj, positionNodesForViewport]);

  const spawnBurstParticles = useCallback((x: number, y: number, color: string, count = 16) => {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.35;
      const speed = 1.6 + Math.random() * 3.4;
      boardRef.current.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color,
        life: 1.0,
      });
    }
  }, []);

  /**
   * Check if a line segment passes through ANY other object or moving center challenge walker
   * ("garis tidak dapat menembus objek")
   */
  const segmentPassesThroughAnyObject = (
    A: Point2D,
    B: Point2D,
    ignoreNodeAId: string,
    ignoreNodeBId?: string
  ): boolean => {
    const isMobile = window.innerWidth < 640;
    const hitRadius = isMobile ? 25 : 30;
    for (const n of boardRef.current.nodes) {
      if (n.id === ignoreNodeAId || (ignoreNodeBId && n.id === ignoreNodeBId)) continue;
      if (pointToSegmentDistance({ x: n.x, y: n.y }, A, B) < hitRadius) {
        return true;
      }
    }
    // Also check moving center challenge walkers
    for (const w of boardRef.current.walkers) {
      if (pointToSegmentDistance({ x: w.x, y: w.y }, A, B) < w.radius + 4) {
        return true;
      }
    }
    return false;
  };

  // Finalize Line Connection (ONLY triggered when drawing a line!)
  const finalizeStrokeConnection = useCallback(
    (nodeA: BoardNode, nodeB: BoardNode, points: Point2D[]) => {
      const nextTotalAtt = totalAttempts + 1;
      setTotalAttempts(nextTotalAtt);

      if (nodeA.pairId === nodeB.pairId) {
        const nextCorrectAtt = correctAttempts + 1;
        setCorrectAttempts(nextCorrectAtt);
        nodeA.connected = true;
        nodeB.connected = true;
        boardRef.current.completedLines.push({
          pairId: nodeA.pairId,
          points: [...points],
          color: '#10B981',
        });
        boardRef.current.hintRoute = null;
        boardRef.current.activeNodeId = null;

        soundEngine.playConnectSuccess();
        spawnBurstParticles(nodeA.x, nodeA.y, '#10B981', 16);
        spawnBurstParticles(nodeB.x, nodeB.y, '#10B981', 16);

        const doneCount = boardRef.current.completedLines.length;
        setConnectedCount(doneCount);
        setPopupNode(null);

        // Award real-time connection score for this level and save immediately to Teacher Dashboard
        const isAllPairsConnected = doneCount === currentLayoutObj.pairs.length;
        const boardConnectionScore =
          doneCount * 60 + (isAllPairsConnected ? 100 : 0);
        const nextScores = {
          ...layoutScores,
          [currentLayoutObj.id]: Math.max(
            layoutScores[currentLayoutObj.id] || 0,
            boardConnectionScore
          ),
        };
        setLayoutScores(nextScores);
        savePlayerProgressRecord(
          completedLayoutIds,
          nextScores,
          projectSubmitted,
          nextTotalAtt,
          nextCorrectAtt
        );

        // Show memorable kid-friendly explanation pop-up for the newly connected pair
        const matchedPair = currentLayoutObj.pairs.find((p) => p.pairId === nodeA.pairId);
        if (matchedPair) {
          setConnectedTopicToast({
            pairId: matchedPair.pairId,
            sourceTitle: matchedPair.sourceTitle,
            targetTitle: matchedPair.targetTitle,
            sourceMesh: matchedPair.sourceMesh,
            targetMesh: matchedPair.targetMesh,
            color: matchedPair.color,
            summary: matchedPair.connectSummary,
          });
        }

        if (isAllPairsConnected) {
          window.setTimeout(() => {
            setConnectedTopicToast(null);
            soundEngine.playFanfare();
            setShowValveModal(true);
          }, 2600);
        }
      } else {
        soundEngine.playConnectWrong();
        boardRef.current.wrongLines.push({
          points: [...points],
          createdAt: performance.now(),
        });
        boardRef.current.activeNodeId = null;
        spawnBurstParticles(nodeB.x, nodeB.y, '#F43F5E', 14);
        savePlayerProgressRecord(
          completedLayoutIds,
          layoutScores,
          projectSubmitted,
          nextTotalAtt,
          correctAttempts
        );
      }
    },
    [
      currentLayoutObj.id,
      currentLayoutObj.pairs,
      spawnBurstParticles,
      totalAttempts,
      correctAttempts,
      layoutScores,
      completedLayoutIds,
      projectSubmitted,
      savePlayerProgressRecord,
    ]
  );

  // Find Closest Node on Board
  const findNodeAtPoint = (px: number, py: number, radius = 38): BoardNode | null => {
    let best: BoardNode | null = null;
    let bestDist = radius;
    for (const n of boardRef.current.nodes) {
      const d = Math.hypot(px - n.x, py - n.y);
      if (d <= bestDist) {
        bestDist = d;
        best = n;
      }
    }
    return best;
  };

  /**
   * Pointer Down:
   * - Pressing an object shows its concise pop-up text near the pressed object.
   * - Pressing NEVER auto-connects objects; connection ONLY happens when drawing a line.
   */
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (screen !== 'GAMEPLAY') return;
    soundEngine.init();
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;

    boardRef.current.pointerDownPos = { x: px, y: py };
    boardRef.current.didDragMove = false;

    const hitNode = findNodeAtPoint(px, py, 38);
    if (!hitNode) {
      setPopupNode(null);
      boardRef.current.activeNodeId = null;
      return;
    }

    // Show concise pop-up near the pressed object
    soundEngine.playTapInspect();
    boardRef.current.activeNodeId = hitNode.id;
    setPopupNode({
      id: hitNode.id,
      title: hitNode.title,
      info: hitNode.info,
      role: hitNode.role,
      meshType: hitNode.meshType,
      color: hitNode.color,
      x: hitNode.x,
      y: hitNode.y,
    });

    if (hitNode.connected) {
      return;
    }

    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic capture error
    }

    boardRef.current.activeStroke = {
      startNode: hitNode,
      points: [{ x: hitNode.x, y: hitNode.y }],
      lastTickLen: 0,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const stroke = boardRef.current.activeStroke;
    if (!stroke) return;
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;

    if (
      boardRef.current.pointerDownPos &&
      Math.hypot(px - boardRef.current.pointerDownPos.x, py - boardRef.current.pointerDownPos.y) > 9
    ) {
      boardRef.current.didDragMove = true;
    }

    const pts = stroke.points;
    // Keep first point locked to the moving startNode
    pts[0] = { x: stroke.startNode.x, y: stroke.startNode.y };
    const lastPt = pts[pts.length - 1];
    const stepDist = Math.hypot(px - lastPt.x, py - lastPt.y);
    if (stepDist < 6) return;

    // Backtrack erasing if pulling finger back along drawn line
    if (pts.length >= 3) {
      const prevPt = pts[pts.length - 2];
      if (Math.hypot(px - prevPt.x, py - prevPt.y) < stepDist * 0.78) {
        pts.pop();
        return;
      }
    }

    const nextPt = { x: px, y: py };

    // Check if entering a valid partner node on the opposite row
    const snapTarget = findNodeAtPoint(px, py, 32);
    if (
      snapTarget &&
      boardRef.current.didDragMove &&
      snapTarget.id !== stroke.startNode.id &&
      snapTarget.role !== stroke.startNode.role &&
      !snapTarget.connected
    ) {
      const finalPt = { x: snapTarget.x, y: snapTarget.y };
      if (
        !segmentPassesThroughAnyObject(lastPt, finalPt, stroke.startNode.id, snapTarget.id) &&
        !segmentCrossesExistingLines(lastPt, finalPt, boardRef.current.completedLines, 3)
      ) {
        pts.push(finalPt);
        finalizeStrokeConnection(stroke.startNode, snapTarget, pts);
        boardRef.current.activeStroke = null;
        return;
      }
    }

    // Block line from passing through any other object or crossing existing lines
    if (
      segmentPassesThroughAnyObject(lastPt, nextPt, stroke.startNode.id) ||
      segmentCrossesExistingLines(lastPt, nextPt, boardRef.current.completedLines, 4)
    ) {
      soundEngine.playBlocked();
      spawnBurstParticles(lastPt.x, lastPt.y, '#F43F5E', 4);
      return;
    }

    pts.push(nextPt);
    stroke.lastTickLen += stepDist;
    if (stroke.lastTickLen >= 42) {
      soundEngine.playDrawTick(pts.length);
      stroke.lastTickLen = 0;
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const stroke = boardRef.current.activeStroke;
    if (!stroke) return;
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;

    // Only connect if the player actually drew a line (didDragMove === true)
    if (boardRef.current.didDragMove && stroke.points.length >= 2) {
      const startNode = stroke.startNode;
      const pts = stroke.points;
      const endNode = findNodeAtPoint(px, py, 36);

      if (
        endNode &&
        endNode.id !== startNode.id &&
        endNode.role !== startNode.role &&
        !endNode.connected
      ) {
        const lastPt = pts[pts.length - 1];
        const snapPt = { x: endNode.x, y: endNode.y };
        if (
          !segmentPassesThroughAnyObject(lastPt, snapPt, startNode.id, endNode.id) &&
          !segmentCrossesExistingLines(lastPt, snapPt, boardRef.current.completedLines, 3)
        ) {
          pts.push(snapPt);
          finalizeStrokeConnection(startNode, endNode, pts);
        } else {
          soundEngine.playBlocked();
        }
      }
    }

    boardRef.current.activeStroke = null;
  };

  // Bottom Transparent Single-Word Controls: Hapus, Ulangi, Bantuan
  const handleUndoLastLine = () => {
    if (boardRef.current.completedLines.length === 0) {
      soundEngine.playBlocked();
      return;
    }
    const removed = boardRef.current.completedLines.pop();
    if (removed) {
      boardRef.current.nodes.forEach((n) => {
        if (n.pairId === removed.pairId) n.connected = false;
      });
    }
    soundEngine.playTone(390, 'sine', 0.12, 0.1);
    setConnectedCount(boardRef.current.completedLines.length);
  };

  const handleResetBoard = () => {
    boardRef.current.completedLines = [];
    boardRef.current.wrongLines = [];
    boardRef.current.activeStroke = null;
    boardRef.current.hintRoute = null;
    boardRef.current.nodes.forEach((n) => {
      n.connected = false;
    });
    soundEngine.playTone(340, 'triangle', 0.14, 0.1);
    setConnectedCount(0);
    setPopupNode(null);
  };

  const handleUseSmartHint = () => {
    if (hintsLeft <= 0) {
      soundEngine.playBlocked();
      return;
    }

    const unconnectedSource = boardRef.current.nodes.find((n) => n.role === 'source' && !n.connected);
    if (!unconnectedSource) return;
    const matchingTarget = boardRef.current.nodes.find(
      (n) => n.role === 'target' && n.pairId === unconnectedSource.pairId
    );
    if (!matchingTarget) return;

    const smartRoute =
      computeSmartNonIntersectingPath(
        { x: unconnectedSource.x, y: unconnectedSource.y },
        { x: matchingTarget.x, y: matchingTarget.y },
        [],
        boardRef.current.completedLines,
        boardRef.current.nodes,
        window.innerWidth,
        window.innerHeight
      ) || [
        { x: unconnectedSource.x, y: unconnectedSource.y },
        { x: matchingTarget.x, y: matchingTarget.y },
      ];

    setHintsLeft((h) => h - 1);
    boardRef.current.hintRoute = {
      sourceId: unconnectedSource.id,
      targetId: matchingTarget.id,
      points: smartRoute,
      expiresAt: performance.now() + 4500,
    };
    setPopupNode({
      id: unconnectedSource.id,
      title: unconnectedSource.title,
      info: unconnectedSource.info,
      role: unconnectedSource.role,
      meshType: unconnectedSource.meshType,
      color: unconnectedSource.color,
      x: unconnectedSource.x,
      y: unconnectedSource.y,
    });
    soundEngine.playTone(880, 'sine', 0.2, 0.12);
  };

  /**
   * 60fps Dynamic Node Motion & 2D Conduit Render Loop
   */
  useEffect(() => {
    let animId = 0;

    const drawSmoothConduit = (
      ctx: CanvasRenderingContext2D,
      points: Point2D[],
      mainColor: string,
      coreColor: string,
      now: number,
      animatedFlow: boolean
    ) => {
      if (!points || points.length < 2) return;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      ctx.strokeStyle = mainColor;
      ctx.lineWidth = 10;
      ctx.shadowColor = mainColor;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.moveTo(points[0].x, points[0].y);
      for (let i = 1; i < points.length; i++) {
        ctx.lineTo(points[i].x, points[i].y);
      }
      ctx.stroke();

      ctx.shadowBlur = 0;
      ctx.strokeStyle = coreColor;
      ctx.lineWidth = 3.8;
      if (animatedFlow) {
        ctx.setLineDash([12, 10]);
        ctx.lineDashOffset = -now * 0.055;
      }
      ctx.beginPath();
      ctx.moveTo(points[0].x, points[0].y);
      for (let i = 1; i < points.length; i++) {
        ctx.lineTo(points[i].x, points[i].y);
      }
      ctx.stroke();
      ctx.restore();
    };

    const renderLoop = (now: number) => {
      animId = requestAnimationFrame(renderLoop);
      const canvas = drawCanvasRef.current;
      if (!canvas || screen !== 'GAMEPLAY') return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const tSec = now * 0.001;
      const nodes = boardRef.current.nodes;

      // 1. Update Dynamic Node Positions (Higher levels move more dynamically)
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        n.x = n.baseX + Math.sin(tSec * n.speedX + n.phaseX) * n.ampX;
        n.y = n.baseY + Math.cos(tSec * n.speedY + n.phaseY) * n.ampY;

        if (nodesLiveRef.current[i]) {
          nodesLiveRef.current[i].x = n.x;
          nodesLiveRef.current[i].y = n.y;
          nodesLiveRef.current[i].connected = n.connected;
          nodesLiveRef.current[i].selected = boardRef.current.activeNodeId === n.id;
          nodesLiveRef.current[i].color = n.connected ? '#10B981' : n.color;
        }
      }

      // 2. Lock Completed Line Endpoints to Moving Nodes
      boardRef.current.completedLines.forEach((line) => {
        const srcNode = nodes.find((n) => n.pairId === line.pairId && n.role === 'source');
        const tgtNode = nodes.find((n) => n.pairId === line.pairId && n.role === 'target');
        if (srcNode && tgtNode && line.points.length >= 2) {
          const firstPt = line.points[0];
          const lastPt = line.points[line.points.length - 1];
          const dFirstToSrc = Math.hypot(firstPt.x - srcNode.x, firstPt.y - srcNode.y);
          const dFirstToTgt = Math.hypot(firstPt.x - tgtNode.x, firstPt.y - tgtNode.y);
          if (dFirstToSrc <= dFirstToTgt) {
            line.points[0] = { x: srcNode.x, y: srcNode.y };
            line.points[line.points.length - 1] = { x: tgtNode.x, y: tgtNode.y };
          } else {
            line.points[0] = { x: tgtNode.x, y: tgtNode.y };
            line.points[line.points.length - 1] = { x: srcNode.x, y: srcNode.y };
          }
        }
      });

      // 3. Keep Active Stroke Origin Locked to Moving Start Node
      if (boardRef.current.activeStroke && boardRef.current.activeStroke.points.length >= 1) {
        const sn = boardRef.current.activeStroke.startNode;
        boardRef.current.activeStroke.points[0] = { x: sn.x, y: sn.y };
      }

      // 3B. Update Center Patrolling Challenge Walkers (Dynamically avoid existing & active lines!)
      const W = canvas.width;
      const H = canvas.height;
      const isMobile = W < 640;
      const marginX = isMobile ? Math.max(48, W * 0.13) : Math.max(95, W * 0.14);
      const minX = marginX;
      const maxX = W - marginX;
      const minY = H * 0.39;
      const maxY = H * 0.61;

      const walkers = boardRef.current.walkers;
      for (let i = 0; i < walkers.length; i++) {
        const w = walkers[i];
        let nx = w.x + w.vx;
        let ny = w.y + w.vy;
        w.angle += 0.048 * (i % 2 === 0 ? 1 : -1);

        // Bounce off center corridor boundaries
        if (nx < minX) {
          nx = minX;
          w.vx = Math.abs(w.vx);
        } else if (nx > maxX) {
          nx = maxX;
          w.vx = -Math.abs(w.vx);
        }

        if (ny < minY) {
          ny = minY;
          w.vy = Math.abs(w.vy);
        } else if (ny > maxY) {
          ny = maxY;
          w.vy = -Math.abs(w.vy);
        }

        // Dynamic Line Avoidance: Steer & bounce away from any completed line or active stroke
        const avoidDist = w.radius + 14;
        const allLines: Point2D[][] = boardRef.current.completedLines.map((l) => l.points);
        if (boardRef.current.activeStroke && boardRef.current.activeStroke.points.length >= 2) {
          allLines.push(boardRef.current.activeStroke.points);
        }

        let deflected = false;
        for (let lIdx = 0; lIdx < allLines.length && !deflected; lIdx++) {
          const pts = allLines[lIdx];
          for (let s = 0; s < pts.length - 1; s++) {
            const A = pts[s];
            const B = pts[s + 1];
            const dist = pointToSegmentDistance({ x: nx, y: ny }, A, B);
            if (dist < avoidDist) {
              // Compute closest point on segment A->B and steer away smoothly
              const abX = B.x - A.x;
              const abY = B.y - A.y;
              const lenSq = abX * abX + abY * abY;
              const tProj =
                lenSq > 0
                  ? Math.max(0, Math.min(1, ((w.x - A.x) * abX + (w.y - A.y) * abY) / lenSq))
                  : 0;
              const cx = A.x + tProj * abX;
              const cy = A.y + tProj * abY;
              let nxDir = w.x - cx;
              let nyDir = w.y - cy;
              const nLen = Math.hypot(nxDir, nyDir) || 1;
              nxDir /= nLen;
              nyDir /= nLen;

              const speedMag = Math.hypot(w.vx, w.vy) || 2.0;
              // Add slight tangential glide so it never gets stuck oscillating
              const tangX = -nyDir * 0.35;
              const tangY = nxDir * 0.35;
              const combLen = Math.hypot(nxDir + tangX, nyDir + tangY) || 1;
              w.vx = ((nxDir + tangX) / combLen) * speedMag;
              w.vy = ((nyDir + tangY) / combLen) * speedMag;

              nx = Math.max(minX, Math.min(maxX, cx + nxDir * (avoidDist + 2)));
              ny = Math.max(minY, Math.min(maxY, cy + nyDir * (avoidDist + 2)));
              deflected = true;
              break;
            }
          }
        }

        // Walker-to-walker separation
        for (let j = i + 1; j < walkers.length; j++) {
          const other = walkers[j];
          const dx = nx - other.x;
          const dy = ny - other.y;
          const d = Math.hypot(dx, dy);
          const minSep = w.radius + other.radius + 10;
          if (d > 0 && d < minSep) {
            const ux = dx / d;
            const uy = dy / d;
            const spd = Math.hypot(w.vx, w.vy) || 2.0;
            w.vx = ux * spd;
            w.vy = uy * spd;
            other.vx = -ux * spd;
            other.vy = -uy * spd;
          }
        }

        w.x = nx;
        w.y = ny;
        if (walkersLiveRef.current[i]) {
          walkersLiveRef.current[i].x = w.x;
          walkersLiveRef.current[i].y = w.y;
          walkersLiveRef.current[i].angle = w.angle;
        }
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // 3C. Draw Subtle Danger Halo under 3D Center Patrolling Walkers
      walkers.forEach((w) => {
        ctx.save();
        ctx.strokeStyle = 'rgba(244, 63, 94, 0.45)';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 5]);
        ctx.lineDashOffset = -now * 0.03;
        ctx.beginPath();
        ctx.arc(w.x, w.y, w.radius + 3, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      });

      // 4. Draw Smart Hint Route if active
      if (boardRef.current.hintRoute) {
        if (now > boardRef.current.hintRoute.expiresAt) {
          boardRef.current.hintRoute = null;
        } else {
          const hr = boardRef.current.hintRoute;
          const sNode = nodes.find((n) => n.id === hr.sourceId);
          const tNode = nodes.find((n) => n.id === hr.targetId);
          const pts = hr.points;
          if (sNode && tNode && pts.length >= 2) {
            pts[0] = { x: sNode.x, y: sNode.y };
            pts[pts.length - 1] = { x: tNode.x, y: tNode.y };
            ctx.save();
            ctx.strokeStyle = 'rgba(245, 158, 11, 0.85)';
            ctx.lineWidth = 4.5;
            ctx.setLineDash([12, 8]);
            ctx.lineDashOffset = -now * 0.045;
            ctx.beginPath();
            ctx.moveTo(pts[0].x, pts[0].y);
            for (let i = 1; i < pts.length; i++) {
              ctx.lineTo(pts[i].x, pts[i].y);
            }
            ctx.stroke();
            ctx.restore();
          }
        }
      }

      // 5. Draw Completed Harmony Pipes
      boardRef.current.completedLines.forEach((line) => {
        drawSmoothConduit(ctx, line.points, '#10B981', '#A7F3D0', now, true);
      });

      // 6. Draw Wrong Attempt Flash
      boardRef.current.wrongLines = boardRef.current.wrongLines.filter((wl) => {
        const age = now - wl.createdAt;
        if (age > 750) return false;
        const alpha = 1 - age / 750;
        ctx.save();
        ctx.globalAlpha = alpha;
        drawSmoothConduit(ctx, wl.points, '#F43F5E', '#FECDD3', now, false);
        ctx.restore();
        return true;
      });

      // 7. Draw Active Freehand Line
      if (boardRef.current.activeStroke && boardRef.current.activeStroke.points.length > 1) {
        drawSmoothConduit(
          ctx,
          boardRef.current.activeStroke.points,
          '#F59E0B',
          '#FEF08A',
          now,
          true
        );
      }

      // 8. Draw Subtle Check Indicator Dot Next to Connected Objects (No Circular Ring!)
      nodes.forEach((n) => {
        if (n.connected) {
          ctx.save();
          ctx.fillStyle = '#10B981';
          ctx.beginPath();
          ctx.arc(n.x + 16, n.y - 16, 7, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#0B0F17';
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.restore();
        }
      });

      // 9. Draw Burst Particles
      boardRef.current.particles = boardRef.current.particles.filter((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.035;
        if (p.life <= 0) return false;
        ctx.save();
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4 * p.life, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        return true;
      });
    };

    animId = requestAnimationFrame(renderLoop);
    return () => cancelAnimationFrame(animId);
  }, [screen]);

  // Handle Start Mission from Front Login Screen
  const handleStartMission = () => {
    soundEngine.init();
    const trimmed = playerName.trim();
    if (!trimmed) {
      setLoginError('Isi Nama Lengkap atau Panggilan Kamu terlebih dahulu sebelum masuk gerbang.');
      soundEngine.playConnectWrong();
      return;
    }
    if (!playerClass) {
      setLoginError('Pilih Kelas Kamu (4A, 4B, atau 4C) terlebih dahulu.');
      soundEngine.playConnectWrong();
      return;
    }

    setLoginError(null);
    setPlayerName(trimmed);

    // Load existing progress profile for this specific student (or start fresh for a new student)
    const savedProfile = loadStudentProfile(trimmed, playerClass);
    const initCompleted = savedProfile ? savedProfile.completedLayoutIds : [];
    const initScores = savedProfile ? savedProfile.layoutScores : {};
    const initProject = savedProfile ? savedProfile.projectSubmitted : false;
    const initTotalAtt = savedProfile ? savedProfile.totalAttempts : 0;
    const initCorrectAtt = savedProfile ? savedProfile.correctAttempts : 0;

    setCompletedLayoutIds(initCompleted);
    setLayoutScores(initScores);
    setProjectSubmitted(initProject);
    setTotalAttempts(initTotalAtt);
    setCorrectAttempts(initCorrectAtt);

    // Immediately register student into the Teacher Dashboard upon entering the mission
    savePlayerProgressRecord(
      initCompleted,
      initScores,
      initProject,
      initTotalAtt,
      initCorrectAtt,
      trimmed,
      playerClass
    );

    if (autoFullscreenOnStart) {
      requestFullscreenSafe();
    }
    soundEngine.playConnectSuccess();
    soundEngine.startBgm();
    setScreen('DOORS_HUB');
  };

  // Handle Valve Challenge Answered Correctly
  const handleValveAnsweredCorrect = () => {
    soundEngine.playConfettiVictory();
    const nextTotal = totalAttempts + 1;
    const nextCorrect = correctAttempts + 1;
    setTotalAttempts(nextTotal);
    setCorrectAttempts(nextCorrect);

    const earned = 250 + currentLayoutObj.pairs.length * 40 + hintsLeft * 25;
    const nextCompleted = completedLayoutIds.includes(currentLayoutObj.id)
      ? completedLayoutIds
      : [...completedLayoutIds, currentLayoutObj.id];
    const nextScores = {
      ...layoutScores,
      [currentLayoutObj.id]: Math.max(layoutScores[currentLayoutObj.id] || 0, earned),
    };

    setCompletedLayoutIds(nextCompleted);
    setLayoutScores(nextScores);
    savePlayerProgressRecord(nextCompleted, nextScores, projectSubmitted, nextTotal, nextCorrect);
  };

  const handleValveAttemptWrong = () => {
    soundEngine.playWrongBuzzer();
    const nextTotal = totalAttempts + 1;
    setTotalAttempts(nextTotal);

    // Keep any board connection score earned from connecting pairs on this level, and mark level completed
    const fallbackBoardScore = currentLayoutObj.pairs.length * 60 + 100;
    const nextCompleted = completedLayoutIds.includes(currentLayoutObj.id)
      ? completedLayoutIds
      : [...completedLayoutIds, currentLayoutObj.id];
    const nextScores = {
      ...layoutScores,
      [currentLayoutObj.id]: Math.max(
        layoutScores[currentLayoutObj.id] ?? 0,
        fallbackBoardScore
      ),
    };

    setCompletedLayoutIds(nextCompleted);
    setLayoutScores(nextScores);
    savePlayerProgressRecord(nextCompleted, nextScores, projectSubmitted, nextTotal, correctAttempts);
  };

  const handleAdvanceAfterValve = () => {
    setShowValveModal(false);
    setPopupNode(null);
    setConnectedTopicToast(null);
    const lay = currentLayoutObj;
    if (lay.doorId === 1) {
      if (lay.num < 6) {
        launchLayout(DOORS_DATA[0].layouts[lay.num].id);
      } else {
        setScreen('DOORS_HUB');
      }
    } else if (lay.doorId === 2) {
      if (lay.num < 9) {
        launchLayout(DOORS_DATA[1].layouts[lay.num].id);
      } else {
        setScreen('DOORS_HUB');
      }
    }
  };

  // Handle Video Upload & Auto-Compression in Pintu 3: PROYEK
  const handleVideoFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsCompressing(true);
    setCompressPercent(5);
    setCompressionSummary(null);

    const result = await compressVideoWithQualityPreserved(file, (pct) => {
      setCompressPercent(pct);
    });

    const origMB = (result.originalSize / (1024 * 1024)).toFixed(2);
    const compMB = (result.compressedSize / (1024 * 1024)).toFixed(2);
    const nowStr =
      new Date().toLocaleDateString('id-ID') +
      ' ' +
      new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

    const videoRecord: StudentVideoRecord = {
      id: `${playerClass || '4A'}_${(playerName || 'murid').toLowerCase().replace(/\s+/g, '_')}`,
      studentName: playerName || 'Murid Kelas 4',
      className: playerClass || '4A',
      blob: result.blob,
      durationSec: result.durationSec,
      originalMB: origMB,
      compressedMB: compMB,
      uploadedAt: nowStr,
    };

    await saveVideoRecordToDB(videoRecord);
    const allVids = await getAllVideosFromDB();
    setStudentVideos(allVids);

    if (compressedVideoUrl) {
      URL.revokeObjectURL(compressedVideoUrl);
    }
    const previewUrl = URL.createObjectURL(result.blob);
    setCompressedVideoBlob(result.blob);
    setCompressedVideoUrl(previewUrl);
    setIsCompressing(false);
    setProjectSubmitted(true);
    setCompressionSummary(
      `Video Tersimpan ke Dashboard Guru · Ukuran dioptimalkan ${origMB} MB → ${compMB} MB`
    );
    savePlayerProgressRecord(
      completedLayoutIds,
      layoutScores,
      true,
      totalAttempts,
      correctAttempts
    );
    soundEngine.playFanfare();
  };

  const handleDownloadUploadedProjectVideo = () => {
    if (!compressedVideoBlob) return;
    const url = URL.createObjectURL(compressedVideoBlob);
    const ext = compressedVideoBlob.type.includes('mp4') ? 'mp4' : 'webm';
    const a = document.createElement('a');
    a.href = url;
    a.download = `Video_Komitmen_${playerClass || '4A'}_${(playerName || 'Murid').replace(/\s+/g, '_')}.${ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 3000);
  };

  // Open Teacher Dashboard & Load IndexedDB Videos
  const handleOpenTeacherDashboard = async () => {
    setShowTeacherAuth(false);
    soundEngine.playConnectSuccess();
    const vids = await getAllVideosFromDB();
    setStudentVideos(vids);
    setLeaderboardRecords(loadRecordsFromStorage());
    setShowTeacherDashboard(true);
  };

  const handleImportScoreText = useCallback((rawText: string): number => {
    const res = importScoreTokensFromText(rawText);
    setLeaderboardRecords(res.records);
    if (res.importedCount > 0) {
      soundEngine.playConnectSuccess();
    }
    return res.importedCount;
  }, []);

  const handleUpsertManualRecord = useCallback((record: LeaderboardRecord) => {
    const updated = upsertStudentRecord(record);
    setLeaderboardRecords(updated);
    soundEngine.playConnectSuccess();
  }, []);

  const handleDeleteRecord = useCallback((name: string, className: '4A' | '4B' | '4C') => {
    const updated = deleteStudentRecord(name, className);
    setLeaderboardRecords(updated);
    soundEngine.playTone(420, 'sine', 0.1, 0.08);
  }, []);

  const handleRemoveDemoRecords = useCallback(() => {
    const updated = removeDemoRecordsOnly();
    setLeaderboardRecords(updated);
    soundEngine.playConnectSuccess();
  }, []);

  const handleRefreshTeacherRecords = useCallback(async () => {
    const vids = await getAllVideosFromDB();
    setStudentVideos(vids);
    setLeaderboardRecords(loadRecordsFromStorage());
    soundEngine.playTone(640, 'sine', 0.08, 0.08);
  }, []);

  const handleResetAllTeacherData = async () => {
    localStorage.setItem(RECORDS_STORAGE_KEY, JSON.stringify(DEFAULT_LEADERBOARD_RECORDS));
    localStorage.removeItem(PROFILES_STORAGE_KEY);
    await clearAllVideosDB();
    setLeaderboardRecords(loadRecordsFromStorage());
    setStudentVideos([]);
    soundEngine.playTone(520, 'sine', 0.14, 0.12);
  };

  // Three.js Scene Mode (Only active during GAMEPLAY!)
  const threeSceneMode: SceneMode =
    screen === 'LOGIN' ? 'login' : screen === 'GAMEPLAY' ? 'gameplay' : 'doors';

  return (
    <div className="relative w-screen h-screen overflow-hidden nusantara-grid-bg select-none">
      {/* LAYER 1: Three.js WebGL 3D Scene (Hidden on Doors Hub) */}
      <ThreeCanvas
        mode={threeSceneMode}
        nodesLiveRef={nodesLiveRef}
        walkersLiveRef={walkersLiveRef}
        layoutVersion={layoutVersion}
      />

      {/* LAYER 2: 2D Interactive Freehand Line Canvas */}
      <canvas
        ref={drawCanvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          boardRef.current.activeStroke = null;
        }}
        className={`fixed inset-0 w-screen h-screen touch-none cursor-crosshair ${
          screen === 'GAMEPLAY' ? 'block' : 'hidden'
        }`}
        style={{ zIndex: 12 }}
      />

      {/* ================================================================= */}
      {/* FLOATING TOP-RIGHT UTILITY BAR (TEACHER ICON ON FRONT PAGE ONLY)  */}
      {/* ================================================================= */}
      <header className="fixed top-2.5 right-2.5 z-40 flex items-center gap-1.5 pointer-events-auto">
        {/* Audio Toggle */}
        <button
          type="button"
          onClick={handleToggleMute}
          title={isMuted ? 'Nyalakan Suara' : 'Bisukan Suara'}
          className="tactile-btn w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-slate-900/75 border border-slate-700/70 flex items-center justify-center text-slate-100"
        >
          <IconAudioWave muted={isMuted} className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>

        {/* Fullscreen Button */}
        <button
          type="button"
          onClick={toggleFullscreen}
          title={isFullscreen ? 'Keluar Layar Penuh' : 'Layar Penuh'}
          className="tactile-btn h-9 sm:h-10 px-2.5 rounded-xl bg-slate-900/75 border border-sky-500/40 flex items-center gap-1.5 text-slate-100"
        >
          <IconFullscreenFrame isFullscreen={isFullscreen} className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
          <span className="text-[11px] font-bold text-sky-300 hidden md:inline whitespace-nowrap">
            {isFullscreen ? 'Keluar Penuh' : 'Layar Penuh'}
          </span>
        </button>

        {/* Leaderboard Trophy */}
        <button
          type="button"
          onClick={() => {
            soundEngine.playTone(620, 'sine', 0.1, 0.09);
            setLeaderboardRecords(loadRecordsFromStorage());
            setShowLeaderboard(true);
          }}
          title="Papan Peringkat"
          className="tactile-btn w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-slate-900/75 border border-slate-700/70 flex items-center justify-center"
        >
          <IconTrophyChalice className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>

        {/* Teacher Dashboard Icon ONLY on Front Page (LOGIN) */}
        {screen === 'LOGIN' && (
          <button
            type="button"
            onClick={() => {
              soundEngine.playTone(540, 'sine', 0.1, 0.09);
              setShowTeacherAuth(true);
            }}
            title="Dashboard Guru"
            className="tactile-btn w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-slate-900/85 border border-amber-500/50 flex items-center justify-center"
          >
            <IconTeacherVault className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        )}
      </header>

      {/* ================================================================= */}
      {/* SCREEN 1: REDESIGNED PANCASILA CHARACTER LOBBY (FIXED VIEWPORT)   */}
      {/* Clean, lightweight, responsive, 100% fixed screen without scroll  */}
      {/* ================================================================= */}
      {screen === 'LOGIN' && (
        <main className="fixed inset-0 z-20 w-screen h-screen max-h-screen overflow-hidden flex flex-col items-center justify-between px-3 py-2 sm:p-4 bg-[#070B12]">
          {/* Clean Pancasila Ambient Gradient Backdrop (Ultra-Lightweight) */}
          <div
            className="fixed inset-0 -z-10 pointer-events-none"
            style={{
              background:
                'radial-gradient(circle at 50% 18%, rgba(245, 158, 11, 0.16) 0%, rgba(16, 185, 129, 0.07) 40%, rgba(7, 11, 18, 0.98) 78%)',
            }}
          />

          {/* Top Spacer so floating top-right utility bar never overlaps */}
          <div className="h-8 sm:h-9 shrink-0" />

          {/* Main Pancasila Character Lobby Centerpiece Card */}
          <section className="relative z-10 w-full max-w-md my-auto rounded-2xl sm:rounded-3xl bg-slate-950/75 backdrop-blur-md border border-amber-400/35 px-4 py-3 sm:px-6 sm:py-4 text-center shadow-[0_20px_55px_rgba(0,0,0,0.75)] flex flex-col justify-center">
            {/* Top Evaluation Tag */}
            <div className="inline-flex items-center justify-center gap-1.5 mx-auto px-3 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/35 text-[10px] sm:text-[11px] font-bold text-amber-300 mb-1">
              <span>Evaluasi SAS PPKn Kelas 4</span>
              <span aria-hidden="true">·</span>
              <span>Kabupaten Pamekasan</span>
            </div>

            {/* Bespoke Karakter Pelajar Pancasila & Garuda 5-Sila Shield */}
            <div className="flex justify-center my-0.5">
              <PancasilaCharacterHero className="w-full max-w-[235px] sm:max-w-[275px] h-auto" />
            </div>

            {/* Game Title Lockup: SAMBUNG MENYAMBUNG */}
            <div className="flex justify-center -mt-1 mb-1">
              <SambungMenyambungTitleLockup className="w-full max-w-[255px] sm:max-w-[300px] h-auto" />
            </div>

            {/* 5 Karakter Sila Pancasila Strip */}
            <div className="grid grid-cols-5 gap-1 mb-2.5 px-0.5">
              {[
                { num: '1', label: 'Beriman', mesh: 'star' as MeshSymbolType, color: '#F59E0B' },
                { num: '2', label: 'Peduli', mesh: 'chain' as MeshSymbolType, color: '#EC4899' },
                { num: '3', label: 'Bersatu', mesh: 'tree' as MeshSymbolType, color: '#10B981' },
                { num: '4', label: 'Musyawarah', mesh: 'bull' as MeshSymbolType, color: '#EF4444' },
                { num: '5', label: 'Adil', mesh: 'rice' as MeshSymbolType, color: '#38BDF8' },
              ].map((sila) => (
                <div
                  key={sila.num}
                  className="py-1 px-1 rounded-lg bg-slate-900/75 border border-slate-800 flex flex-col items-center justify-center gap-0.5"
                >
                  <BespokeSymbolIcon
                    type={sila.mesh}
                    color={sila.color}
                    className="w-3.5 h-3.5 sm:w-4 sm:h-4"
                  />
                  <span className="text-[9px] sm:text-[10px] font-bold text-slate-200 truncate w-full">
                    {sila.label}
                  </span>
                </div>
              ))}
            </div>

            {/* Student Name Input */}
            <div className="text-left mb-2">
              <label
                htmlFor="inputStudentName"
                className="block text-[11px] font-bold text-slate-300 mb-0.5"
              >
                Nama Lengkap Kamu
              </label>
              <input
                id="inputStudentName"
                type="text"
                maxLength={28}
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleStartMission();
                }}
                placeholder="Ketik nama panggilan atau lengkap Kamu..."
                className="w-full px-3 py-2 rounded-xl bg-slate-900/90 border border-slate-700 focus:border-amber-500 focus:outline-none text-slate-100 font-semibold text-xs sm:text-sm transition"
              />
            </div>

            {/* Class Selector (4A, 4B, 4C) */}
            <div className="text-left mb-2">
              <label className="block text-[11px] font-bold text-slate-300 mb-0.5">
                Pilih Kelas Kamu
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['4A', '4B', '4C'] as const).map((cls) => {
                  const active = playerClass === cls;
                  return (
                    <button
                      key={cls}
                      type="button"
                      onClick={() => {
                        soundEngine.init();
                        soundEngine.playTone(660, 'sine', 0.1, 0.09);
                        setPlayerClass(cls);
                      }}
                      className={`tactile-btn py-1.5 rounded-xl font-display font-bold text-sm sm:text-base border ${
                        active
                          ? 'bg-amber-500 text-slate-950 border-amber-400 shadow'
                          : 'bg-slate-900/80 text-slate-200 border-slate-700 hover:border-slate-500'
                      }`}
                    >
                      {cls}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Auto Fullscreen Checkbox */}
            <div className="flex items-center justify-between text-[11px] text-slate-300 mb-2.5 px-0.5">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoFullscreenOnStart}
                  onChange={(e) => setAutoFullscreenOnStart(e.target.checked)}
                  className="rounded border-slate-600 text-amber-500 focus:ring-amber-500"
                />
                <span>Otomatis Layar Penuh</span>
              </label>
              <button
                type="button"
                onClick={toggleFullscreen}
                className="text-sky-400 hover:text-sky-300 font-semibold underline"
              >
                {isFullscreen ? 'Mode Penuh Aktif' : 'Layar Penuh'}
              </button>
            </div>

            {loginError && (
              <div className="mb-2 px-3 py-1.5 rounded-xl bg-rose-950/85 border border-rose-500/60 text-rose-200 text-[11px] font-semibold">
                {loginError}
              </div>
            )}

            <button
              type="button"
              onClick={handleStartMission}
              className="tactile-btn w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-emerald-500 text-slate-950 font-display font-extrabold text-sm sm:text-base tracking-wide flex items-center justify-center gap-2 shadow-lg"
            >
              <IconGatePortal className="w-5 h-5" />
              <span>Masuk Gerbang Misi</span>
            </button>
          </section>

          <footer className="relative z-10 text-center py-0.5 shrink-0">
            <div className="text-[10px] sm:text-[11px] font-semibold text-slate-400">
              By. Andika Faris @ Copyright
            </div>
          </footer>
        </main>
      )}

      {/* ================================================================= */}
      {/* SCREEN 2: MODERN CINEMATIC NUSANTARA GATES HUB (NO CANVAS!)       */}
      {/* Only hyper-realistic Nusantara gates and chapter names;           */}
      {/* Pressing a gate enters Gameplay directly!                         */}
      {/* ================================================================= */}
      {screen === 'DOORS_HUB' && (
        <section className="fixed inset-0 z-20 flex flex-col justify-between p-3 sm:p-6 overflow-hidden bg-[#05080F]">
          {/* Cinematic Radial Rim-Light Atmosphere */}
          <div
            className="fixed inset-0 -z-10 pointer-events-none"
            style={{
              background:
                'radial-gradient(circle at 50% 18%, rgba(245, 158, 11, 0.14) 0%, rgba(14, 165, 233, 0.06) 42%, rgba(5, 8, 15, 0.98) 80%)',
            }}
          />

          {/* Top Player Status Strip + Back to Lobby Icon Button + Setor Skor Button */}
          <div className="flex items-center justify-between gap-2 pr-32 sm:pr-44 shrink-0">
            <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 flex-wrap">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playTone(520, 'sine', 0.1, 0.08);
                  setScreen('LOGIN');
                }}
                title="Kembali ke Lobi"
                aria-label="Kembali ke Lobi"
                className="tactile-btn h-9 sm:h-10 px-3 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-amber-400/50 text-amber-300 font-display font-bold text-xs flex items-center gap-1.5 shrink-0 shadow-md"
              >
                <IconHomeLobby className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-amber-400" />
                <span>Lobi</span>
              </button>

              <div className="px-3 py-1.5 rounded-xl bg-slate-900/80 border border-amber-500/25 text-xs sm:text-sm text-slate-300 truncate shadow-md">
                <span className="font-bold text-slate-100">{playerName}</span>
                <span className="text-slate-600 mx-1.5">·</span>
                <span className="text-amber-400 font-semibold">Kelas {playerClass}</span>
                <span className="text-slate-600 mx-1.5">·</span>
                <span className="font-mono-num font-bold text-emerald-400">{totalScore} Poin</span>
              </div>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playTone(680, 'sine', 0.1, 0.09);
                  setShowShareScoreModal(true);
                }}
                title="Setor Kode Skor ke Guru"
                className="tactile-btn h-9 sm:h-10 px-2.5 sm:px-3 rounded-xl bg-emerald-600/90 hover:bg-emerald-500 border border-emerald-400/60 text-white font-display font-bold text-[11px] sm:text-xs flex items-center gap-1.5 shrink-0 shadow-md"
              >
                <IconCheckCrest className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span>Setor Skor</span>
              </button>
            </div>
          </div>

          {/* 3 Modern Cinematic Hyper-Realistic Nusantara Gates */}
          <div className="w-full max-w-5xl mx-auto my-auto flex flex-col items-center justify-center flex-1 min-h-0 py-2">
            {doorLockNotice && (
              <div className="mb-2.5 px-4 py-1.5 rounded-xl bg-amber-950/90 border border-amber-500/60 text-amber-200 text-xs font-semibold text-center shadow-lg">
                {doorLockNotice}
              </div>
            )}

            <div className="grid grid-cols-3 gap-3 sm:gap-7 w-full h-full max-h-[75vh] items-stretch">
              {[
                {
                  id: 1,
                  roman: 'I',
                  title: 'PANCASILA',
                  gateImg: GENERATED_ASSETS.gatePancasila,
                  unlocked: true,
                  completed: isDoor1Completed,
                  lockMsg: '',
                  accentBorder: 'border-amber-400/70 hover:border-amber-300',
                  accentGlow: '0 20px 50px -12px rgba(245, 158, 11, 0.38)',
                },
                {
                  id: 2,
                  roman: 'II',
                  title: 'ATURAN, HAK & KEWAJIBAN',
                  gateImg: GENERATED_ASSETS.gateAturan,
                  unlocked: isDoor1Completed,
                  completed: isDoor2Completed,
                  lockMsg: 'Selesaikan Gerbang PANCASILA terlebih dahulu.',
                  accentBorder: 'border-sky-400/70 hover:border-sky-300',
                  accentGlow: '0 20px 50px -12px rgba(56, 189, 248, 0.35)',
                },
                {
                  id: 3,
                  roman: 'III',
                  title: 'PROYEK',
                  gateImg: GENERATED_ASSETS.gateProyek,
                  unlocked: isDoor1Completed && isDoor2Completed,
                  completed: projectSubmitted,
                  lockMsg: 'Selesaikan Gerbang pertama dan kedua terlebih dahulu.',
                  accentBorder: 'border-emerald-400/70 hover:border-emerald-300',
                  accentGlow: '0 20px 50px -12px rgba(16, 185, 129, 0.35)',
                },
              ].map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => {
                    if (g.unlocked) {
                      handleEnterGateDirectly(g.id);
                    } else {
                      soundEngine.playBlocked();
                      setDoorLockNotice(g.lockMsg);
                    }
                  }}
                  style={g.unlocked ? { boxShadow: g.accentGlow } : undefined}
                  className={`tactile-btn group relative rounded-2xl sm:rounded-3xl overflow-hidden border-2 transition-all duration-300 flex flex-col justify-between text-center h-full ${
                    g.unlocked
                      ? `${g.accentBorder} cursor-pointer`
                      : 'border-slate-800/90 opacity-50 grayscale cursor-not-allowed'
                  }`}
                >
                  {/* Hyper-Realistic Nusantara Gate Visual */}
                  <img
                    src={g.gateImg}
                    alt={g.title}
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                  />

                  {/* Cinematic Architectural Vignette & Inner Gold Frame Hairline */}
                  <div className="absolute inset-0 bg-gradient-to-b from-slate-950/55 via-transparent to-slate-950/95 pointer-events-none" />
                  <div className="absolute inset-1.5 sm:inset-2.5 rounded-xl sm:rounded-2xl border border-amber-300/25 pointer-events-none" />

                  {/* Top Architectural Status Crest */}
                  <div className="relative z-10 w-full p-2 sm:p-3.5 flex items-center justify-between">
                    <span className="w-6 h-6 sm:w-8 sm:h-8 rounded-lg bg-slate-950/80 border border-amber-400/45 font-display font-extrabold text-[10px] sm:text-xs text-amber-300 flex items-center justify-center">
                      {g.roman}
                    </span>
                    {!g.unlocked ? (
                      <span className="w-6 h-6 sm:w-8 sm:h-8 rounded-lg bg-slate-950/80 border border-slate-700 flex items-center justify-center text-amber-400">
                        <IconLockCrest className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      </span>
                    ) : g.completed ? (
                      <span className="w-6 h-6 sm:w-8 sm:h-8 rounded-lg bg-emerald-950/90 border border-emerald-400/70 flex items-center justify-center text-emerald-300">
                        <IconCheckCrest className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      </span>
                    ) : (
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-400 shadow-[0_0_10px_#F59E0B]" />
                    )}
                  </div>

                  {/* Bottom Cinematic Chapter Name Pedestal */}
                  <div className="relative z-10 w-full pt-10 pb-3.5 sm:pb-6 px-2 sm:px-4 flex flex-col items-center justify-end">
                    <div className="w-8 sm:w-14 h-0.5 bg-gradient-to-r from-transparent via-amber-400 to-transparent mb-1.5 sm:mb-2 opacity-85" />
                    <span className="font-display font-extrabold text-[11px] sm:text-lg md:text-2xl text-amber-200 group-hover:text-white tracking-wider drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)] leading-tight">
                      {g.title}
                    </span>
                  </div>
                </button>
              ))}
            </div>

            {isDoor1Completed && isDoor2Completed && projectSubmitted && (
              <div className="mt-3 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playFanfare();
                    setScreen('CERTIFICATE');
                  }}
                  className="tactile-btn px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-emerald-500 text-slate-950 font-display font-extrabold text-xs sm:text-sm inline-flex items-center gap-2 shadow-lg"
                >
                  <IconAwardSeal className="w-4 h-4" />
                  <span>Sertifikat Apresiasi</span>
                </button>
              </div>
            )}
          </div>

          <footer className="text-center py-1 text-[11px] font-semibold text-slate-500 shrink-0">
            By. Andika Faris @ Copyright
          </footer>
        </section>
      )}

      {/* ================================================================= */}
      {/* SCREEN 2C: GATE 3 PROJECT (STEP-BY-STEP 30-60s GUIDE & EXAMPLE)   */}
      {/* ================================================================= */}
      {screen === 'DOOR_PROJECT' && (
        <section className="fixed inset-0 z-20 flex flex-col justify-between p-3 sm:p-5 overflow-y-auto custom-scroll bg-[#070B12]/95">
          <div className="w-full max-w-xl mx-auto my-auto py-2 pt-10 sm:pt-6">
            <div className="hud-surface rounded-2xl p-4 sm:p-5 border border-amber-400/35">
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <button
                  type="button"
                  onClick={() => setScreen('DOORS_HUB')}
                  className="tactile-btn px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold text-xs"
                >
                  ← Gerbang
                </button>
                <span className="px-2.5 py-1 rounded-lg bg-amber-500/20 border border-amber-400/50 text-[11px] font-extrabold text-amber-300">
                  DURASI: 30 – 60 DETIK
                </span>
              </div>

              <h2 className="font-display text-lg sm:text-2xl font-extrabold text-slate-50 text-center mb-0.5">
                Proyek Video Komitmen Harmoni
              </h2>
              <p className="text-center text-xs text-slate-300 mb-3">
                Ikuti 4 langkah praktis berikut untuk merekam video komitmen berdurasi <strong>30 sampai 60 detik</strong>:
              </p>

              {/* Step-by-Step Practical Instructions (30-60 Seconds) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-3 text-left">
                <div className="p-2.5 rounded-xl bg-slate-900/90 border border-slate-800 flex items-start gap-2.5">
                  <span className="w-6 h-6 rounded-lg bg-amber-500 text-slate-950 font-display font-extrabold text-xs flex items-center justify-center shrink-0 mt-0.5">
                    1
                  </span>
                  <div>
                    <div className="font-display font-bold text-xs text-amber-300">
                      Siapkan Kamera (5 Detik)
                    </div>
                    <p className="text-[11px] text-slate-300 leading-snug">
                      Rekam dengan HP di tempat terang dan suara jelas. Berdiri atau duduk rapi dengan senyum semangat.
                    </p>
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-900/90 border border-slate-800 flex items-start gap-2.5">
                  <span className="w-6 h-6 rounded-lg bg-sky-400 text-slate-950 font-display font-extrabold text-xs flex items-center justify-center shrink-0 mt-0.5">
                    2
                  </span>
                  <div>
                    <div className="font-display font-bold text-xs text-sky-300">
                      Salam & Perkenalan (10 Detik)
                    </div>
                    <p className="text-[11px] text-slate-300 leading-snug">
                      Ucapkan salam pembuka, lalu sebutkan <strong>Nama Lengkap</strong> dan <strong>Kelas (4A / 4B / 4C)</strong>.
                    </p>
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-900/90 border border-slate-800 flex items-start gap-2.5">
                  <span className="w-6 h-6 rounded-lg bg-emerald-400 text-slate-950 font-display font-extrabold text-xs flex items-center justify-center shrink-0 mt-0.5">
                    3
                  </span>
                  <div>
                    <div className="font-display font-bold text-xs text-emerald-300">
                      Isi Janji Komitmen (25–35 Detik)
                    </div>
                    <p className="text-[11px] text-slate-300 leading-snug">
                      Sebutkan <strong>1 sikap Pancasila</strong> (berdoa/jujur/rukun) & <strong>1 aturan/kewajiban</strong> di rumah atau sekolah.
                    </p>
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-900/90 border border-slate-800 flex items-start gap-2.5">
                  <span className="w-6 h-6 rounded-lg bg-rose-400 text-slate-950 font-display font-extrabold text-xs flex items-center justify-center shrink-0 mt-0.5">
                    4
                  </span>
                  <div>
                    <div className="font-display font-bold text-xs text-rose-300">
                      Penutup & Unggah (5–10 Detik)
                    </div>
                    <p className="text-[11px] text-slate-300 leading-snug">
                      Ucapkan terima kasih dan salam semangat, lalu tekan tombol <strong>Unggah Video Komitmen</strong> di bawah.
                    </p>
                  </div>
                </div>
              </div>

              {/* Easy-to-Understand Ready-to-Read Example Script (45 Seconds) */}
              <div className="mb-3.5 p-3 rounded-xl bg-amber-950/35 border border-amber-400/45 text-left">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-display font-extrabold text-xs text-amber-300">
                    Contoh Ucapan Video (Mudah Dibaca · ±45 Detik):
                  </span>
                  <span className="text-[10px] font-bold text-emerald-300 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-500/35">
                    30–60 Detik
                  </span>
                </div>
                <p className="text-xs text-amber-100/95 italic leading-relaxed">
                  &ldquo;Assalamualaikum, halo teman-teman! Nama saya{' '}
                  <strong className="text-white not-italic">{playerName || 'Aisyah'}</strong> dari{' '}
                  <strong className="text-white not-italic">Kelas {playerClass || '4A'}</strong>. Saya berkomitmen mengamalkan Pancasila, yaitu rajin berdoa, jujur, dan rukun membantu teman. Di rumah dan sekolah, saya berjanji datang tepat waktu, membuang sampah di tempatnya, serta menghormati guru dan orang tua. Terima kasih, salam Anak Hebat Pancasila!&rdquo;
                </p>
              </div>

              <label className="tactile-btn w-full py-3 rounded-xl bg-gradient-to-r from-rose-500 to-amber-500 text-slate-950 font-display font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer mb-2.5 shadow-lg">
                <IconVideoReel className="w-5 h-5" />
                <span>Unggah Video Komitmen (30–60 Detik)</span>
                <input
                  type="file"
                  accept="video/*"
                  onChange={handleVideoFileChange}
                  className="hidden"
                />
              </label>

              {isCompressing && (
                <div className="mb-2.5 p-3 rounded-xl bg-slate-900 border border-sky-500/40">
                  <div className="flex items-center justify-between text-xs font-bold text-sky-300 mb-1.5">
                    <span>Mengompres video otomatis...</span>
                    <span className="font-mono-num">{compressPercent}%</span>
                  </div>
                  <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-sky-500 to-emerald-500 transition-all duration-150"
                      style={{ width: `${compressPercent}%` }}
                    />
                  </div>
                </div>
              )}

              {projectSubmitted && (
                <div className="rounded-xl border border-emerald-500/50 bg-emerald-950/40 p-3 text-center space-y-2">
                  <div className="text-xs font-bold text-emerald-300">
                    {compressionSummary || 'Video Komitmen Tersimpan'}
                  </div>
                  {compressedVideoUrl && (
                    <video
                      src={compressedVideoUrl}
                      controls
                      playsInline
                      className="w-full max-h-36 rounded-lg bg-black mx-auto border border-slate-800"
                    />
                  )}
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    {compressedVideoBlob && (
                      <button
                        type="button"
                        onClick={handleDownloadUploadedProjectVideo}
                        className="tactile-btn flex-1 py-2 px-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-display font-bold text-xs flex items-center justify-center gap-1.5"
                      >
                        <IconVideoReel className="w-4 h-4" />
                        <span>Unduh Video</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playFanfare();
                        setScreen('CERTIFICATE');
                      }}
                      className="tactile-btn flex-1 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-display font-bold text-xs flex items-center justify-center gap-1.5"
                    >
                      <IconAwardSeal className="w-4 h-4" />
                      <span>Sertifikat</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          <footer className="text-center py-1 text-[11px] font-semibold text-slate-500">
            By. Andika Faris @ Copyright
          </footer>
        </section>
      )}

      {/* ================================================================= */}
      {/* SCREEN 3: CLEAN, UNOBSTRUCTED GAMEPLAY VIEW                       */}
      {/* - Single-line transparent Level & Clue bar that never covers objs */}
      {/* - Centered transparent Topic Explanation Pop-up (auto-close + X)  */}
      {/* - Transparent near-object pop-up when an object is tapped         */}
      {/* - Bottom bar with Icon + 1 small word in a transparent single row */}
      {/* ================================================================= */}
      {screen === 'GAMEPLAY' && (
        <section className="fixed inset-0 z-20 pointer-events-none flex flex-col justify-between">
          {/* Single-Line Transparent Clue Bar (Does NOT cover any objects!) */}
          <div className="pt-2.5 pl-2.5 pr-36 sm:pr-48 pointer-events-auto">
            <div className="inline-flex items-center gap-1.5 sm:gap-2 max-w-full px-2.5 py-1.5 rounded-xl bg-slate-950/35 backdrop-blur-sm border border-amber-400/30 shadow-sm overflow-hidden">
              <span className="px-2 py-0.5 rounded-md bg-amber-500/85 text-slate-950 font-display font-extrabold text-[10px] sm:text-xs tracking-wide shrink-0">
                LV {currentLayoutObj.num}
              </span>
              <IconSmartHint className="w-3.5 h-3.5 text-amber-400 shrink-0 hidden sm:inline" />
              <p
                title={currentLayoutObj.clue}
                className="text-[11px] sm:text-xs font-bold text-amber-100/95 whitespace-nowrap truncate min-w-0"
              >
                {currentLayoutObj.clue}
              </p>
              <span className="px-1.5 py-0.5 rounded-md bg-emerald-950/50 border border-emerald-400/35 font-mono-num font-bold text-[10px] sm:text-xs text-emerald-300 shrink-0">
                {connectedCount}/{currentLayoutObj.pairs.length}
              </span>
            </div>
          </div>

          {/* Centered Transparent Topic Explanation Pop-up (Auto-Close + Close Button X) */}
          {connectedTopicToast && (
            <div className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-30 w-[88vw] max-w-sm sm:max-w-md pointer-events-auto">
              <div className="rounded-2xl bg-slate-950/45 backdrop-blur-md border border-emerald-400/60 p-3.5 sm:p-4 shadow-[0_12px_36px_rgba(16,185,129,0.24)] text-center relative">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="px-2 py-0.5 rounded-md bg-emerald-500/85 text-slate-950 font-display font-extrabold text-[10px] sm:text-xs shrink-0">
                      TERHUBUNG!
                    </span>
                    <BespokeSymbolIcon
                      type={connectedTopicToast.sourceMesh}
                      color={connectedTopicToast.color}
                      className="w-4 h-4 shrink-0"
                    />
                    <span className="text-emerald-300 font-bold text-xs">↔</span>
                    <BespokeSymbolIcon
                      type={connectedTopicToast.targetMesh}
                      color={connectedTopicToast.color}
                      className="w-4 h-4 shrink-0"
                    />
                    <span className="font-display font-bold text-xs text-emerald-200 truncate">
                      {connectedTopicToast.sourceTitle} & {connectedTopicToast.targetTitle}
                    </span>
                  </div>
                  <button
                    type="button"
                    aria-label="Tutup Penjelasan"
                    onClick={() => setConnectedTopicToast(null)}
                    className="tactile-btn w-6 h-6 rounded-lg bg-slate-900/55 hover:bg-slate-800/85 border border-white/20 text-slate-100 text-xs font-bold shrink-0 flex items-center justify-center"
                  >
                    ✕
                  </button>
                </div>
                <p className="text-xs sm:text-sm font-bold text-white drop-shadow leading-snug">
                  {connectedTopicToast.summary}
                </p>
              </div>
            </div>
          )}

          {/* Centered Transparent Object Explanation Pop-up Card (Auto-Close + Close Button X) */}
          {popupNode && !connectedTopicToast && (
            <div className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-30 w-[86vw] max-w-xs sm:max-w-sm pointer-events-auto">
              <div className="rounded-2xl bg-slate-950/45 backdrop-blur-md border border-amber-400/60 p-3 sm:p-3.5 shadow-[0_12px_32px_rgba(245,158,11,0.2)] text-center relative">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <BespokeSymbolIcon
                      type={popupNode.meshType}
                      color={popupNode.color}
                      className="w-4 h-4 shrink-0"
                    />
                    <span className="font-display font-extrabold text-xs sm:text-sm text-amber-300 truncate">
                      {popupNode.title}
                    </span>
                  </div>
                  <button
                    type="button"
                    aria-label="Tutup Info Objek"
                    onClick={() => setPopupNode(null)}
                    className="tactile-btn w-6 h-6 rounded-lg bg-slate-900/55 hover:bg-slate-800/85 border border-white/20 text-slate-100 text-xs font-bold shrink-0 flex items-center justify-center"
                  >
                    ✕
                  </button>
                </div>
                <p className="text-xs sm:text-sm font-semibold text-white drop-shadow leading-snug">
                  {popupNode.info}
                </p>
              </div>
            </div>
          )}

          {/* Transparent Single-Row Bottom Action Bar: Icon + Small 1-Word Text */}
          <div className="p-2.5 flex items-center justify-center pointer-events-auto">
            <div className="flex items-center justify-center gap-2 sm:gap-3">
              <button
                type="button"
                title="Gerbang"
                aria-label="Gerbang"
                onClick={() => {
                  soundEngine.playTone(440, 'sine', 0.1, 0.08);
                  setPopupNode(null);
                  setConnectedTopicToast(null);
                  setScreen('DOORS_HUB');
                }}
                className="tactile-btn px-3 py-1.5 rounded-xl bg-slate-950/40 hover:bg-slate-900/65 border border-white/15 text-amber-300 flex items-center gap-1.5 shrink-0"
              >
                <IconGatePortal className="w-4 h-4 text-amber-400 shrink-0" />
                <span className="font-display font-bold text-[10px] sm:text-xs text-slate-100">
                  Gerbang
                </span>
              </button>

              <button
                type="button"
                title="Hapus"
                aria-label="Hapus"
                onClick={() => {
                  setConnectedTopicToast(null);
                  handleUndoLastLine();
                }}
                className="tactile-btn px-3 py-1.5 rounded-xl bg-slate-950/40 hover:bg-slate-900/65 border border-white/15 text-amber-300 flex items-center gap-1.5 shrink-0"
              >
                <IconUndoPipe className="w-4 h-4 shrink-0" />
                <span className="font-display font-bold text-[10px] sm:text-xs">
                  Hapus
                </span>
              </button>

              <button
                type="button"
                title="Ulangi"
                aria-label="Ulangi"
                onClick={() => {
                  setConnectedTopicToast(null);
                  handleResetBoard();
                }}
                className="tactile-btn px-3 py-1.5 rounded-xl bg-slate-950/40 hover:bg-slate-900/65 border border-white/15 text-rose-300 flex items-center gap-1.5 shrink-0"
              >
                <IconResetBoard className="w-4 h-4 shrink-0" />
                <span className="font-display font-bold text-[10px] sm:text-xs">
                  Ulangi
                </span>
              </button>

              <button
                type="button"
                title="Bantuan"
                aria-label="Bantuan"
                onClick={handleUseSmartHint}
                className="tactile-btn px-3 py-1.5 rounded-xl bg-amber-500/25 hover:bg-amber-500/45 border border-amber-400/50 text-amber-200 flex items-center gap-1.5 shrink-0"
              >
                <IconSmartHint className="w-4 h-4 text-amber-400 shrink-0" />
                <span className="font-display font-bold text-[10px] sm:text-xs">
                  Bantuan
                </span>
              </button>
            </div>
          </div>
        </section>
      )}

      {/* ================================================================= */}
      {/* SCREEN 4: SERTIFIKAT APRESIASI RESMI                              */}
      {/* ================================================================= */}
      {screen === 'CERTIFICATE' && (
        <CertificateScreen
          playerName={playerName}
          playerClass={playerClass || '4A'}
          totalScore={totalScore}
          accuracy={accuracyPercent}
          onBackToGate={() => setScreen('DOORS_HUB')}
          onPlayAgain={() => {
            setCompletedLayoutIds([]);
            setLayoutScores({});
            setProjectSubmitted(false);
            setTotalAttempts(0);
            setCorrectAttempts(0);
            setScreen('DOORS_HUB');
          }}
        />
      )}

      {/* ================================================================= */}
      {/* MODALS: VALVE CHALLENGE, LEADERBOARD, TEACHER PANEL               */}
      {/* ================================================================= */}
      {showValveModal && (
        <ValveChallengeModal
          layout={currentLayoutObj}
          onAnsweredCorrect={handleValveAnsweredCorrect}
          onAttemptWrong={handleValveAttemptWrong}
          onAdvanceStage={handleAdvanceAfterValve}
        />
      )}

      {showLeaderboard && (
        <LeaderboardModal
          records={leaderboardRecords}
          onClose={() => setShowLeaderboard(false)}
        />
      )}

      {showTeacherAuth && (
        <TeacherAuthModal
          onSuccess={handleOpenTeacherDashboard}
          onClose={() => setShowTeacherAuth(false)}
        />
      )}

      {showTeacherDashboard && (
        <TeacherDashboardModal
          records={leaderboardRecords}
          videos={studentVideos}
          teacherUnlockAll={teacherUnlockAll}
          onToggleTeacherUnlockAll={() => setTeacherUnlockAll((u) => !u)}
          onImportScoreText={handleImportScoreText}
          onUpsertManualRecord={handleUpsertManualRecord}
          onDeleteRecord={handleDeleteRecord}
          onRemoveDemoRecords={handleRemoveDemoRecords}
          onRefreshRecords={handleRefreshTeacherRecords}
          onResetAllData={handleResetAllTeacherData}
          onClose={() => setShowTeacherDashboard(false)}
        />
      )}

      {showShareScoreModal && (
        <StudentScoreShareModal
          record={activeStudentRecord}
          onClose={() => setShowShareScoreModal(false)}
        />
      )}

      {urlImportNotice && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-emerald-950/95 border border-emerald-400/70 text-emerald-200 text-xs sm:text-sm font-bold shadow-2xl">
          ✓ {urlImportNotice}
        </div>
      )}
    </div>
  );
}
