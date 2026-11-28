import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { useTheme } from '../../hooks/useTheme.ts';

export interface BeamSplitter3DHandle {
  fire: (onComplete: (isA: boolean) => void) => void;
  clearMarks: () => void;
  resetCamera: () => void;
}

const DEFAULT_CAM_POS = new THREE.Vector3(0.4, 4.6, 5.4);
const DEFAULT_TARGET = new THREE.Vector3(0.2, 0.55, -0.35);

const POS_SOURCE = new THREE.Vector3(-3.2, 0.75, 0.8);
const POS_SPLIT = new THREE.Vector3(0, 0.75, 0.8);
const POS_DET_A = new THREE.Vector3(0, 0.75, -2.2);
const POS_DET_B = new THREE.Vector3(3.1, 0.75, 0.8);

const BeamSplitter3D = forwardRef<BeamSplitter3DHandle>(function BeamSplitter3D(_props, ref) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { isDark } = useTheme();
  const isDarkRef = useRef(isDark);
  isDarkRef.current = isDark;

  const sceneRef = useRef<{
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    controls: OrbitControls;
    marksGroup: THREE.Group;
    photon: THREE.Group;
    ghost: THREE.Group;
    ringA: THREE.Mesh;
    ringB: THREE.Mesh;
    detAMat: THREE.MeshStandardMaterial;
    detBMat: THREE.MeshStandardMaterial;
    tableMat: THREE.MeshStandardMaterial;
    gridHelper: THREE.GridHelper;
    animState: {
      active: boolean;
      phase: 'toSplit' | 'afterSplit';
      t0: number;
      isA: boolean;
      onComplete?: (isA: boolean) => void;
    };
    flashState: { a: number; b: number };
  } | null>(null);

  useImperativeHandle(ref, () => ({
    fire(onComplete: (isA: boolean) => void) {
      const s = sceneRef.current;
      if (!s || s.animState.active) return;
      s.animState = {
        active: true,
        phase: 'toSplit',
        t0: performance.now(),
        isA: Math.random() < 0.5,
        onComplete,
      };
      s.photon.visible = true;
      s.photon.position.copy(POS_SOURCE);
      s.ghost.visible = false;
    },
    clearMarks() {
      const s = sceneRef.current;
      if (!s) return;
      while (s.marksGroup.children.length > 0) {
        const child = s.marksGroup.children.pop()!;
        if ((child as THREE.Mesh).geometry) (child as THREE.Mesh).geometry.dispose();
      }
    },
    resetCamera() {
      const s = sceneRef.current;
      if (!s) return;
      s.camera.position.copy(DEFAULT_CAM_POS);
      s.controls.target.copy(DEFAULT_TARGET);
      s.controls.update();
    },
  }));

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const width = container.clientWidth || 680;
    const height = 370;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(isDarkRef.current ? 0x0b1120 : 0xf1f5f9);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 50);
    camera.position.copy(DEFAULT_CAM_POS);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(DEFAULT_TARGET);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.minDistance = 3.2;
    controls.maxDistance = 12;
    controls.maxPolarAngle = Math.PI / 2 - 0.06;
    controls.update();

    // Lighting
    const ambient = new THREE.AmbientLight(0xffffff, 0.65);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.35);
    keyLight.position.set(5, 9, 6);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x93c5fd, 0.55);
    fillLight.position.set(-5, 4, -4);
    scene.add(fillLight);

    // Optical bench base
    const tableMat = new THREE.MeshStandardMaterial({
      color: isDarkRef.current ? 0x151e32 : 0xe2e8f0,
      roughness: 0.72,
      metalness: 0.18,
    });
    const table = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.28, 5.4), tableMat);
    table.position.set(0.1, -0.14, -0.5);
    table.receiveShadow = true;
    scene.add(table);

    const gridHelper = new THREE.GridHelper(
      8.2,
      18,
      isDarkRef.current ? 0x334155 : 0xcbd5e1,
      isDarkRef.current ? 0x1e293b : 0xdbe4ef
    );
    gridHelper.position.set(0.1, 0.005, -0.5);
    scene.add(gridHelper);

    const metalDark = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.75, roughness: 0.28 });
    const metalLight = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.65, roughness: 0.25 });

    // Helper: optical post
    const addPost = (x: number, z: number, h = 0.55) => {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.08, 24), metalDark);
      base.position.set(x, 0.04, z);
      base.castShadow = true;
      scene.add(base);
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, h, 16), metalLight);
      post.position.set(x, h / 2 + 0.04, z);
      post.castShadow = true;
      scene.add(post);
    };

    // 1. Photon Source (Laser housing)
    addPost(POS_SOURCE.x, POS_SOURCE.z, 0.52);
    const sourceBody = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.52, 0.56), metalDark);
    sourceBody.position.set(POS_SOURCE.x - 0.15, POS_SOURCE.y, POS_SOURCE.z);
    sourceBody.castShadow = true;
    scene.add(sourceBody);

    const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.24, 20), metalLight);
    nozzle.rotation.z = Math.PI / 2;
    nozzle.position.set(POS_SOURCE.x + 0.5, POS_SOURCE.y, POS_SOURCE.z);
    scene.add(nozzle);

    const emitLens = new THREE.Mesh(
      new THREE.CircleGeometry(0.085, 20),
      new THREE.MeshBasicMaterial({ color: 0xf59e0b })
    );
    emitLens.rotation.y = Math.PI / 2;
    emitLens.position.set(POS_SOURCE.x + 0.625, POS_SOURCE.y, POS_SOURCE.z);
    scene.add(emitLens);

    // 2. 50/50 Glass Beam Splitter at 45°
    addPost(POS_SPLIT.x, POS_SPLIT.z, 0.35);
    const bsGroup = new THREE.Group();
    bsGroup.position.copy(POS_SPLIT);
    bsGroup.rotation.y = Math.PI / 4;

    const glassPlate = new THREE.Mesh(
      new THREE.BoxGeometry(1.05, 0.92, 0.09),
      new THREE.MeshPhysicalMaterial({
        color: 0xbae6fd,
        transparent: true,
        opacity: 0.42,
        roughness: 0.06,
        metalness: 0.12,
        transmission: 0.55,
        ior: 1.5,
      })
    );
    glassPlate.castShadow = true;
    bsGroup.add(glassPlate);

    // Brushed frame top & bottom rails
    const railGeo = new THREE.BoxGeometry(1.12, 0.07, 0.13);
    const topRail = new THREE.Mesh(railGeo, metalLight);
    topRail.position.y = 0.48;
    const botRail = new THREE.Mesh(railGeo, metalLight);
    botRail.position.y = -0.48;
    bsGroup.add(topRail, botRail);
    scene.add(bsGroup);

    // 3. Detector A (Reflected - Blue) & Detector B (Transmitted - Rose)
    const buildDetector = (pos: THREE.Vector3, rotY: number, accentHex: number) => {
      addPost(pos.x, pos.z, 0.42);
      const grp = new THREE.Group();
      grp.position.copy(pos);
      grp.rotation.y = rotY;

      const housing = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.72, 0.56), metalDark);
      housing.castShadow = true;
      grp.add(housing);

      const faceMat = new THREE.MeshStandardMaterial({
        color: accentHex,
        emissive: accentHex,
        emissiveIntensity: 0.25,
        roughness: 0.25,
        metalness: 0.3,
      });
      const face = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.52, 0.04), faceMat);
      face.position.z = 0.28;
      grp.add(face);

      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.28, 0.34, 32),
        new THREE.MeshBasicMaterial({ color: accentHex, transparent: true, opacity: 0, side: THREE.DoubleSide })
      );
      ring.position.z = 0.31;
      grp.add(ring);

      scene.add(grp);
      return { faceMat, ring };
    };

    const detA = buildDetector(POS_DET_A, 0, 0x3b82f6);
    const detB = buildDetector(POS_DET_B, -Math.PI / 2, 0xec4899);

    // Subtle optical guide beams
    const addBeamLine = (a: THREE.Vector3, b: THREE.Vector3, hex: number, dashed = false) => {
      const geo = new THREE.BufferGeometry().setFromPoints([a, b]);
      const mat = dashed
        ? new THREE.LineDashedMaterial({ color: hex, dashSize: 0.16, gapSize: 0.12, transparent: true, opacity: 0.55 })
        : new THREE.LineBasicMaterial({ color: hex, transparent: true, opacity: 0.65 });
      const line = new THREE.Line(geo, mat);
      if (dashed) line.computeLineDistances();
      scene.add(line);
    };
    addBeamLine(POS_SOURCE.clone().setX(POS_SOURCE.x + 0.62), POS_SPLIT, 0xf59e0b, false);
    addBeamLine(POS_SPLIT, POS_DET_A.clone().setZ(POS_DET_A.z + 0.3), 0x3b82f6, true);
    addBeamLine(POS_SPLIT, POS_DET_B.clone().setX(POS_DET_B.x - 0.3), 0xec4899, true);

    // Photon & ghost superposition wavepacket
    const makePhoton = (opacity: number, scale = 1) => {
      const g = new THREE.Group();
      const core = new THREE.Mesh(
        new THREE.SphereGeometry(0.11 * scale, 20, 20),
        new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity })
      );
      const halo = new THREE.Mesh(
        new THREE.SphereGeometry(0.22 * scale, 20, 20),
        new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: opacity * 0.42 })
      );
      g.add(core, halo);
      g.visible = false;
      scene.add(g);
      return g;
    };
    const photon = makePhoton(1, 1);
    const ghost = makePhoton(0.55, 0.85);

    const marksGroup = new THREE.Group();
    scene.add(marksGroup);

    const animState = {
      active: false,
      phase: 'toSplit' as 'toSplit' | 'afterSplit',
      t0: 0,
      isA: true,
      onComplete: undefined as ((isA: boolean) => void) | undefined,
    };
    const flashState = { a: 0, b: 0 };

    sceneRef.current = {
      scene,
      camera,
      controls,
      marksGroup,
      photon,
      ghost,
      ringA: detA.ring,
      ringB: detB.ring,
      detAMat: detA.faceMat,
      detBMat: detB.faceMat,
      tableMat,
      gridHelper,
      animState,
      flashState,
    };

    const add3DMark = (isA: boolean) => {
      const jx = (Math.random() - 0.5) * 0.36;
      const jy = (Math.random() - 0.5) * 0.32;
      const dot = new THREE.Mesh(
        new THREE.SphereGeometry(0.024, 10, 10),
        new THREE.MeshBasicMaterial({ color: isA ? 0x93c5fd : 0xf9a8d4 })
      );
      if (isA) {
        dot.position.set(POS_DET_A.x + jx, POS_DET_A.y + jy, POS_DET_A.z + 0.31);
      } else {
        dot.position.set(POS_DET_B.x - 0.31, POS_DET_B.y + jy, POS_DET_B.z + jx);
      }
      marksGroup.add(dot);
      if (marksGroup.children.length > 140) {
        const old = marksGroup.children.shift()!;
        if ((old as THREE.Mesh).geometry) (old as THREE.Mesh).geometry.dispose();
      }
    };

    let rafId = 0;
    const renderLoop = (now: number) => {
      rafId = requestAnimationFrame(renderLoop);
      controls.update();

      const st = sceneRef.current?.animState;
      if (st && st.active) {
        const dur = 440;
        const p = Math.min(1, (now - st.t0) / dur);
        if (st.phase === 'toSplit') {
          photon.position.lerpVectors(POS_SOURCE.clone().setX(POS_SOURCE.x + 0.6), POS_SPLIT, p);
          if (p >= 1) {
            st.phase = 'afterSplit';
            st.t0 = now;
            ghost.visible = true;
            ghost.position.copy(POS_SPLIT);
          }
        } else {
          const winTarget = st.isA
            ? POS_DET_A.clone().setZ(POS_DET_A.z + 0.32)
            : POS_DET_B.clone().setX(POS_DET_B.x - 0.32);
          const loseTarget = st.isA
            ? POS_DET_B.clone().setX(POS_DET_B.x - 0.32)
            : POS_DET_A.clone().setZ(POS_DET_A.z + 0.32);

          photon.position.lerpVectors(POS_SPLIT, winTarget, p);
          ghost.position.lerpVectors(POS_SPLIT, loseTarget, p);
          const fade = Math.max(0, 1 - p);
          ghost.scale.setScalar(0.6 + fade * 0.4);

          if (p >= 1) {
            st.active = false;
            photon.visible = false;
            ghost.visible = false;
            if (st.isA) flashState.a = 1;
            else flashState.b = 1;
            add3DMark(st.isA);
            st.onComplete?.(st.isA);
          }
        }
      }

      // Detector click pulse decay
      if (flashState.a > 0.01) {
        flashState.a *= 0.9;
        detA.faceMat.emissiveIntensity = 0.25 + flashState.a * 1.4;
        (detA.ring.material as THREE.MeshBasicMaterial).opacity = flashState.a;
        detA.ring.scale.setScalar(1 + (1 - flashState.a) * 0.7);
      } else {
        detA.faceMat.emissiveIntensity = 0.25;
        (detA.ring.material as THREE.MeshBasicMaterial).opacity = 0;
      }

      if (flashState.b > 0.01) {
        flashState.b *= 0.9;
        detB.faceMat.emissiveIntensity = 0.25 + flashState.b * 1.4;
        (detB.ring.material as THREE.MeshBasicMaterial).opacity = flashState.b;
        detB.ring.scale.setScalar(1 + (1 - flashState.b) * 0.7);
      } else {
        detB.faceMat.emissiveIntensity = 0.25;
        (detB.ring.material as THREE.MeshBasicMaterial).opacity = 0;
      }

      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(renderLoop);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 680;
      camera.aspect = w / height;
      camera.updateProjectionMatrix();
      renderer.setSize(w, height);
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      sceneRef.current = null;
    };
  }, []);

  // Theme sync
  useEffect(() => {
    const s = sceneRef.current;
    if (!s) return;
    s.scene.background = new THREE.Color(isDark ? 0x0b1120 : 0xf1f5f9);
    s.tableMat.color.setHex(isDark ? 0x151e32 : 0xe2e8f0);
  }, [isDark]);

  return (
    <div style={{ position: 'relative', width: '100%', borderRadius: 10, overflow: 'hidden' }}>
      <div ref={containerRef} style={{ width: '100%', height: 370, cursor: 'grab' }} />
      <div
        style={{
          position: 'absolute',
          top: 10,
          left: 12,
          right: 12,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          pointerEvents: 'none',
          fontSize: '0.73rem',
        }}
      >
        <span
          style={{
            padding: '4px 9px',
            borderRadius: 999,
            background: isDark ? 'rgba(15,23,42,0.78)' : 'rgba(255,255,255,0.86)',
            color: 'var(--text2)',
            border: '1px solid var(--border)',
            backdropFilter: 'blur(6px)',
          }}
        >
          3D Optics Bench · Drag to orbit · Scroll to zoom
        </span>
        <button
          type="button"
          className="btn-secondary"
          style={{ pointerEvents: 'auto', padding: '3px 9px', fontSize: '0.72rem' }}
          onClick={() => {
            const s = sceneRef.current;
            if (!s) return;
            s.camera.position.copy(DEFAULT_CAM_POS);
            s.controls.target.copy(DEFAULT_TARGET);
            s.controls.update();
          }}
        >
          Reset view
        </button>
      </div>
      <div
        style={{
          position: 'absolute',
          bottom: 10,
          left: 12,
          display: 'flex',
          gap: 10,
          pointerEvents: 'none',
          fontSize: '0.72rem',
        }}
      >
        <span style={{ padding: '2px 8px', borderRadius: 6, background: 'rgba(245,158,11,0.16)', color: '#d97706', fontWeight: 600 }}>
          ● Source
        </span>
        <span style={{ padding: '2px 8px', borderRadius: 6, background: 'rgba(59,130,246,0.16)', color: '#2563eb', fontWeight: 600 }}>
          ■ Detector A (Reflected)
        </span>
        <span style={{ padding: '2px 8px', borderRadius: 6, background: 'rgba(236,72,153,0.16)', color: '#db2777', fontWeight: 600 }}>
          ■ Detector B (Transmitted)
        </span>
      </div>
    </div>
  );
});

export default BeamSplitter3D;
