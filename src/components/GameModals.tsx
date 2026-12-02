import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { LayoutDef, LeaderboardRecord } from '../data/curriculumData';
import { StudentVideoRecord } from '../utils/videoDb';
import {
  IconCheckCrest,
  IconTeacherVault,
  IconTrophyChalice,
  IconVideoReel,
} from './BespokeIcons';
import {
  encodeScoreToken,
  getCloudSyncUrl,
  setCloudSyncUrl,
  pullRecordsFromCloud,
} from '../utils/scoreSync';

/**
 * Full-Screen Explosive Multi-Burst Confetti Firework Canvas
 * Fires multiple waves of confetti explosions across the screen when a student answers correctly.
 */
const ConfettiExplosionOverlay: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let W = (canvas.width = window.innerWidth);
    let H = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      W = canvas.width = window.innerWidth;
      H = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const colors = [
      '#F59E0B',
      '#10B981',
      '#38BDF8',
      '#F43F5E',
      '#A855F7',
      '#FACC15',
      '#34D399',
      '#FB7185',
    ];

    interface ConfettiPiece {
      x: number;
      y: number;
      vx: number;
      vy: number;
      w: number;
      h: number;
      color: string;
      rotation: number;
      rotSpeed: number;
      gravity: number;
      drag: number;
      alpha: number;
      shape: 'rect' | 'circle';
    }

    const pieces: ConfettiPiece[] = [];

    const spawnExplosion = (originX: number, originY: number, count: number) => {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 4 + Math.random() * 14;
        pieces.push({
          x: originX,
          y: originY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 3.5,
          w: 7 + Math.random() * 8,
          h: 5 + Math.random() * 6,
          color: colors[i % colors.length],
          rotation: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.28,
          gravity: 0.22 + Math.random() * 0.12,
          drag: 0.982,
          alpha: 1,
          shape: i % 3 === 0 ? 'circle' : 'rect',
        });
      }
    };

    // Multi-point explosive bursts across the entire screen
    spawnExplosion(W * 0.5, H * 0.45, 95);
    spawnExplosion(W * 0.2, H * 0.35, 65);
    spawnExplosion(W * 0.8, H * 0.35, 65);

    const timers: number[] = [
      window.setTimeout(() => spawnExplosion(W * 0.25, H * 0.6, 65), 220),
      window.setTimeout(() => spawnExplosion(W * 0.75, H * 0.6, 65), 380),
      window.setTimeout(() => spawnExplosion(W * 0.5, H * 0.28, 80), 560),
      window.setTimeout(() => spawnExplosion(W * 0.18, H * 0.42, 55), 820),
      window.setTimeout(() => spawnExplosion(W * 0.82, H * 0.42, 55), 1050),
    ];

    let animId = 0;
    const render = () => {
      animId = requestAnimationFrame(render);
      ctx.clearRect(0, 0, W, H);

      for (let i = pieces.length - 1; i >= 0; i--) {
        const p = pieces[i];
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.rotSpeed;
        if (p.y > H + 30) {
          p.alpha -= 0.04;
        } else {
          p.alpha -= 0.0045;
        }

        if (p.alpha <= 0) {
          pieces.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, p.w * 0.45, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        }
        ctx.restore();
      }
    };

    animId = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animId);
      timers.forEach((t) => clearTimeout(t));
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-screen h-screen pointer-events-none"
      style={{ zIndex: 70 }}
      aria-hidden="true"
    />
  );
};

/**
 * Helper to compute actual final grade (0 - 100) combining:
 * - Pintu 1 completion (6 layouts -> max 30 pts)
 * - Pintu 2 completion (9 layouts -> max 45 pts)
 * - Proyek Video Komitmen (max 15 pts)
 * - Akurasi Pemahaman Aktual (max 10 pts proportional to progress)
 */
export function computeActualFinalGrade(r: LeaderboardRecord): number {
  const d1 = Math.min(6, Math.max(0, r.door1Done ?? 0));
  const d2 = Math.min(9, Math.max(0, r.door2Done ?? 0));
  const proj = Boolean(r.projectDone);
  const acc = Math.min(100, Math.max(0, r.accuracy ?? 100));

  const totalLayoutsDone = d1 + d2;
  if (totalLayoutsDone === 0 && !proj) return 0;

  const p1Score = (d1 / 6) * 30;
  const p2Score = (d2 / 9) * 45;
  const projScore = proj ? 15 : 0;
  const progressRatio = (totalLayoutsDone + (proj ? 3 : 0)) / 18;
  const accScore = (acc / 100) * 10 * progressRatio;

  return Math.min(100, Math.round(p1Score + p2Score + projScore + accScore));
}

interface ValveModalProps {
  layout: LayoutDef;
  onAnsweredCorrect: () => void;
  onAttemptWrong: () => void;
  onAdvanceStage: () => void;
}

export const ValveChallengeModal: React.FC<ValveModalProps> = ({
  layout,
  onAnsweredCorrect,
  onAttemptWrong,
  onAdvanceStage,
}) => {
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [status, setStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [isClosingMotion, setIsClosingMotion] = useState(false);

  const vq = layout.valveQuestion;
  const letters = ['A', 'B', 'C', 'D'];

  const triggerCoolAdvance = () => {
    if (isClosingMotion) return;
    setIsClosingMotion(true);
    window.setTimeout(() => {
      onAdvanceStage();
    }, 440);
  };

  const handleSelectOption = (idx: number) => {
    if (status !== 'idle') return;
    setSelectedIdx(idx);
    if (idx === vq.correctIndex) {
      setStatus('correct');
      onAnsweredCorrect();
    } else {
      setStatus('wrong');
      onAttemptWrong();
      // Auto-close with cool motion and advance to next level with 0 points
      window.setTimeout(() => {
        setIsClosingMotion(true);
      }, 1450);
      window.setTimeout(() => {
        onAdvanceStage();
      }, 1900);
    }
  };

  const nextLabel =
    layout.doorId === 1 && layout.num === 6
      ? 'Pintu 1 Tuntas · Kembali ke Gerbang'
      : layout.doorId === 2 && layout.num === 9
      ? 'Pintu 2 Tuntas · Buka Pintu Proyek'
      : `Lanjut ke Level ${layout.num + 1}`;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: isClosingMotion ? 0 : 1 }}
      transition={{ duration: 0.38, ease: 'easeInOut' }}
      className="fixed inset-0 z-50 bg-slate-950/88 flex items-center justify-center p-4"
    >
      {status === 'correct' && <ConfettiExplosionOverlay />}

      <motion.div
        initial={{ opacity: 0, scale: 0.82, y: 36, rotateX: 16 }}
        animate={
          isClosingMotion
            ? {
                opacity: 0,
                scale: 0.72,
                y: -64,
                rotateX: -22,
                filter: 'blur(4px)',
              }
            : status === 'wrong'
            ? {
                opacity: 1,
                scale: 1,
                y: 0,
                rotateX: 0,
                x: [0, -10, 10, -7, 7, 0],
              }
            : {
                opacity: 1,
                scale: 1,
                y: 0,
                rotateX: 0,
              }
        }
        transition={{
          duration: isClosingMotion ? 0.42 : 0.45,
          ease: [0.22, 1, 0.36, 1],
        }}
        className="hud-surface relative z-10 w-full max-w-md rounded-2xl p-5 sm:p-6 max-h-[90vh] overflow-y-auto custom-scroll"
      >
        {/* Question Only */}
        <p className="text-sm sm:text-base font-bold text-slate-100 bg-slate-900/95 border border-slate-700/80 rounded-xl p-4 mb-4 leading-snug text-center">
          {vq.question}
        </p>

        {/* 4 Equal-Length Answer Options */}
        <div className="space-y-2.5 mb-4">
          {vq.options.map((optText, idx) => {
            const isSelected = selectedIdx === idx;
            const isCorrectChoice = status === 'correct' && idx === vq.correctIndex;
            const isWrongChoice = status === 'wrong' && isSelected;

            let borderStyle =
              'border-slate-700/80 bg-slate-900/80 hover:border-amber-400/70 text-slate-100';
            if (isCorrectChoice) {
              borderStyle = 'border-emerald-400 bg-emerald-950/85 text-emerald-100';
            } else if (isWrongChoice) {
              borderStyle = 'border-rose-500 bg-rose-950/85 text-rose-100';
            } else if (status !== 'idle') {
              borderStyle = 'border-slate-800 bg-slate-900/40 text-slate-400 opacity-65';
            }

            return (
              <button
                key={idx}
                type="button"
                disabled={status !== 'idle'}
                onClick={() => handleSelectOption(idx)}
                className={`tactile-btn w-full text-left p-3.5 rounded-xl border font-semibold text-xs sm:text-sm flex items-center gap-3 ${borderStyle}`}
              >
                <span className="w-7 h-7 rounded-lg bg-slate-800 border border-slate-600 font-display font-bold text-amber-400 flex items-center justify-center shrink-0">
                  {letters[idx]}
                </span>
                <span className="leading-snug">{optText}</span>
              </button>
            );
          })}
        </div>

        {/* Feedback: Strictly BENAR (with Confetti Fireworks) or SALAH (+0 Poin & Auto-Advance) */}
        {status === 'correct' && (
          <div className="mb-4 p-3.5 rounded-xl bg-emerald-950/85 border border-emerald-400 text-center">
            <div className="font-display font-extrabold text-base sm:text-lg text-emerald-300 tracking-wide">
              BENAR!
            </div>
          </div>
        )}

        {status === 'wrong' && (
          <div className="mb-2 p-3.5 rounded-xl bg-rose-950/90 border border-rose-500/80 text-center space-y-1">
            <div className="font-display font-extrabold text-sm sm:text-base text-rose-300 tracking-wide">
              SALAH · +0 Poin
            </div>
            <p className="text-xs text-amber-200 font-medium leading-snug">
              Rekomendasi: {vq.recommendation}
            </p>
            <div className="text-[11px] text-slate-300 pt-1 font-semibold">
              Melanjutkan otomatis ke tantangan berikutnya...
            </div>
          </div>
        )}

        {status === 'correct' && (
          <button
            type="button"
            onClick={triggerCoolAdvance}
            className="tactile-btn w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-display font-extrabold text-base shadow-lg"
          >
            {nextLabel}
          </button>
        )}
      </motion.div>
    </motion.div>
  );
};

export const LeaderboardModal: React.FC<{
  records: LeaderboardRecord[];
  onClose: () => void;
}> = ({ records, onClose }) => (
  <div className="fixed inset-0 z-50 bg-slate-950/88 flex items-center justify-center p-4">
    <div className="hud-surface w-full max-w-lg rounded-2xl p-5 sm:p-6 max-h-[88vh] flex flex-col">
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/40 flex items-center justify-center">
            <IconTrophyChalice className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-display text-lg sm:text-xl font-bold text-slate-50">
              Papan Peringkat Harmoni
            </h3>
            <p className="text-xs text-slate-400">
              Klasemen Real-Time Pejuang SAS PPKn Kelas 4
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="tactile-btn w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 font-bold text-slate-300"
        >
          ✕
        </button>
      </div>

      <div className="overflow-y-auto custom-scroll my-3 flex-1 bg-slate-900/80 rounded-xl border border-slate-800">
        <table className="w-full text-left border-collapse text-xs sm:text-sm">
          <thead className="bg-slate-900 sticky top-0 border-b border-slate-800">
            <tr className="text-xs font-semibold text-slate-400">
              <th className="py-2.5 px-3">#</th>
              <th className="py-2.5 px-3">Nama Murid</th>
              <th className="py-2.5 px-3">Kelas</th>
              <th className="py-2.5 px-3 text-right">Skor</th>
              <th className="py-2.5 px-3 text-right">Nilai Akhir</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {records.map((r, idx) => (
              <tr
                key={`${r.name}_${r.className}_${idx}`}
                className={idx === 0 ? 'bg-amber-500/10 font-semibold' : ''}
              >
                <td className="py-2.5 px-3 font-mono-num font-bold text-amber-400">
                  {idx + 1}
                </td>
                <td className="py-2.5 px-3 font-semibold text-slate-100">{r.name}</td>
                <td className="py-2.5 px-3 text-slate-300">{r.className}</td>
                <td className="py-2.5 px-3 text-right font-mono-num font-bold text-emerald-400">
                  {r.score}
                </td>
                <td className="py-2.5 px-3 text-right font-mono-num font-bold text-sky-400">
                  {computeActualFinalGrade(r)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <button
        type="button"
        onClick={onClose}
        className="tactile-btn w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 font-display font-bold text-sm"
      >
        Tutup Papan Peringkat
      </button>
    </div>
  </div>
);

export const TeacherAuthModal: React.FC<{
  onSuccess: () => void;
  onClose: () => void;
}> = ({ onSuccess, onClose }) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);

  const handleVerify = () => {
    if (pin.trim() === '1111' || pin.trim() === '5555') {
      setError(false);
      onSuccess();
    } else {
      setError(true);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/88 flex items-center justify-center p-4">
      <div className="hud-surface w-full max-w-sm rounded-2xl p-6 text-center">
        <div className="flex justify-between items-center mb-3">
          <span className="text-xs font-semibold text-amber-400">
            By. Andika Faris @ Copyright
          </span>
          <button
            type="button"
            onClick={onClose}
            className="tactile-btn w-8 h-8 rounded-lg bg-slate-800 font-bold text-slate-300"
          >
            ✕
          </button>
        </div>

        <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-amber-500/15 border border-amber-500/35 flex items-center justify-center">
          <IconTeacherVault className="w-6 h-6" />
        </div>

        <h3 className="font-display text-xl font-bold text-slate-50 mb-1">
          Masukkan Sandi Guru
        </h3>
        <p className="text-xs text-slate-400 mb-4">
          Masukkan kode akses (1111 atau 5555) untuk membuka Nilai, Karya Murid & Jurnal Refleksi.
        </p>

        <input
          type="password"
          inputMode="numeric"
          maxLength={6}
          value={pin}
          onChange={(e) => setPin(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleVerify();
          }}
          placeholder="••••"
          autoFocus
          className="w-full text-center tracking-[0.5em] font-mono-num text-2xl py-2.5 rounded-xl bg-slate-900 border border-slate-700 focus:border-amber-500 focus:outline-none text-slate-100 mb-3"
        />

        {error && (
          <div className="text-xs font-semibold text-rose-400 mb-3">
            Sandi salah. Gunakan 1111 atau 5555.
          </div>
        )}

        <button
          type="button"
          onClick={handleVerify}
          className="tactile-btn w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-display font-bold text-sm"
        >
          Buka Dashboard Guru
        </button>
      </div>
    </div>
  );
};

interface TeacherDashboardModalProps {
  records: LeaderboardRecord[];
  videos: StudentVideoRecord[];
  teacherUnlockAll: boolean;
  onToggleTeacherUnlockAll: () => void;
  onImportScoreText: (rawText: string) => number;
  onUpsertManualRecord: (record: LeaderboardRecord) => void;
  onDeleteRecord: (name: string, className: '4A' | '4B' | '4C') => void;
  onRemoveDemoRecords: () => void;
  onRefreshRecords: () => void;
  onResetAllData: () => void;
  onClose: () => void;
}

export const TeacherDashboardModal: React.FC<TeacherDashboardModalProps> = ({
  records,
  videos,
  teacherUnlockAll,
  onToggleTeacherUnlockAll,
  onImportScoreText,
  onUpsertManualRecord,
  onDeleteRecord,
  onRemoveDemoRecords,
  onRefreshRecords,
  onResetAllData,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'nilai' | 'karya' | 'jurnal'>('nilai');
  const [confirmReset, setConfirmReset] = useState(false);
  const [videoUrls, setVideoUrls] = useState<Record<string, string>>({});

  // Filtering & Score Collection State
  const [classFilter, setClassFilter] = useState<'ALL' | '4A' | '4B' | '4C'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [showCollectorPanel, setShowCollectorPanel] = useState(false);
  const [collectorMode, setCollectorMode] = useState<'kode' | 'manual' | 'cloud'>('kode');
  const [importText, setImportText] = useState('');
  const [collectorNotice, setCollectorNotice] = useState<string | null>(null);

  // Manual Entry State
  const [manualName, setManualName] = useState('');
  const [manualClass, setManualClass] = useState<'4A' | '4B' | '4C'>('4A');
  const [manualD1, setManualD1] = useState(6);
  const [manualD2, setManualD2] = useState(9);
  const [manualProject, setManualProject] = useState(true);
  const [manualScore, setManualScore] = useState(4800);
  const [manualAccuracy, setManualAccuracy] = useState(95);

  // Cloud Webhook URL State
  const [cloudUrlInput, setCloudUrlInput] = useState(() => getCloudSyncUrl());
  const [isSyncingCloud, setIsSyncingCloud] = useState(false);

  useEffect(() => {
    const map: Record<string, string> = {};
    videos.forEach((v) => {
      map[v.id] = URL.createObjectURL(v.blob);
    });
    setVideoUrls(map);
    return () => {
      Object.values(map).forEach((u) => URL.revokeObjectURL(u));
    };
  }, [videos]);

  // Filtered records for display & class-level inspection
  const filteredRecords = records.filter((r) => {
    const matchClass = classFilter === 'ALL' || r.className === classFilter;
    const matchQuery =
      !searchQuery.trim() ||
      r.name.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
      r.className.toLowerCase().includes(searchQuery.trim().toLowerCase());
    return matchClass && matchQuery;
  });

  const hasDemoRecords = records.some((r) => r.isDemo);
  const count4A = records.filter((r) => r.className === '4A').length;
  const count4B = records.filter((r) => r.className === '4B').length;
  const count4C = records.filter((r) => r.className === '4C').length;

  // Compute Auto-Journal & Class Metrics using Actual Final Grade
  const totalStudents = filteredRecords.length;
  let tuntasCount = 0;
  let sumGrade = 0;
  let sumScore = 0;
  let sumD1 = 0;
  let sumD2 = 0;

  filteredRecords.forEach((r) => {
    const d1 = r.door1Done ?? 0;
    const d2 = r.door2Done ?? 0;
    const grade100 = computeActualFinalGrade(r);
    if (grade100 >= 75) tuntasCount++;
    sumGrade += grade100;
    sumScore += r.score ?? 0;
    sumD1 += d1;
    sumD2 += d2;
  });

  const avgGrade = totalStudents > 0 ? Math.round(sumGrade / totalStudents) : 0;
  const avgScore = totalStudents > 0 ? Math.round(sumScore / totalStudents) : 0;
  const pctTuntas = totalStudents > 0 ? Math.round((tuntasCount / totalStudents) * 100) : 0;
  const avgD1 = totalStudents > 0 ? (sumD1 / totalStudents).toFixed(1) : '0';
  const avgD2 = totalStudents > 0 ? (sumD2 / totalStudents).toFixed(1) : '0';
  const todayFormatted = new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const handleImportCodesSubmit = () => {
    if (!importText.trim()) {
      setCollectorNotice('Tempelkan kode skor murid (SM4-...) atau data JSON terlebih dahulu.');
      return;
    }
    const count = onImportScoreText(importText);
    if (count > 0) {
      setCollectorNotice(`Berhasil mengumpulkan & menggabungkan ${count} data skor murid!`);
      setImportText('');
    } else {
      setCollectorNotice('Format kode skor tidak ditemukan. Pastikan kode diawali SM4-...');
    }
  };

  const handleImportJsonFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const count = onImportScoreText(text);
      setCollectorNotice(
        count > 0
          ? `Berhasil mengimpor ${count} data skor murid dari file!`
          : 'File tidak berisi data skor yang valid.'
      );
    } catch {
      setCollectorNotice('Gagal membaca file skor.');
    }
    e.target.value = '';
  };

  const handleExportJsonBackup = () => {
    const json = JSON.stringify(records, null, 2);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Data_Skor_Sambung_Menyambung_Kelas4_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleManualSave = () => {
    const clean = manualName.trim();
    if (!clean) {
      setCollectorNotice('Isi Nama Lengkap Murid terlebih dahulu.');
      return;
    }
    const nowStr =
      new Date().toLocaleDateString('id-ID') +
      ' ' +
      new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    onUpsertManualRecord({
      name: clean,
      className: manualClass,
      door1Done: Math.min(6, Math.max(0, Number(manualD1) || 0)),
      door2Done: Math.min(9, Math.max(0, Number(manualD2) || 0)),
      projectDone: manualProject,
      score: Math.max(0, Number(manualScore) || 0),
      accuracy: Math.min(100, Math.max(0, Number(manualAccuracy) || 100)),
      completedAt: nowStr,
      isDemo: false,
      lastActivity: 'Input/Update Guru',
    });
    setManualName('');
    setCollectorNotice(`Skor murid "${clean}" (${manualClass}) berhasil disimpan ke daftar nilai!`);
  };

  const handleSaveAndSyncCloud = async () => {
    setCloudSyncUrl(cloudUrlInput);
    if (!cloudUrlInput.trim()) {
      setCollectorNotice('URL Cloud Sync dikosongkan. Mode penyimpanan lokal & Kode Skor aktif.');
      return;
    }
    setIsSyncingCloud(true);
    const res = await pullRecordsFromCloud();
    setIsSyncingCloud(false);
    onRefreshRecords();
    setCollectorNotice(
      res.syncedCount > 0
        ? `Cloud Sync aktif! Berhasil menarik ${res.syncedCount} data skor murid dari Cloud.`
        : 'URL Cloud Sync tersimpan. Setiap murid yang menyelesaikan misi akan otomatis mengirim skor ke URL ini.'
    );
  };

  /**
   * Generate a neatly formatted Excel Spreadsheet (.xls) with styled tables,
   * actual final grades (0-100), accuracy, KKTP status, and Reflection Summary.
   */
  const handleDownloadSpreadsheet = () => {
    const rowsHtml = filteredRecords
      .map((r, i) => {
        const d1 = r.door1Done ?? 0;
        const d2 = r.door2Done ?? 0;
        const proj = r.projectDone ? 'Sudah Terunggah' : 'Belum';
        const actualGrade = computeActualFinalGrade(r);
        const isTuntas = actualGrade >= 75;
        const statusText = isTuntas ? 'TUNTAS KKTP' : 'PERLU BIMBINGAN';
        const statusBg = isTuntas ? '#D1FAE5' : '#FEF3C7';
        const statusColor = isTuntas ? '#065F46' : '#92400E';

        return `
          <tr>
            <td style="border:1px solid #CBD5E1;padding:8px;text-align:center;">${i + 1}</td>
            <td style="border:1px solid #CBD5E1;padding:8px;font-weight:bold;">${r.name}</td>
            <td style="border:1px solid #CBD5E1;padding:8px;text-align:center;">${r.className}</td>
            <td style="border:1px solid #CBD5E1;padding:8px;text-align:center;">${d1} / 6</td>
            <td style="border:1px solid #CBD5E1;padding:8px;text-align:center;">${d2} / 9</td>
            <td style="border:1px solid #CBD5E1;padding:8px;text-align:center;">${proj}</td>
            <td style="border:1px solid #CBD5E1;padding:8px;text-align:center;">${r.accuracy}%</td>
            <td style="border:1px solid #CBD5E1;padding:8px;text-align:right;font-weight:bold;">${r.score}</td>
            <td style="border:1px solid #CBD5E1;padding:8px;text-align:center;font-weight:bold;font-size:13pt;color:${statusColor};background:${statusBg};">${actualGrade}</td>
            <td style="border:1px solid #CBD5E1;padding:8px;text-align:center;font-weight:bold;color:${statusColor};background:${statusBg};">${statusText}</td>
            <td style="border:1px solid #CBD5E1;padding:8px;text-align:center;">${r.completedAt}</td>
          </tr>
        `;
      })
      .join('');

    const excelHtml = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta charset="UTF-8" />
        <!--[if gte mso 9]>
        <xml>
          <x:ExcelWorkbook>
            <x:ExcelWorksheets>
              <x:ExcelWorksheet>
                <x:Name>Rekap Nilai SAS PPKn</x:Name>
                <x:WorksheetOptions><x:DisplayGridlines/></x:WorksheetOptions>
              </x:ExcelWorksheet>
            </x:ExcelWorksheets>
          </x:ExcelWorkbook>
        </xml>
        <![endif]-->
      </head>
      <body style="font-family:Calibri,Arial,sans-serif;font-size:11pt;color:#0F172A;">
        <table style="border-collapse:collapse;width:100%;">
          <tr>
            <td colspan="11" style="background:#0F172A;color:#FBBF24;font-size:15pt;font-weight:bold;padding:12px;text-align:center;">
              REKAPITULASI NILAI AKTUAL EVALUASI SAS — SAMBUNG MENYAMBUNG (PPKn KELAS 4)
            </td>
          </tr>
          <tr>
            <td colspan="11" style="background:#1E293B;color:#F8FAFC;font-size:10pt;padding:8px;text-align:center;">
              By. Andika Faris, M.Pd., Gr. · Kabupaten Pamekasan · Tanggal Unduh: ${todayFormatted} · Filter Kelas: ${classFilter === 'ALL' ? 'Semua Kelas (4A, 4B, 4C)' : classFilter} · KKTP Minimal: 75
            </td>
          </tr>
          <tr><td colspan="11" style="height:10px;"></td></tr>
          <tr style="background:#F59E0B;color:#0F172A;font-weight:bold;text-align:center;">
            <th style="border:1px solid #94A3B8;padding:9px;">No</th>
            <th style="border:1px solid #94A3B8;padding:9px;">Nama Lengkap Murid</th>
            <th style="border:1px solid #94A3B8;padding:9px;">Kelas</th>
            <th style="border:1px solid #94A3B8;padding:9px;">Pintu 1: Pancasila (6)</th>
            <th style="border:1px solid #94A3B8;padding:9px;">Pintu 2: Aturan &amp; Hak (9)</th>
            <th style="border:1px solid #94A3B8;padding:9px;">Pintu 3: Proyek Video</th>
            <th style="border:1px solid #94A3B8;padding:9px;">Akurasi Aktual</th>
            <th style="border:1px solid #94A3B8;padding:9px;">Skor Poin</th>
            <th style="border:1px solid #94A3B8;padding:9px;">Nilai Akhir Aktual (0-100)</th>
            <th style="border:1px solid #94A3B8;padding:9px;">Status Ketuntasan (KKTP ≥ 75)</th>
            <th style="border:1px solid #94A3B8;padding:9px;">Waktu Penyelesaian</th>
          </tr>
          ${rowsHtml}
          <tr><td colspan="11" style="height:12px;"></td></tr>
          <tr style="background:#F1F5F9;font-weight:bold;">
            <td colspan="2" style="border:1px solid #CBD5E1;padding:8px;">RINGKASAN CAPAIAN KELAS</td>
            <td colspan="2" style="border:1px solid #CBD5E1;padding:8px;text-align:center;">Total Murid: ${totalStudents}</td>
            <td colspan="2" style="border:1px solid #CBD5E1;padding:8px;text-align:center;">Rata-Rata Skor: ${avgScore} Poin</td>
            <td colspan="2" style="border:1px solid #CBD5E1;padding:8px;text-align:center;">Rata-Rata Nilai Aktual: ${avgGrade} / 100</td>
            <td colspan="2" style="border:1px solid #CBD5E1;padding:8px;text-align:center;">Tuntas KKTP: ${tuntasCount} Murid (${pctTuntas}%)</td>
            <td colspan="1" style="border:1px solid #CBD5E1;padding:8px;text-align:center;">Video: ${videos.length}</td>
          </tr>
        </table>
      </body>
      </html>
    `;

    const blob = new Blob(['\ufeff', excelHtml], {
      type: 'application/vnd.ms-excel;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Spreadsheet_Nilai_Aktual_Sambung_Menyambung_Kelas4_${new Date().toISOString().slice(0, 10)}.xls`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDownloadStudentVideo = (v: StudentVideoRecord) => {
    const blobUrl = URL.createObjectURL(v.blob);
    const ext = v.blob.type.includes('mp4') ? 'mp4' : 'webm';
    const a = document.createElement('a');
    a.href = blobUrl;
    a.download = `Video_Komitmen_${v.className}_${v.studentName.replace(/\s+/g, '_')}.${ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(blobUrl), 3000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/90 flex items-center justify-center p-2.5 sm:p-4">
      <div
        id="printableSection"
        className="hud-surface w-full max-w-6xl rounded-2xl p-3.5 sm:p-6 max-h-[94vh] flex flex-col"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
          <div>
            <h3 className="font-display text-lg sm:text-2xl font-bold text-slate-50">
              Dashboard Admin & Guru: Pengumpul Skor, Karya & Jurnal Refleksi
            </h3>
            <p className="text-xs text-slate-400">
              By. Andika Faris @ Copyright · Pendidikan Pancasila Kelas 4 · KKTP ≥ 75 · Sinkronisasi Real-Time & Lintas Perangkat
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="tactile-btn w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 font-bold text-slate-300"
          >
            ✕
          </button>
        </div>

        {/* Segmented Control Tabs & Global Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 my-2.5">
          <div className="flex items-center gap-1 p-1 bg-slate-900 rounded-xl border border-slate-800">
            <button
              type="button"
              onClick={() => setActiveTab('nilai')}
              className={`px-3 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'nilai'
                  ? 'bg-amber-500 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Nilai Hasil Murid ({records.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('karya')}
              className={`px-3 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'karya'
                  ? 'bg-amber-500 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Karya Video ({videos.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('jurnal')}
              className={`px-3 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'jurnal'
                  ? 'bg-amber-500 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Jurnal Refleksi
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => {
                setCollectorNotice(null);
                setShowCollectorPanel((prev) => !prev);
              }}
              className={`tactile-btn px-3 py-2 rounded-xl text-xs font-bold border whitespace-nowrap shrink-0 ${
                showCollectorPanel
                  ? 'bg-amber-500 text-slate-950 border-amber-400'
                  : 'bg-amber-500/20 border-amber-400/60 text-amber-300 hover:bg-amber-500/30'
              }`}
            >
              + Kumpulkan / Impor Skor
            </button>
            <button
              type="button"
              onClick={onToggleTeacherUnlockAll}
              className={`tactile-btn px-3 py-2 rounded-xl text-xs font-bold border whitespace-nowrap shrink-0 ${
                teacherUnlockAll
                  ? 'bg-emerald-600/25 border-emerald-500 text-emerald-300'
                  : 'bg-slate-800 border-slate-700 text-slate-300'
              }`}
            >
              {teacherUnlockAll ? 'Demo Guru: Semua Gerbang Terbuka' : 'Buka Semua Gerbang'}
            </button>
            <button
              type="button"
              onClick={handleDownloadSpreadsheet}
              className="tactile-btn px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold whitespace-nowrap shrink-0"
            >
              Unduh Spreadsheet (.xls)
            </button>
            <button
              type="button"
              onClick={handleExportJsonBackup}
              className="tactile-btn px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-bold whitespace-nowrap shrink-0"
            >
              Backup (.json)
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="tactile-btn px-3 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold whitespace-nowrap shrink-0"
            >
              Cetak
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="tactile-btn px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold whitespace-nowrap shrink-0"
            >
              Reset
            </button>
          </div>
        </div>

        {confirmReset && (
          <div className="mb-2.5 p-3 rounded-xl bg-rose-950/80 border border-rose-500/60 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-rose-200">
              Pilih mode reset data skor dan karya murid:
            </span>
            <div className="flex flex-wrap gap-2">
              {hasDemoRecords && (
                <button
                  type="button"
                  onClick={() => {
                    onRemoveDemoRecords();
                    setConfirmReset(false);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-amber-500 text-slate-950 text-xs font-bold"
                >
                  Hapus Data Contoh Saja
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  onResetAllData();
                  setConfirmReset(false);
                }}
                className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold"
              >
                Reset Semua ke Awal
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 text-xs font-bold"
              >
                Batal
              </button>
            </div>
          </div>
        )}

        {/* COLLAPSIBLE MULTI-DEVICE SCORE COLLECTOR PANEL */}
        {showCollectorPanel && (
          <div className="mb-3 p-3.5 rounded-xl bg-slate-900/95 border border-amber-400/50 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setCollectorMode('kode')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                    collectorMode === 'kode'
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  1. Tempel Kode Skor / File Murid
                </button>
                <button
                  type="button"
                  onClick={() => setCollectorMode('manual')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                    collectorMode === 'manual'
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  2. Input / Edit Nilai Manual
                </button>
                <button
                  type="button"
                  onClick={() => setCollectorMode('cloud')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                    collectorMode === 'cloud'
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  3. Sinkronisasi Cloud / Google Sheet
                </button>
              </div>
              <button
                type="button"
                onClick={() => setShowCollectorPanel(false)}
                className="text-xs font-bold text-slate-400 hover:text-white"
              >
                Tutup Panel ✕
              </button>
            </div>

            {collectorMode === 'kode' && (
              <div className="space-y-2">
                <p className="text-xs text-slate-300">
                  Jika murid bermain di HP/perangkat masing-masing melalui GitHub Pages, murid cukup menekan tombol <strong>Setor Skor</strong> lalu mengirim <strong>Kode Skor (SM4-...)</strong> ke WhatsApp/Grup Kelas. Tempelkan satu atau banyak pesan Kode Skor sekaligus di bawah ini:
                </p>
                <div className="flex flex-col sm:flex-row gap-2">
                  <textarea
                    rows={2}
                    value={importText}
                    onChange={(e) => setImportText(e.target.value)}
                    placeholder="Tempel satu atau banyak Kode Skor murid (contoh: SM4-eyJuIjoi...) atau isi file JSON di sini..."
                    className="flex-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-100 font-mono-num focus:border-amber-400 focus:outline-none"
                  />
                  <div className="flex sm:flex-col gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={handleImportCodesSubmit}
                      className="tactile-btn px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-display font-extrabold text-xs"
                    >
                      Gabungkan Skor
                    </button>
                    <label className="tactile-btn px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-display font-bold text-xs text-center cursor-pointer">
                      Impor File (.json)
                      <input
                        type="file"
                        accept=".json,application/json,text/plain"
                        onChange={handleImportJsonFile}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              </div>
            )}

            {collectorMode === 'manual' && (
              <div className="grid grid-cols-2 sm:grid-cols-7 gap-2 items-end">
                <div className="col-span-2">
                  <label className="block text-[11px] font-bold text-slate-300 mb-0.5">
                    Nama Murid
                  </label>
                  <input
                    type="text"
                    value={manualName}
                    onChange={(e) => setManualName(e.target.value)}
                    placeholder="Nama lengkap murid..."
                    className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-0.5">
                    Kelas
                  </label>
                  <select
                    value={manualClass}
                    onChange={(e) => setManualClass(e.target.value as '4A' | '4B' | '4C')}
                    className="w-full px-2 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-slate-100"
                  >
                    <option value="4A">4A</option>
                    <option value="4B">4B</option>
                    <option value="4C">4C</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-0.5">
                    Pintu 1 (0-6)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={6}
                    value={manualD1}
                    onChange={(e) => setManualD1(Number(e.target.value))}
                    className="w-full px-2 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-slate-100 font-mono-num"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-0.5">
                    Pintu 2 (0-9)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={9}
                    value={manualD2}
                    onChange={(e) => setManualD2(Number(e.target.value))}
                    className="w-full px-2 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-slate-100 font-mono-num"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-0.5">
                    Skor Poin
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={50}
                    value={manualScore}
                    onChange={(e) => setManualScore(Number(e.target.value))}
                    className="w-full px-2 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-slate-100 font-mono-num"
                  />
                </div>
                <div className="col-span-2 sm:col-span-1 flex flex-col gap-1">
                  <label className="flex items-center gap-1 text-[10px] text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={manualProject}
                      onChange={(e) => setManualProject(e.target.checked)}
                    />
                    <span>Proyek Video</span>
                  </label>
                  <button
                    type="button"
                    onClick={handleManualSave}
                    className="tactile-btn w-full py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-display font-extrabold text-xs"
                  >
                    Simpan
                  </button>
                </div>
              </div>
            )}

            {collectorMode === 'cloud' && (
              <div className="space-y-2">
                <p className="text-xs text-slate-300">
                  Opsional: Masukkan URL Web App Google Apps Script / Webhook JSON agar semua perangkat murid di GitHub Pages otomatis menyetor skor ke Cloud Guru.
                </p>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="url"
                    value={cloudUrlInput}
                    onChange={(e) => setCloudUrlInput(e.target.value)}
                    placeholder="https://script.google.com/macros/s/.../exec"
                    className="flex-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-100 font-mono-num"
                  />
                  <button
                    type="button"
                    disabled={isSyncingCloud}
                    onClick={handleSaveAndSyncCloud}
                    className="tactile-btn px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-display font-extrabold text-xs shrink-0"
                  >
                    {isSyncingCloud ? 'Menarik Data...' : 'Simpan & Tarik Skor Cloud'}
                  </button>
                </div>
              </div>
            )}

            {collectorNotice && (
              <div className="px-3 py-1.5 rounded-lg bg-emerald-950/90 border border-emerald-500/50 text-emerald-200 text-xs font-semibold">
                {collectorNotice}
              </div>
            )}
          </div>
        )}

        {/* TAB 1: NILAI AKTUAL */}
        {activeTab === 'nilai' && (
          <div className="flex-1 flex flex-col min-h-0 space-y-2.5">
            {/* Live Score Collection Summary Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 shrink-0">
              <div className="p-2.5 rounded-xl bg-slate-900/90 border border-slate-800 flex items-center justify-between">
                <div>
                  <div className="text-[11px] text-slate-400">Data Murid Terkumpul</div>
                  <div className="font-display font-mono-num text-base sm:text-lg font-extrabold text-slate-100">
                    {totalStudents} Murid
                  </div>
                </div>
                <div className="text-[10px] font-mono-num text-slate-400 text-right leading-tight">
                  <div>4A: {count4A}</div>
                  <div>4B: {count4B} · 4C: {count4C}</div>
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-900/90 border border-amber-500/30">
                <div className="text-[11px] text-amber-400">Rata-Rata Skor Poin</div>
                <div className="font-display font-mono-num text-base sm:text-lg font-extrabold text-amber-300">
                  {avgScore} Poin
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-900/90 border border-sky-500/30">
                <div className="text-[11px] text-sky-400">Rata-Rata Nilai Aktual</div>
                <div className="font-display font-mono-num text-base sm:text-lg font-extrabold text-sky-300">
                  {avgGrade} / 100
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-900/90 border border-emerald-500/30">
                <div className="text-[11px] text-emerald-400">Ketuntasan KKTP (≥75)</div>
                <div className="font-display font-mono-num text-base sm:text-lg font-extrabold text-emerald-300">
                  {tuntasCount}/{totalStudents} ({pctTuntas}%)
                </div>
              </div>
            </div>

            {/* Filter by Class, Search & Clean Demo Data Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800">
                {(['ALL', '4A', '4B', '4C'] as const).map((cls) => (
                  <button
                    key={cls}
                    type="button"
                    onClick={() => setClassFilter(cls)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors ${
                      classFilter === cls
                        ? 'bg-amber-500 text-slate-950'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {cls === 'ALL' ? 'Semua Kelas' : `Kelas ${cls}`}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2 flex-1 sm:flex-initial justify-end">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari nama murid..."
                  className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-100 focus:border-amber-400 focus:outline-none w-40 sm:w-52"
                />
                {hasDemoRecords && (
                  <button
                    type="button"
                    onClick={onRemoveDemoRecords}
                    title="Hapus 4 nama data contoh awal agar hanya menampilkan murid asli"
                    className="tactile-btn px-2.5 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 text-amber-300 text-xs font-bold whitespace-nowrap"
                  >
                    Bersihkan Data Contoh
                  </button>
                )}
                <button
                  type="button"
                  onClick={onRefreshRecords}
                  className="tactile-btn px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-bold whitespace-nowrap"
                >
                  Segarkan
                </button>
              </div>
            </div>

            {/* Student Score Table */}
            <div className="overflow-auto custom-scroll flex-1 border border-slate-800 rounded-xl bg-slate-900/75">
              {filteredRecords.length === 0 ? (
                <div className="text-center py-10 text-slate-400 px-4">
                  <p className="font-bold text-sm text-slate-200 mb-1">
                    Belum ada data skor murid untuk filter ini.
                  </p>
                  <p className="text-xs">
                    Skor murid akan otomatis terkumpul saat murid bermain, atau klik <strong>+ Kumpulkan / Impor Skor</strong> untuk menggabungkan kode skor dari perangkat murid lain.
                  </p>
                </div>
              ) : (
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead className="bg-slate-900 sticky top-0 border-b border-slate-800">
                    <tr className="text-slate-400 font-semibold text-xs">
                      <th className="py-2.5 px-2.5">No</th>
                      <th className="py-2.5 px-2.5">Nama Murid</th>
                      <th className="py-2.5 px-2">Kelas</th>
                      <th className="py-2.5 px-2">Pintu 1 (6)</th>
                      <th className="py-2.5 px-2">Pintu 2 (9)</th>
                      <th className="py-2.5 px-2">Proyek Video</th>
                      <th className="py-2.5 px-2.5 text-right">Skor Poin</th>
                      <th className="py-2.5 px-2 text-right">Akurasi</th>
                      <th className="py-2.5 px-2.5 text-right">Nilai Akhir</th>
                      <th className="py-2.5 px-2.5">Status KKTP</th>
                      <th className="py-2.5 px-2">Waktu</th>
                      <th className="py-2.5 px-2 text-center">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70 text-slate-200">
                    {filteredRecords.map((r, idx) => {
                      const d1 = r.door1Done ?? 0;
                      const d2 = r.door2Done ?? 0;
                      const proj = Boolean(r.projectDone);
                      const grade100 = computeActualFinalGrade(r);
                      const tuntas = grade100 >= 75;

                      return (
                        <tr key={`${r.name}_${r.className}_${idx}`} className="hover:bg-slate-800/40">
                          <td className="py-2 px-2.5 font-mono-num text-slate-400">{idx + 1}</td>
                          <td className="py-2 px-2.5 font-semibold text-slate-100">
                            <div className="flex items-center gap-1.5">
                              <span>{r.name}</span>
                              {r.isDemo && (
                                <span className="text-[10px] font-normal text-slate-400">
                                  (Contoh)
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="py-2 px-2 font-semibold text-amber-300">{r.className}</td>
                          <td className="py-2 px-2 font-mono-num text-amber-400">{d1} / 6</td>
                          <td className="py-2 px-2 font-mono-num text-sky-400">{d2} / 9</td>
                          <td className="py-2 px-2">
                            {proj ? (
                              <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold text-xs">
                                <IconCheckCrest className="w-3.5 h-3.5" /> Terunggah
                              </span>
                            ) : (
                              <span className="text-slate-500 text-xs">Belum</span>
                            )}
                          </td>
                          <td className="py-2 px-2.5 text-right font-mono-num font-bold text-emerald-400">
                            {r.score}
                          </td>
                          <td className="py-2 px-2 text-right font-mono-num text-slate-300">
                            {r.accuracy}%
                          </td>
                          <td
                            className={`py-2 px-2.5 text-right font-mono-num font-bold text-base ${
                              tuntas ? 'text-emerald-400' : 'text-amber-400'
                            }`}
                          >
                            {grade100}
                          </td>
                          <td className="py-2 px-2.5">
                            <span
                              className={`text-xs font-bold ${
                                tuntas ? 'text-emerald-400' : 'text-amber-400'
                              }`}
                            >
                              {tuntas ? 'TUNTAS KKTP' : 'PERLU BIMBINGAN'}
                            </span>
                          </td>
                          <td className="py-2 px-2 font-mono-num text-[11px] text-slate-400 whitespace-nowrap">
                            {r.completedAt}
                          </td>
                          <td className="py-2 px-2 text-center">
                            <button
                              type="button"
                              onClick={() => onDeleteRecord(r.name, r.className)}
                              title={`Hapus data ${r.name}`}
                              className="px-2 py-1 rounded bg-rose-950/70 hover:bg-rose-600 text-rose-300 hover:text-white text-[11px] font-bold transition-colors"
                            >
                              Hapus
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: KARYA VIDEO MURID (DENGAN UNDUH VIDEO LANGSUNG) */}
        {activeTab === 'karya' && (
          <div className="overflow-auto custom-scroll flex-1 border border-slate-800 rounded-xl bg-slate-900/75 p-4">
            {videos.length === 0 ? (
              <div className="text-center py-12 text-slate-400">
                <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-slate-800 flex items-center justify-center text-rose-400">
                  <IconVideoReel className="w-6 h-6" />
                </div>
                <p className="font-semibold text-sm text-slate-200">
                  Belum ada video komitmen yang diunggah murid pada sesi ini.
                </p>
                <p className="text-xs mt-1">
                  Video komitmen yang diunggah murid melalui Gerbang PROYEK akan otomatis tersimpan dan dapat diunduh di sini.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {videos.map((v) => {
                  const url = videoUrls[v.id] || '';
                  return (
                    <div
                      key={v.id}
                      className="bg-slate-900 rounded-xl border border-slate-800 p-4 flex flex-col gap-3"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-bold text-sm text-slate-100">{v.studentName}</div>
                          <div className="text-xs text-slate-400">
                            Kelas {v.className} · {v.uploadedAt}
                          </div>
                        </div>
                        <span className="font-mono-num text-xs font-semibold text-emerald-400">
                          {v.compressedMB} MB
                        </span>
                      </div>
                      {url && (
                        <video
                          src={url}
                          controls
                          playsInline
                          className="w-full max-h-44 rounded-lg bg-black"
                        />
                      )}
                      <button
                        type="button"
                        onClick={() => handleDownloadStudentVideo(v)}
                        className="tactile-btn w-full py-2.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs flex items-center justify-center gap-2"
                      >
                        <IconVideoReel className="w-4 h-4" />
                        <span>Unduh Video Karya Murid</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: JURNAL REFLEKSI OTOMATIS */}
        {activeTab === 'jurnal' && (
          <div className="overflow-auto custom-scroll flex-1 border border-slate-800 rounded-xl bg-slate-900/75 p-4 sm:p-5 space-y-4">
            <div className="bg-slate-900 border border-amber-500/30 rounded-xl p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5 text-xs">
                <span className="font-bold text-amber-400">Jurnal Harian Otomatis</span>
                <span className="text-slate-400">{todayFormatted}</span>
              </div>
              <h4 className="font-display font-bold text-base sm:text-lg text-slate-100">
                Evaluasi Sumatif Akhir Semester (SAS) — Pendidikan Pancasila (PPKn) Kelas 4
              </h4>
              <p className="text-xs text-slate-400 mt-1">
                Capaian Tujuan Pembelajaran: [PPKn.TP4.1] Makna & Penerapan Pancasila serta [PPKn.TP4.2] Aturan, Norma, Hak & Kewajiban Anak.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
                <div className="text-xs text-slate-400">Partisipasi Murid</div>
                <div className="font-display font-mono-num text-xl font-bold text-slate-100 mt-1">
                  {totalStudents} Murid
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-900 border border-emerald-500/30">
                <div className="text-xs text-emerald-400">Ketuntasan KKTP (≥75)</div>
                <div className="font-display font-mono-num text-xl font-bold text-emerald-300 mt-1">
                  {tuntasCount}/{totalStudents} ({pctTuntas}%)
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-900 border border-sky-500/30">
                <div className="text-xs text-sky-400">Rata-Rata Nilai Aktual</div>
                <div className="font-display font-mono-num text-xl font-bold text-sky-300 mt-1">
                  {avgGrade} / 100
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-900 border border-rose-500/30">
                <div className="text-xs text-rose-400">Karya Video Proyek</div>
                <div className="font-display font-mono-num text-xl font-bold text-rose-300 mt-1">
                  {videos.length} Video
                </div>
              </div>
            </div>

            <div className="space-y-3 text-xs sm:text-sm text-slate-300 leading-relaxed">
              <div className="p-4 rounded-xl border border-slate-800 bg-slate-900">
                <div className="font-bold text-slate-100 mb-1">
                  01. Analisis Capaian Pemahaman Materi
                </div>
                <p>
                  Pada Gerbang 1 (Pancasila), rata-rata penyelesaian mencapai {avgD1} dari 6 level. Murid menunjukkan pemahaman kuat pada simbol sila dan penerapan gotong royong "ro-ro" serta kejujuran. Pada Gerbang 2 (Aturan, Hak & Kewajiban), rata-rata penyelesaian mencapai {avgD2} dari 9 level, dengan tantangan tertinggi pada analisis keseimbangan hak-kewajiban dan dampak pelanggaran norma (Level 7–9).
                </p>
              </div>
              <div className="p-4 rounded-xl border border-slate-800 bg-slate-900">
                <div className="font-bold text-slate-100 mb-1">
                  02. Refleksi Proses Belajar & Keterlibatan Murid
                </div>
                <p>
                  Penggunaan mekanik puzzle goresan jalur 3D Sambung Menyambung meningkatkan ketelitian murid membaca deskripsi konsep sebelum menghubungkan pasangan. Sebanyak {pctTuntas}% murid telah melampaui batas ketuntasan minimal (KKTP ≥ 75).
                </p>
              </div>
              <div className="p-4 rounded-xl border border-slate-800 bg-slate-900">
                <div className="font-bold text-slate-100 mb-1">
                  03. Rencana Tindak Lanjut Guru
                </div>
                <p>
                  Murid yang belum mencapai nilai aktual 75 diberikan pendampingan penguatan konsep pada level 7–9 melalui diskusi studi kasus nyata di kelas, sedangkan murid yang tuntas diberikan pengayaan apresiasi karya video komitmen.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

/**
 * Student Score Submission Modal ("Setor Skor ke Guru")
 * Allows students playing on separate phones/devices via GitHub Pages
 * to copy their encoded score token (SM4-...) or share link to the teacher.
 */
export const StudentScoreShareModal: React.FC<{
  record: LeaderboardRecord;
  onClose: () => void;
}> = ({ record, onClose }) => {
  const [copiedType, setCopiedType] = useState<'kode' | 'link' | null>(null);
  const scoreToken = encodeScoreToken(record);
  const actualGrade = computeActualFinalGrade(record);
  const shareUrl = `${window.location.origin}${window.location.pathname}?skor=${encodeURIComponent(
    scoreToken
  )}`;

  const handleCopyText = async (text: string, type: 'kode' | 'link') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedType(type);
      window.setTimeout(() => setCopiedType(null), 2500);
    } catch {
      // Fallback copy
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopiedType(type);
      window.setTimeout(() => setCopiedType(null), 2500);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/88 flex items-center justify-center p-4">
      <div className="hud-surface w-full max-w-md rounded-2xl p-5 sm:p-6 text-center space-y-3.5">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
          <span className="font-display font-extrabold text-sm sm:text-base text-amber-300">
            Setor Skor Hasil Misi ke Guru
          </span>
          <button
            type="button"
            onClick={onClose}
            className="tactile-btn w-8 h-8 rounded-lg bg-slate-800 text-slate-300 font-bold"
          >
            ✕
          </button>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-900/90 border border-emerald-500/40 grid grid-cols-3 gap-2 text-center">
          <div>
            <div className="text-[10px] text-slate-400">Murid & Kelas</div>
            <div className="font-bold text-xs sm:text-sm text-slate-100 truncate">
              {record.name} ({record.className})
            </div>
          </div>
          <div>
            <div className="text-[10px] text-slate-400">Skor Poin</div>
            <div className="font-mono-num font-extrabold text-sm sm:text-base text-emerald-400">
              {record.score}
            </div>
          </div>
          <div>
            <div className="text-[10px] text-slate-400">Nilai Aktual</div>
            <div className="font-mono-num font-extrabold text-sm sm:text-base text-sky-400">
              {actualGrade} / 100
            </div>
          </div>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed">
          Skor kamu <strong>sudah otomatis tersimpan</strong> di perangkat ini. Jika Bapak/Ibu Guru membuka Dashboard di perangkat berbeda, salin <strong>Kode Skor</strong> di bawah lalu kirimkan ke Guru:
        </p>

        <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-700 text-left">
          <div className="text-[10px] font-bold text-amber-400 mb-1">Kode Setor Skor Murid:</div>
          <div className="font-mono-num text-[11px] text-slate-200 break-all select-all bg-slate-900 p-2 rounded-lg border border-slate-800">
            {scoreToken}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() =>
              handleCopyText(
                `Setor Skor Sambung Menyambung - ${record.name} (Kelas ${record.className}) - Skor: ${record.score} Poin (Nilai: ${actualGrade}/100)\nKode: ${scoreToken}`,
                'kode'
              )
            }
            className="tactile-btn py-2.5 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-display font-extrabold text-xs"
          >
            {copiedType === 'kode' ? '✓ Kode Tersalin!' : 'Salin Kode Skor'}
          </button>
          <button
            type="button"
            onClick={() => handleCopyText(shareUrl, 'link')}
            className="tactile-btn py-2.5 px-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-display font-bold text-xs"
          >
            {copiedType === 'link' ? '✓ Link Tersalin!' : 'Salin Link Skor'}
          </button>
        </div>
      </div>
    </div>
  );
};

