import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { MeshSymbolType } from '../data/curriculumData';

export type SceneMode = 'login' | 'doors' | 'gameplay' | 'ambient';

export interface GameplayNode3D {
  id: string;
  meshType: MeshSymbolType;
  color: string;
  x: number;
  y: number;
  connected: boolean;
  selected: boolean;
}

export interface CenterWalker3D {
  id: string;
  x: number;
  y: number;
  angle: number;
}

interface ThreeCanvasProps {
  mode: SceneMode;
  nodesLiveRef: React.MutableRefObject<GameplayNode3D[]>;
  walkersLiveRef: React.MutableRefObject<CenterWalker3D[]>;
  layoutVersion: number;
}

// Pre-allocated scratch vector (Zero GC in render loop)
const _scratchVec = new THREE.Vector3();

function detectSoftwareGl(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export const ThreeCanvas: React.FC<ThreeCanvasProps> = ({
  mode,
  nodesLiveRef,
  walkersLiveRef,
  layoutVersion,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);

  const stateRef = useRef<{
    mode: SceneMode;
    needsRebuildStage: boolean;
  }>({
    mode,
    needsRebuildStage: true,
  });

  useEffect(() => {
    stateRef.current.mode = mode;
  }, [mode]);

  useEffect(() => {
    stateRef.current.needsRebuildStage = true;
  }, [layoutVersion]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    let width = window.innerWidth;
    let height = window.innerHeight;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0b0f17, 0.00075);

    const fov = 45;
    const camZ = 500;
    const camera = new THREE.PerspectiveCamera(fov, width / height, 1, 2000);
    camera.position.set(0, 0, camZ);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Studio Environment Map
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    // 3-Point Warm/Cool Studio Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0xbae6fd, 0x78350f, 1.05);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfffbeb, 1.45);
    keyLight.position.set(180, 280, 340);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.85);
    rimLight.position.set(-220, -140, 200);
    scene.add(rimLight);

    const screenToWorld = (sx: number, sy: number, z = 0, target = _scratchVec): THREE.Vector3 => {
      const vFovRad = (fov * Math.PI) / 180;
      const dist = camZ - z;
      const visHeight = 2 * dist * Math.tan(vFovRad / 2);
      const visWidth = visHeight * (width / height);
      const wx = (sx / width - 0.5) * visWidth;
      const wy = (0.5 - sy / height) * visHeight;
      return target.set(wx, wy, z);
    };

    const loginLogoGroup = new THREE.Group();
    const stageGroup = new THREE.Group();
    const walkerGroup = new THREE.Group();
    scene.add(loginLogoGroup, stageGroup, walkerGroup);

    /**
     * Build Login Hero 3D Nusantara Monument Gate
     */
    const buildLoginPortal = () => {
      const root = new THREE.Group();
      const frameMat = new THREE.MeshStandardMaterial({
        color: 0xd97706,
        roughness: 0.45,
        metalness: 0.4,
      });
      const panelMat = new THREE.MeshStandardMaterial({
        color: 0x0ea5e9,
        roughness: 0.22,
        metalness: 0.7,
      });
      const goldMat = new THREE.MeshStandardMaterial({
        color: 0xfbbf24,
        roughness: 0.16,
        metalness: 0.92,
      });

      const baseStep1 = new THREE.Mesh(new THREE.BoxGeometry(56, 4, 14), goldMat);
      baseStep1.position.set(0, -30, 0);
      const baseStep2 = new THREE.Mesh(new THREE.BoxGeometry(48, 3.5, 11), frameMat);
      baseStep2.position.set(0, -26.5, 0);
      root.add(baseStep1, baseStep2);

      const pillarGeo = new THREE.BoxGeometry(7.2, 54, 9);
      const leftPillar = new THREE.Mesh(pillarGeo, frameMat);
      leftPillar.position.set(-20, 1, 0);
      const rightPillar = new THREE.Mesh(pillarGeo, frameMat);
      rightPillar.position.set(20, 1, 0);

      const capGeo = new THREE.ConeGeometry(5.5, 9, 4);
      const leftCap = new THREE.Mesh(capGeo, goldMat);
      leftCap.position.set(-20, 32, 0);
      leftCap.rotation.y = Math.PI / 4;
      const rightCap = new THREE.Mesh(capGeo, goldMat);
      rightCap.position.set(20, 32, 0);
      rightCap.rotation.y = Math.PI / 4;
      root.add(leftPillar, rightPillar, leftCap, rightCap);

      const arch = new THREE.Mesh(new THREE.TorusGeometry(20, 3.8, 12, 28, Math.PI), goldMat);
      arch.position.set(0, 27, 0);
      root.add(arch);

      const leftPivot = new THREE.Group();
      leftPivot.position.set(-16.2, 1, 2);
      const leftLeaf = new THREE.Mesh(new THREE.BoxGeometry(15.8, 50, 3), panelMat);
      leftLeaf.position.set(7.9, 0, 0);
      leftPivot.add(leftLeaf);

      const rightPivot = new THREE.Group();
      rightPivot.position.set(16.2, 1, 2);
      const rightLeaf = new THREE.Mesh(new THREE.BoxGeometry(15.8, 50, 3), panelMat);
      rightLeaf.position.set(-7.9, 0, 0);
      rightPivot.add(rightLeaf);

      const starOrb = new THREE.Mesh(new THREE.OctahedronGeometry(8.5, 0), goldMat);
      starOrb.position.set(0, 3, 4);

      root.add(leftPivot, rightPivot, starOrb);
      root.scale.setScalar(0.9);
      return { root, leftPivot, rightPivot, starOrb };
    };

    const loginDoorObj = buildLoginPortal();
    loginLogoGroup.add(loginDoorObj.root);

    /**
     * Create 3D Center Patrolling Challenge Obstacle (Nusantara Guardian Chakram)
     */
    const createWalkerObstacleMesh = (): THREE.Group => {
      const g = new THREE.Group();
      const crimsonMat = new THREE.MeshStandardMaterial({
        color: 0xf43f5e,
        roughness: 0.2,
        metalness: 0.75,
        emissive: 0x881337,
        emissiveIntensity: 0.35,
      });
      const goldMat = new THREE.MeshStandardMaterial({
        color: 0xfbbf24,
        roughness: 0.18,
        metalness: 0.9,
      });
      const darkMat = new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        roughness: 0.35,
        metalness: 0.6,
      });

      const core = new THREE.Mesh(new THREE.OctahedronGeometry(5.6, 0), crimsonMat);
      const armor = new THREE.Mesh(new THREE.CylinderGeometry(7.5, 7.5, 2.2, 6), darkMat);
      armor.rotation.x = Math.PI / 2;
      g.add(core, armor);

      // 4 Golden Blades around the obstacle
      for (let i = 0; i < 4; i++) {
        const blade = new THREE.Mesh(new THREE.ConeGeometry(2.3, 6.2, 4), goldMat);
        const angle = (i * Math.PI) / 2;
        blade.position.set(Math.cos(angle) * 8.4, Math.sin(angle) * 8.4, 0);
        blade.rotation.z = angle - Math.PI / 2;
        g.add(blade);
      }
      return g;
    };

    /**
     * Precision Multi-Part Symbolic 3D Sculptures for all 23 PPKn Concepts
     * Every symbol is sculpted with unmistakable, accurate visual details!
     */
    const createSymbolicMesh = (meshType: MeshSymbolType, colorHex: number): THREE.Group => {
      const group = new THREE.Group();

      const mainMat = new THREE.MeshStandardMaterial({
        color: colorHex,
        roughness: 0.24,
        metalness: 0.48,
      });
      const goldMat = new THREE.MeshStandardMaterial({
        color: 0xfbbf24,
        roughness: 0.16,
        metalness: 0.9,
      });
      const ivoryMat = new THREE.MeshStandardMaterial({
        color: 0xf8fafc,
        roughness: 0.4,
        metalness: 0.1,
      });
      const skinMat = new THREE.MeshStandardMaterial({
        color: 0xfde68a,
        roughness: 0.38,
        metalness: 0.12,
      });
      const woodMat = new THREE.MeshStandardMaterial({
        color: 0x92400e,
        roughness: 0.65,
        metalness: 0.1,
      });
      const darkShieldMat = new THREE.MeshStandardMaterial({
        color: 0x0f172a,
        roughness: 0.35,
        metalness: 0.5,
      });
      const redMat = new THREE.MeshStandardMaterial({
        color: 0xef4444,
        roughness: 0.28,
        metalness: 0.3,
      });
      const greenMat = new THREE.MeshStandardMaterial({
        color: 0x10b981,
        roughness: 0.3,
        metalness: 0.25,
      });

      switch (meshType) {
        case 'star': {
          // Sila 1: Perisai Hitam dengan Bintang Emas 5 Sudut Presisi
          const shield = new THREE.Mesh(new THREE.BoxGeometry(13.5, 15, 2.2), darkShieldMat);
          shield.position.z = -1.5;
          const shieldRim = new THREE.Mesh(new THREE.BoxGeometry(14.7, 16.2, 1.4), goldMat);
          shieldRim.position.z = -2.0;

          const shape = new THREE.Shape();
          const spikes = 5;
          const outerR = 9.5;
          const innerR = 4.2;
          for (let i = 0; i < spikes * 2; i++) {
            const r = i % 2 === 0 ? outerR : innerR;
            const angle = (i * Math.PI) / spikes - Math.PI / 2;
            if (i === 0) shape.moveTo(Math.cos(angle) * r, Math.sin(angle) * r);
            else shape.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
          }
          shape.closePath();
          const geo = new THREE.ExtrudeGeometry(shape, {
            depth: 2.8,
            bevelEnabled: true,
            bevelThickness: 0.8,
            bevelSize: 0.6,
          });
          geo.center();
          const starMesh = new THREE.Mesh(geo, goldMat);
          starMesh.position.z = 1.0;
          group.add(shieldRim, shield, starMesh);
          break;
        }
        case 'pray': {
          // Tangan Berdoa Presisi (Folded Praying Hands with fingers, thumbs, wrists & cuffs)
          const leftHand = new THREE.Group();
          const rightHand = new THREE.Group();

          const palmGeo = new THREE.BoxGeometry(2.6, 8.2, 4.4);
          const palmL = new THREE.Mesh(palmGeo, skinMat);
          const palmR = new THREE.Mesh(palmGeo, skinMat);
          leftHand.add(palmL);
          rightHand.add(palmR);

          // 4 Finger ridges on top of each palm
          for (let f = 0; f < 4; f++) {
            const zOff = -1.35 + f * 0.9;
            const len = f === 1 || f === 2 ? 4.4 : 3.7;
            const fingerGeo = new THREE.CylinderGeometry(0.45, 0.52, len, 8);
            const fL = new THREE.Mesh(fingerGeo, skinMat);
            fL.position.set(0.2, 5.2, zOff);
            leftHand.add(fL);
            const fR = new THREE.Mesh(fingerGeo, skinMat);
            fR.position.set(-0.2, 5.2, zOff);
            rightHand.add(fR);
          }

          // Thumbs facing forward
          const thumbGeo = new THREE.CylinderGeometry(0.55, 0.65, 3.8, 8);
          const thumbL = new THREE.Mesh(thumbGeo, skinMat);
          thumbL.position.set(0.8, 0.8, 2.5);
          thumbL.rotation.x = -0.35;
          leftHand.add(thumbL);

          const thumbR = new THREE.Mesh(thumbGeo, skinMat);
          thumbR.position.set(-0.8, 0.8, 2.5);
          thumbR.rotation.x = -0.35;
          rightHand.add(thumbR);

          // Angle the two praying hands together at the fingertips
          leftHand.position.set(-1.75, 0.8, 0);
          leftHand.rotation.z = -0.17;
          rightHand.position.set(1.75, 0.8, 0);
          rightHand.rotation.z = 0.17;

          // Prayer Sleeves / Cuffs at the wrists
          const cuffL = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.7, 4.0, 12), mainMat);
          cuffL.position.set(-2.7, -5.2, 0);
          cuffL.rotation.z = -0.22;
          const cuffR = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.7, 4.0, 12), mainMat);
          cuffR.position.set(2.7, -5.2, 0);
          cuffR.rotation.z = 0.22;

          // Golden wrist trim
          const trimL = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.0, 4.6), goldMat);
          trimL.position.set(-2.3, -3.3, 0);
          trimL.rotation.z = -0.2;
          const trimR = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.0, 4.6), goldMat);
          trimR.position.set(2.3, -3.3, 0);
          trimR.rotation.z = 0.2;

          group.add(leftHand, rightHand, cuffL, cuffR, trimL, trimR);
          break;
        }
        case 'chain': {
          // Sila 2: Rantai Emas Mata Bulat & Mata Kotak Saling Menyambung
          const roundLink = new THREE.Mesh(new THREE.TorusGeometry(5.2, 1.55, 12, 24), goldMat);
          roundLink.position.set(-4.2, 1.4, 0);

          const squareLink = new THREE.Mesh(new THREE.TorusGeometry(5.2, 1.55, 10, 4), goldMat);
          squareLink.position.set(4.2, -1.4, 0);
          squareLink.rotation.z = Math.PI / 4;
          squareLink.rotation.x = Math.PI / 3;

          const centerLink = new THREE.Mesh(new THREE.TorusGeometry(3.8, 1.2, 10, 20), mainMat);
          centerLink.rotation.y = Math.PI / 2;

          group.add(roundLink, squareLink, centerLink);
          break;
        }
        case 'heart': {
          // Hati Kasih Sayang & Kepedulian (3D Ruby Heart with Golden Caring Hands Base)
          const lobeL = new THREE.Mesh(new THREE.SphereGeometry(4.6, 16, 16), redMat);
          lobeL.position.set(-2.7, 2.6, 0);
          const lobeR = new THREE.Mesh(new THREE.SphereGeometry(4.6, 16, 16), redMat);
          lobeR.position.set(2.7, 2.6, 0);
          const coneBot = new THREE.Mesh(new THREE.ConeGeometry(6.8, 9.0, 16), redMat);
          coneBot.position.set(0, -2.5, 0);
          coneBot.rotation.x = Math.PI;

          // Golden care cradle under the heart
          const cradleL = new THREE.Mesh(new THREE.BoxGeometry(6.5, 1.8, 3.6), goldMat);
          cradleL.position.set(-3.6, -6.2, 0.8);
          cradleL.rotation.z = -0.35;
          const cradleR = new THREE.Mesh(new THREE.BoxGeometry(6.5, 1.8, 3.6), goldMat);
          cradleR.position.set(3.6, -6.2, 0.8);
          cradleR.rotation.z = 0.35;

          group.add(lobeL, lobeR, coneBot, cradleL, cradleR);
          break;
        }
        case 'tree': {
          // Sila 3: Pohon Beringin Rindang dengan Akar Gantung
          const trunk = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 3.4, 10.5, 10), woodMat);
          trunk.position.y = -4.2;

          // Hanging aerial roots (Akar Gantung Beringin)
          const rootL = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.35, 7.5, 6), woodMat);
          rootL.position.set(-4.2, -2.2, 1.5);
          const rootR = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.35, 7.5, 6), woodMat);
          rootR.position.set(4.2, -2.2, 1.5);

          const crownTop = new THREE.Mesh(new THREE.DodecahedronGeometry(7.2, 1), greenMat);
          crownTop.position.set(0, 4.0, 0);
          const crownL = new THREE.Mesh(new THREE.DodecahedronGeometry(5.2, 1), greenMat);
          crownL.position.set(-4.6, 1.6, 1.0);
          const crownR = new THREE.Mesh(new THREE.DodecahedronGeometry(5.2, 1), greenMat);
          crownR.position.set(4.6, 1.6, -0.8);

          group.add(trunk, rootL, rootR, crownTop, crownL, crownR);
          break;
        }
        case 'handshake': {
          // Jabat Tangan Persatuan & Gotong Royong
          const sleeveL = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.8, 6.5, 10), mainMat);
          sleeveL.position.set(-6.5, 2.2, 0);
          sleeveL.rotation.z = 1.15;

          const sleeveR = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.8, 6.5, 10), goldMat);
          sleeveR.position.set(6.5, 2.2, 0);
          sleeveR.rotation.z = -1.15;

          const handL = new THREE.Mesh(new THREE.BoxGeometry(5.5, 3.8, 3.6), skinMat);
          handL.position.set(-1.8, -0.5, 0.3);
          handL.rotation.z = -0.25;

          const handR = new THREE.Mesh(new THREE.BoxGeometry(5.5, 3.8, 3.6), skinMat);
          handR.position.set(1.8, -0.5, -0.3);
          handR.rotation.z = 0.25;

          // Clasped fingers ridge
          for (let i = 0; i < 4; i++) {
            const f = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.8, 4.2), skinMat);
            f.position.set(-1.6 + i * 1.1, -1.2, 0);
            group.add(f);
          }

          group.add(sleeveL, sleeveR, handL, handR);
          break;
        }
        case 'bull': {
          // Sila 4: Kepala Banteng dengan Tanduk Melengkung & Perisai Merah
          const shield = new THREE.Mesh(new THREE.BoxGeometry(13, 14, 1.8), redMat);
          shield.position.z = -2.2;

          const head = new THREE.Mesh(new THREE.BoxGeometry(8.5, 8.2, 6.8), darkShieldMat);
          const snout = new THREE.Mesh(new THREE.BoxGeometry(5.8, 4.0, 3.8), ivoryMat);
          snout.position.set(0, -2.3, 4.2);

          const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.9, 8, 8), goldMat);
          eyeL.position.set(-2.6, 1.4, 3.5);
          const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.9, 8, 8), goldMat);
          eyeR.position.set(2.6, 1.4, 3.5);

          const hornL = new THREE.Mesh(new THREE.ConeGeometry(1.9, 8.5, 10), ivoryMat);
          hornL.position.set(-6.4, 4.8, 0.5);
          hornL.rotation.z = 0.58;
          const hornR = new THREE.Mesh(new THREE.ConeGeometry(1.9, 8.5, 10), ivoryMat);
          hornR.position.set(6.4, 4.8, 0.5);
          hornR.rotation.z = -0.58;

          group.add(shield, head, snout, eyeL, eyeR, hornL, hornR);
          break;
        }
        case 'mic': {
          // Mimbar & Mikrofon Musyawarah
          const podiumBase = new THREE.Mesh(new THREE.BoxGeometry(9.5, 7.5, 5.5), woodMat);
          podiumBase.position.y = -4.2;
          const podiumTop = new THREE.Mesh(new THREE.BoxGeometry(11.2, 1.6, 6.6), goldMat);
          podiumTop.position.y = -0.2;

          const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 5.5, 8), ivoryMat);
          stem.position.y = 3.0;
          const micHead = new THREE.Mesh(new THREE.SphereGeometry(2.8, 14, 14), goldMat);
          micHead.position.y = 6.5;

          group.add(podiumBase, podiumTop, stem, micHead);
          break;
        }
        case 'rice': {
          // Sila 5: Setangkai Padi Emas & Kapas Putih Hijau
          const riceStalk = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.9, 15, 8), goldMat);
          riceStalk.position.x = -2.8;
          riceStalk.rotation.z = 0.22;

          for (let i = 0; i < 4; i++) {
            const grain = new THREE.Mesh(new THREE.OctahedronGeometry(2.1, 0), goldMat);
            grain.position.set(-4.8 + i * 0.4, -3.0 + i * 3.0, 1.0);
            group.add(grain);
          }

          const cottonStalk = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.9, 15, 8), greenMat);
          cottonStalk.position.x = 2.8;
          cottonStalk.rotation.z = -0.22;

          for (let i = 0; i < 3; i++) {
            const puff = new THREE.Mesh(new THREE.SphereGeometry(2.5, 12, 12), ivoryMat);
            puff.position.set(4.5 - i * 0.3, -2.0 + i * 3.8, 1.0);
            const calyx = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.2, 3.2), greenMat);
            calyx.position.set(4.5 - i * 0.3, -3.3 + i * 3.8, 1.0);
            group.add(puff, calyx);
          }

          const tieRibbon = new THREE.Mesh(new THREE.BoxGeometry(6.5, 1.8, 2.8), mainMat);
          tieRibbon.position.y = -6.2;
          group.add(riceStalk, cottonStalk, tieRibbon);
          break;
        }
        case 'scales': {
          // Timbangan Keadilan Presisi
          const base = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 6.2, 2.2, 16), goldMat);
          base.position.y = -7.2;
          const pillar = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.6, 14.5, 12), goldMat);
          const beam = new THREE.Mesh(new THREE.BoxGeometry(16.5, 1.4, 1.4), goldMat);
          beam.position.y = 5.5;
          const crown = new THREE.Mesh(new THREE.OctahedronGeometry(2.2, 0), mainMat);
          crown.position.y = 7.4;

          const cordL = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 5.5, 6), ivoryMat);
          cordL.position.set(-7.0, 2.6, 0);
          const cordR = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 5.5, 6), ivoryMat);
          cordR.position.set(7.0, 2.6, 0);

          const panL = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 2.4, 1.6, 14), mainMat);
          panL.position.set(-7.0, -0.4, 0);
          const panR = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 2.4, 1.6, 14), mainMat);
          panR.position.set(7.0, -0.4, 0);

          group.add(base, pillar, beam, crown, cordL, cordR, panL, panR);
          break;
        }
        case 'scroll': {
          // Naskah Piagam / Gulungan Pidato Pancasila
          const parchment = new THREE.Mesh(new THREE.BoxGeometry(10.5, 13.5, 1.8), ivoryMat);
          const rollerTop = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 13.5, 12), goldMat);
          rollerTop.rotation.z = Math.PI / 2;
          rollerTop.position.y = 6.8;
          const rollerBot = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 13.5, 12), goldMat);
          rollerBot.rotation.z = Math.PI / 2;
          rollerBot.position.y = -6.8;

          const sealRibbon = new THREE.Mesh(new THREE.BoxGeometry(11.0, 2.2, 2.3), redMat);
          const waxSeal = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.3, 2.6, 12), goldMat);
          waxSeal.rotation.x = Math.PI / 2;

          group.add(parchment, rollerTop, rollerBot, sealRibbon, waxSeal);
          break;
        }
        case 'book': {
          // Buku Pelajaran Terbuka (Open Textbook)
          const coverL = new THREE.Mesh(new THREE.BoxGeometry(6.8, 12.8, 1.2), mainMat);
          coverL.position.set(-3.4, 0, -0.6);
          coverL.rotation.y = 0.25;
          const coverR = new THREE.Mesh(new THREE.BoxGeometry(6.8, 12.8, 1.2), mainMat);
          coverR.position.set(3.4, 0, -0.6);
          coverR.rotation.y = -0.25;

          const pageL = new THREE.Mesh(new THREE.BoxGeometry(6.2, 11.8, 1.6), ivoryMat);
          pageL.position.set(-3.1, 0, 0.3);
          pageL.rotation.y = 0.25;
          const pageR = new THREE.Mesh(new THREE.BoxGeometry(6.2, 11.8, 1.6), ivoryMat);
          pageR.position.set(3.1, 0, 0.3);
          pageR.rotation.y = -0.25;

          const bookmark = new THREE.Mesh(new THREE.BoxGeometry(1.2, 14.2, 2.0), goldMat);
          group.add(coverL, coverR, pageL, pageR, bookmark);
          break;
        }
        case 'rulebook': {
          // Buku Tata Tertib Resmi dengan Perisai Emas
          const cover = new THREE.Mesh(new THREE.BoxGeometry(11.5, 14.5, 3.0), mainMat);
          const pages = new THREE.Mesh(new THREE.BoxGeometry(10.4, 13.4, 3.3), ivoryMat);
          pages.position.x = 0.6;
          const spine = new THREE.Mesh(new THREE.BoxGeometry(2.2, 14.7, 3.5), goldMat);
          spine.position.x = -4.8;
          const badge = new THREE.Mesh(new THREE.OctahedronGeometry(3.2, 0), goldMat);
          badge.position.set(0.6, 0.5, 2.0);
          group.add(cover, pages, spine, badge);
          break;
        }
        case 'flag': {
          // Bendera Merah Putih Berkibar di Tiang Emas
          const base = new THREE.Mesh(new THREE.CylinderGeometry(3.5, 4.2, 2.0, 12), goldMat);
          base.position.set(-4.8, -7.8, 0);
          const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 17, 10), goldMat);
          pole.position.set(-4.8, 0.5, 0);
          const finial = new THREE.Mesh(new THREE.SphereGeometry(1.6, 10, 10), goldMat);
          finial.position.set(-4.8, 9.2, 0);

          const redTop = new THREE.Mesh(new THREE.BoxGeometry(11, 4.2, 1.5), redMat);
          redTop.position.set(1.2, 5.2, 0);
          const whiteBot = new THREE.Mesh(new THREE.BoxGeometry(11, 4.2, 1.5), ivoryMat);
          whiteBot.position.set(1.2, 1.0, 0);
          group.add(base, pole, finial, redTop, whiteBot);
          break;
        }
        case 'batik': {
          // Baju Seragam Batik Nusantara (Collared Batik Shirt with Golden Klampar Motifs)
          const torso = new THREE.Mesh(new THREE.BoxGeometry(9.6, 11.8, 3.2), mainMat);
          torso.position.y = -0.8;

          const sleeveL = new THREE.Mesh(new THREE.BoxGeometry(4.2, 5.2, 2.8), mainMat);
          sleeveL.position.set(-6.2, 2.2, 0);
          sleeveL.rotation.z = 0.35;
          const sleeveR = new THREE.Mesh(new THREE.BoxGeometry(4.2, 5.2, 2.8), mainMat);
          sleeveR.position.set(6.2, 2.2, 0);
          sleeveR.rotation.z = -0.35;

          const collar = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.2, 2.0, 12), goldMat);
          collar.position.set(0, 5.5, 0);

          // Golden Batik Diamond Motifs across chest
          const m1 = new THREE.Mesh(new THREE.OctahedronGeometry(2.2, 0), goldMat);
          m1.position.set(-2.2, 1.2, 1.8);
          const m2 = new THREE.Mesh(new THREE.OctahedronGeometry(2.2, 0), goldMat);
          m2.position.set(2.2, 1.2, 1.8);
          const m3 = new THREE.Mesh(new THREE.OctahedronGeometry(2.2, 0), ivoryMat);
          m3.position.set(0, -2.4, 1.8);

          group.add(torso, sleeveL, sleeveR, collar, m1, m2, m3);
          break;
        }
        case 'gift': {
          // Kotak Bantuan / Peduli Sesama
          const box = new THREE.Mesh(new THREE.BoxGeometry(10.8, 9.2, 10.2), mainMat);
          box.position.y = -1.2;
          const lid = new THREE.Mesh(new THREE.BoxGeometry(11.6, 2.4, 11.0), goldMat);
          lid.position.y = 4.2;
          const ribV = new THREE.Mesh(new THREE.BoxGeometry(2.2, 9.6, 10.6), goldMat);
          ribV.position.y = -1.2;
          const heartTop = new THREE.Mesh(new THREE.OctahedronGeometry(3.0, 0), redMat);
          heartTop.position.y = 6.8;
          group.add(box, lid, ribV, heartTop);
          break;
        }
        case 'coin': {
          // Koin Emas & Tabungan Hemat
          const rim = new THREE.Mesh(new THREE.CylinderGeometry(8.2, 8.2, 2.6, 24), goldMat);
          rim.rotation.x = Math.PI / 2;
          const inner = new THREE.Mesh(new THREE.CylinderGeometry(6.2, 6.2, 2.9, 24), mainMat);
          inner.rotation.x = Math.PI / 2;
          const star = new THREE.Mesh(new THREE.OctahedronGeometry(3.6, 0), goldMat);
          star.position.z = 1.6;
          group.add(rim, inner, star);
          break;
        }
        case 'home': {
          // Rumah Keluarga Hangat
          const walls = new THREE.Mesh(new THREE.BoxGeometry(11.5, 8.2, 9.2), ivoryMat);
          walls.position.y = -2.4;
          const roof = new THREE.Mesh(new THREE.ConeGeometry(9.6, 6.8, 4), mainMat);
          roof.position.y = 4.9;
          roof.rotation.y = Math.PI / 4;
          const door = new THREE.Mesh(new THREE.BoxGeometry(3.0, 4.8, 1.0), woodMat);
          door.position.set(0, -4.1, 4.5);
          const winL = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.2, 1.0), goldMat);
          winL.position.set(-3.4, -1.5, 4.5);
          const winR = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.2, 1.0), goldMat);
          winR.position.set(3.4, -1.5, 4.5);
          group.add(walls, roof, door, winL, winR);
          break;
        }
        case 'school': {
          // Gedung Sekolah SD dengan Tiang Bendera Merah Putih
          const mainBldg = new THREE.Mesh(new THREE.BoxGeometry(13.5, 7.8, 8.5), ivoryMat);
          mainBldg.position.y = -2.6;
          const schoolRoof = new THREE.Mesh(new THREE.ConeGeometry(10.8, 5.8, 4), redMat);
          schoolRoof.position.y = 4.2;
          schoolRoof.rotation.y = Math.PI / 4;
          const door = new THREE.Mesh(new THREE.BoxGeometry(3.2, 4.4, 1.2), mainMat);
          door.position.set(0, -4.3, 4.2);

          // Mini flagpole in front of school
          const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 11, 6), goldMat);
          pole.position.set(5.2, 0.5, 5.2);
          const flagRed = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.4, 0.6), redMat);
          flagRed.position.set(7.0, 5.0, 5.2);
          const flagWhite = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.4, 0.6), ivoryMat);
          flagWhite.position.set(7.0, 3.6, 5.2);

          group.add(mainBldg, schoolRoof, door, pole, flagRed, flagWhite);
          break;
        }
        case 'clock': {
          // Jam Beker Disiplin Waktu
          const body = new THREE.Mesh(new THREE.CylinderGeometry(7.8, 7.8, 2.4, 24), mainMat);
          body.rotation.x = Math.PI / 2;
          const face = new THREE.Mesh(new THREE.CylinderGeometry(6.5, 6.5, 2.7, 24), ivoryMat);
          face.rotation.x = Math.PI / 2;
          const handH = new THREE.Mesh(new THREE.BoxGeometry(1.2, 4.4, 3.2), darkShieldMat);
          handH.position.set(0, 1.8, 0);
          const handM = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.2, 3.2), redMat);
          handM.position.set(1.6, 0, 0);
          const bellL = new THREE.Mesh(new THREE.SphereGeometry(2.2, 12, 12), goldMat);
          bellL.position.set(-5.2, 7.0, 0);
          const bellR = new THREE.Mesh(new THREE.SphereGeometry(2.2, 12, 12), goldMat);
          bellR.position.set(5.2, 7.0, 0);
          group.add(body, face, handH, handM, bellL, bellR);
          break;
        }
        case 'bow': {
          // Anak Santun Membungkuk Hormat ("Andhap Asor" dengan Peci & Tangan Sopan)
          const head = new THREE.Mesh(new THREE.SphereGeometry(3.4, 14, 14), skinMat);
          head.position.set(0, 4.8, 1.8);
          const peci = new THREE.Mesh(new THREE.CylinderGeometry(3.3, 3.5, 2.5, 14), darkShieldMat);
          peci.position.set(0, 6.8, 2.0);
          peci.rotation.x = 0.32;
          const peciPin = new THREE.Mesh(new THREE.OctahedronGeometry(1.1, 0), goldMat);
          peciPin.position.set(0, 6.8, 5.3);

          const torso = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 4.4, 9.2, 12), mainMat);
          torso.position.set(0, -1.8, 0);
          torso.rotation.x = 0.32;

          const claspedHands = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.6, 2.6), skinMat);
          claspedHands.position.set(0, -1.2, 4.0);

          group.add(head, peci, peciPin, torso, claspedHands);
          break;
        }
        case 'broom': {
          // Sapu Kebersihan Piket
          const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 12.0, 10), woodMat);
          stick.position.y = 3.5;
          stick.rotation.z = -0.22;
          const collar = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.8, 2.0, 12), goldMat);
          collar.position.set(0.7, -0.6, 0);
          collar.rotation.z = -0.22;
          const bristles = new THREE.Mesh(new THREE.ConeGeometry(5.2, 7.0, 14), mainMat);
          bristles.position.set(1.4, -4.4, 0);
          bristles.rotation.z = -0.22;
          group.add(stick, collar, bristles);
          break;
        }
        case 'stop': {
          // Rambu Larangan / Kepatuhan Aturan
          const rim = new THREE.Mesh(new THREE.CylinderGeometry(8.5, 8.5, 1.8, 8), ivoryMat);
          rim.rotation.x = Math.PI / 2;
          rim.rotation.y = Math.PI / 8;
          const oct = new THREE.Mesh(new THREE.CylinderGeometry(7.6, 7.6, 2.3, 8), redMat);
          oct.rotation.x = Math.PI / 2;
          oct.rotation.y = Math.PI / 8;
          const bar = new THREE.Mesh(new THREE.BoxGeometry(9.2, 2.6, 2.8), ivoryMat);
          group.add(rim, oct, bar);
          break;
        }
      }

      return group;
    };

    let nodeMeshes: {
      id: string;
      mesh: THREE.Group;
      phase: number;
      currentScale: number;
    }[] = [];

    let walkerMeshes: THREE.Group[] = [];

    const rebuildStage = () => {
      while (stageGroup.children.length > 0) {
        stageGroup.remove(stageGroup.children[0]);
      }
      while (walkerGroup.children.length > 0) {
        walkerGroup.remove(walkerGroup.children[0]);
      }
      nodeMeshes = [];
      walkerMeshes = [];

      const minDim = Math.min(width, height);
      const countFactor = nodesLiveRef.current.length > 8 ? 0.92 : 1.0;
      const baseScale = THREE.MathUtils.clamp((minDim / 640) * 0.96 * countFactor, 0.86, 1.16);

      nodesLiveRef.current.forEach((node, idx) => {
        const worldPos = screenToWorld(node.x, node.y, 12);
        const colorHex = new THREE.Color(node.color).getHex();
        const meshGroup = createSymbolicMesh(node.meshType, colorHex);
        meshGroup.position.copy(worldPos);
        meshGroup.scale.setScalar(baseScale);
        stageGroup.add(meshGroup);

        nodeMeshes.push({
          id: node.id,
          mesh: meshGroup,
          phase: idx * 0.85,
          currentScale: baseScale,
        });
      });

      walkersLiveRef.current.forEach((w) => {
        const wMesh = createWalkerObstacleMesh();
        const worldPos = screenToWorld(w.x, w.y, 14);
        wMesh.position.copy(worldPos);
        wMesh.scale.setScalar(baseScale * 0.88);
        walkerGroup.add(wMesh);
        walkerMeshes.push(wMesh);
      });
    };

    const handleResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      stateRef.current.needsRebuildStage = true;
    };

    window.addEventListener('resize', handleResize);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const clock = new THREE.Clock();
    let frameId = 0;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      const rawDt = clock.getDelta();
      const dt = Math.min(rawDt, 0.05);
      const t = clock.getElapsedTime();
      const currentMode = stateRef.current.mode;

      loginLogoGroup.visible = currentMode === 'login';
      stageGroup.visible = currentMode === 'gameplay';
      walkerGroup.visible = currentMode === 'gameplay';

      if (currentMode === 'gameplay' && stateRef.current.needsRebuildStage) {
        stateRef.current.needsRebuildStage = false;
        rebuildStage();
      }

      if (currentMode === 'login') {
        const anchor = document.getElementById('loginLogoAnchor');
        if (anchor) {
          const rect = anchor.getBoundingClientRect();
          if (rect.width > 0 && rect.height > 0) {
            const pos = screenToWorld(rect.left + rect.width / 2, rect.top + rect.height / 2, 20);
            loginDoorObj.root.position.copy(pos);
          }
        }
        loginDoorObj.root.rotation.y = Math.sin(t * 1.15) * 0.32;
        loginDoorObj.starOrb.rotation.y = t * 2.1;
        loginDoorObj.starOrb.rotation.x = t * 1.25;
        loginDoorObj.leftPivot.rotation.y = -0.68 + Math.sin(t * 1.9) * 0.14;
        loginDoorObj.rightPivot.rotation.y = 0.68 - Math.sin(t * 1.9) * 0.14;
      }

      if (currentMode === 'gameplay') {
        const minDim = Math.min(width, height);
        const countFactor = nodesLiveRef.current.length > 8 ? 0.92 : 1.0;
        const baseScale = THREE.MathUtils.clamp((minDim / 640) * 0.96 * countFactor, 0.86, 1.16);
        const liveNodes = nodesLiveRef.current;

        for (let i = 0; i < nodeMeshes.length; i++) {
          const nm = nodeMeshes[i];
          const liveNode = liveNodes[i];
          if (liveNode) {
            const worldPos = screenToWorld(liveNode.x, liveNode.y, 12);
            nm.mesh.position.set(
              worldPos.x,
              worldPos.y + Math.sin(t * 2.4 + nm.phase) * 1.6,
              worldPos.z
            );
            const targetScale = liveNode.selected
              ? baseScale * 1.22
              : liveNode.connected
              ? baseScale * 1.08
              : baseScale;
            nm.currentScale = THREE.MathUtils.damp(nm.currentScale, targetScale, 10, dt);
            nm.mesh.scale.setScalar(nm.currentScale);
          }
          nm.mesh.rotation.y = t * 1.3 + nm.phase;
        }

        // Update 3D Moving Center Walkers
        const liveWalkers = walkersLiveRef.current;
        if (walkerMeshes.length !== liveWalkers.length) {
          rebuildStage();
        } else {
          for (let i = 0; i < walkerMeshes.length; i++) {
            const wMesh = walkerMeshes[i];
            const lw = liveWalkers[i];
            if (lw) {
              const wPos = screenToWorld(lw.x, lw.y, 14);
              wMesh.position.copy(wPos);
              wMesh.rotation.z = lw.angle;
              wMesh.rotation.y = Math.sin(t * 3 + i) * 0.35;
              wMesh.scale.setScalar(baseScale * 0.85);
            }
          }
        }

        renderer.render(scene, camera);
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      renderer.dispose();
    };
  }, [nodesLiveRef, walkersLiveRef]);

  return (
    <div
      ref={mountRef}
      className={`fixed inset-0 w-screen h-screen pointer-events-none ${
        mode === 'gameplay' ? 'block' : 'hidden'
      }`}
      style={{ zIndex: 5 }}
      aria-hidden="true"
    />
  );
};
