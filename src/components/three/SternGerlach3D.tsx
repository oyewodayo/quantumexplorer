import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { useTheme } from '../../hooks/useTheme.ts';

export interface SternGerlach3DHandle {
  fire: (isUp: boolean, onComplete: () => void) => void;
  clearMarks: () => void;
  resetCamera: () => void;
}

interface SternGerlach3DProps {
  theta: number;
  magnetCount: 1 | 2;
  axis2: 'z' | 'x';
}

const DEFAULT_CAM_POS = new THREE.Vector3(0.4, 2.9, 7.6);
const DEFAULT_TARGET = new THREE.Vector3(0.2, 0.95, 0);

const POS_OVEN = new THREE.Vector3(-4.1, 1.05, 0);
const POS_MAG_EXIT = new THREE.Vector3(1.15, 1.05, 0);
const POS_SCREEN_X = 3.7;

const SternGerlach3D = forwardRef<SternGerlach3DHandle, SternGerlach3DProps>(function SternGerlach3D(
  { theta, magnetCount, axis2 },
  ref
) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { isDark } = useTheme();
  const isDarkRef = useRef(isDark);
  isDarkRef.current = isDark;

  const targetAxisRot = magnetCount === 2 && axis2 === 'x' ? Math.PI / 2 : 0;
  const targetAxisRotRef = useRef(targetAxisRot);
  targetAxisRotRef.current = targetAxisRot;

  const thetaRef = useRef(theta);
  thetaRef.current = theta;

  const sceneRef = useRef<{
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    controls: OrbitControls;
    magnetGroup: THREE.Group;
    marksGroup: THREE.Group;
    atom: THREE.Group;
    spinArrow: THREE.ArrowHelper;
    ghost: THREE.Group;
    tableMat: THREE.MeshStandardMaterial;
    upFlashMat: THREE.MeshBasicMaterial;
    downFlashMat: THREE.MeshBasicMaterial;
    animState: {
      active: boolean;
      phase: 'toMagnet' | 'deflect';
      t0: number;
      isUp: boolean;
      isXAxis: boolean;
      onComplete?: () => void;
    };
    flashState: { up: number; down: number };
  } | null>(null);

  useImperativeHandle(ref, () => ({
    fire(isUp: boolean, onComplete: () => void) {
      const s = sceneRef.current;
      if (!s || s.animState.active) return;
      const isX = targetAxisRotRef.current > 0.5;
      s.animState = {
        active: true,
        phase: 'toMagnet',
        t0: performance.now(),
        isUp,
        isXAxis: isX,
        onComplete,
      };
      // Set initial spin arrow orientation from theta
      const th = magnetCount === 2 ? 0 : thetaRef.current;
      const dir = new THREE.Vector3(0, Math.cos(th), Math.sin(th)).normalize();
      s.spinArrow.setDirection(dir);
      s.atom.visible = true;
      s.atom.position.copy(POS_OVEN);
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

    const width = container.clientWidth || 760;
    const height = 370;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(isDarkRef.current ? 0x0b1120 : 0xf1f5f9);

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 60);
    camera.position.copy(DEFAULT_CAM_POS);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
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
    controls.minDistance = 4.2;
    controls.maxDistance = 14;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.update();

    // Lighting
    scene.add(new THREE.AmbientLight(0xffffff, 0.65));
    const key = new THREE.DirectionalLight(0xffffff, 1.35);
    key.position.set(5, 9, 7);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    scene.add(key);

    const rim = new THREE.DirectionalLight(0x93c5fd, 0.55);
    rim.position.set(-6, 5, -5);
    scene.add(rim);

    // Optical/Vacuum bench
    const tableMat = new THREE.MeshStandardMaterial({
      color: isDarkRef.current ? 0x151e32 : 0xe2e8f0,
      roughness: 0.72,
      metalness: 0.18,
    });
    const bench = new THREE.Mesh(new THREE.BoxGeometry(10.4, 0.28, 3.8), tableMat);
    bench.position.set(0, -0.14, 0);
    bench.receiveShadow = true;
    scene.add(bench);

    const metalDark = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.72, roughness: 0.3 });
    const metalSteel = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.68, roughness: 0.26 });

    // 1. Silver Atom Oven
    const ovenBase = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.55, 1.1), metalDark);
    ovenBase.position.set(-4.35, 0.275, 0);
    ovenBase.castShadow = true;
    scene.add(ovenBase);

    const ovenBody = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.85, 0.95), metalSteel);
    ovenBody.position.set(-4.35, 1.05, 0);
    ovenBody.castShadow = true;
    scene.add(ovenBody);

    const ovenGlow = new THREE.Mesh(
      new THREE.CircleGeometry(0.14, 24),
      new THREE.MeshBasicMaterial({ color: 0xf97316 })
    );
    ovenGlow.rotation.y = Math.PI / 2;
    ovenGlow.position.set(-3.87, 1.05, 0);
    scene.add(ovenGlow);

    // 2. Collimating Slits (two vertical plates with narrow gap)
    [-2.75, -2.3].forEach((sx) => {
      const leftPlate = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.45, 0.62), metalSteel);
      leftPlate.position.set(sx, 0.95, -0.4);
      leftPlate.castShadow = true;
      const rightPlate = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.45, 0.62), metalSteel);
      rightPlate.position.set(sx, 0.95, 0.4);
      rightPlate.castShadow = true;
      scene.add(leftPlate, rightPlate);
    });

    // 3. Inhomogeneous Stern–Gerlach Magnet (rotates smoothly between Z and X!)
    const magnetGroup = new THREE.Group();
    magnetGroup.position.set(-0.25, 1.05, 0);

    // Top South pole (wedge-shaped blue metallic pole for strong field gradient)
    const southMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, metalness: 0.45, roughness: 0.32 });
    const southBlock = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.45, 0.95), southMat);
    southBlock.position.set(0, 0.68, 0);
    southBlock.castShadow = true;
    magnetGroup.add(southBlock);

    const wedgeGeo = new THREE.CylinderGeometry(0.04, 0.42, 0.45, 4);
    wedgeGeo.rotateY(Math.PI / 4);
    wedgeGeo.rotateX(Math.PI);
    wedgeGeo.scale(2.8, 1, 0.85);
    const southWedge = new THREE.Mesh(wedgeGeo, southMat);
    southWedge.position.set(0, 0.34, 0);
    magnetGroup.add(southWedge);

    // Bottom North pole (flat/grooved crimson metallic pole)
    const northMat = new THREE.MeshStandardMaterial({ color: 0xe11d48, metalness: 0.45, roughness: 0.32 });
    const northBlock = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.5, 0.95), northMat);
    northBlock.position.set(0, -0.62, 0);
    northBlock.castShadow = true;
    magnetGroup.add(northBlock);

    // Non-uniform magnetic field arrows inside the gap
    [-0.85, 0, 0.85].forEach((fx) => {
      const arrow = new THREE.ArrowHelper(
        new THREE.Vector3(0, 1, 0),
        new THREE.Vector3(fx, -0.34, 0),
        0.52,
        0x60a5fa,
        0.13,
        0.09
      );
      magnetGroup.add(arrow);
    });
    scene.add(magnetGroup);

    // 4. Detector Screen (glass plate with Up/Down target zones & impact flashes)
    const screenStand = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 2.3), metalDark);
    screenStand.position.set(POS_SCREEN_X + 0.1, 0.08, 0);
    scene.add(screenStand);

    const screenPlate = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 2.2, 2.1),
      new THREE.MeshPhysicalMaterial({
        color: 0xe2e8f0,
        transparent: true,
        opacity: 0.48,
        roughness: 0.18,
        metalness: 0.1,
      })
    );
    screenPlate.position.set(POS_SCREEN_X + 0.08, 1.18, 0);
    screenPlate.castShadow = true;
    scene.add(screenPlate);

    const upFlashMat = new THREE.MeshBasicMaterial({ color: 0x3b82f6, transparent: true, opacity: 0.22, side: THREE.DoubleSide });
    const downFlashMat = new THREE.MeshBasicMaterial({ color: 0xec4899, transparent: true, opacity: 0.22, side: THREE.DoubleSide });

    const upRing = new THREE.Mesh(new THREE.RingGeometry(0.18, 0.28, 28), upFlashMat);
    upRing.rotation.y = -Math.PI / 2;
    upRing.position.set(POS_SCREEN_X, 1.72, 0);
    scene.add(upRing);

    const downRing = new THREE.Mesh(new THREE.RingGeometry(0.18, 0.28, 28), downFlashMat);
    downRing.rotation.y = -Math.PI / 2;
    downRing.position.set(POS_SCREEN_X, 0.42, 0);
    scene.add(downRing);

    // Subtle beam guide line
    const guideGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-3.85, 1.05, 0),
      POS_MAG_EXIT,
    ]);
    scene.add(new THREE.Line(guideGeo, new THREE.LineBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.5 })));

    // Silver Atom + Spin Arrow + Ghost superposition atom
    const atom = new THREE.Group();
    const atomSphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 20, 20),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.85, roughness: 0.15, emissive: 0x38bdf8, emissiveIntensity: 0.35 })
    );
    const spinArrow = new THREE.ArrowHelper(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 0), 0.34, 0xf59e0b, 0.11, 0.08);
    atom.add(atomSphere, spinArrow);
    atom.visible = false;
    scene.add(atom);

    const ghost = new THREE.Group();
    const ghostSphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.1, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.45 })
    );
    ghost.add(ghostSphere);
    ghost.visible = false;
    scene.add(ghost);

    const marksGroup = new THREE.Group();
    scene.add(marksGroup);

    const animState = {
      active: false,
      phase: 'toMagnet' as 'toMagnet' | 'deflect',
      t0: 0,
      isUp: true,
      isXAxis: false,
      onComplete: undefined as (() => void) | undefined,
    };
    const flashState = { up: 0, down: 0 };

    sceneRef.current = {
      scene,
      camera,
      controls,
      magnetGroup,
      marksGroup,
      atom,
      spinArrow,
      ghost,
      tableMat,
      upFlashMat,
      downFlashMat,
      animState,
      flashState,
    };

    const getTargetPoint = (isUp: boolean, isXAxis: boolean) => {
      if (isXAxis) {
        return new THREE.Vector3(POS_SCREEN_X - 0.02, 1.05, isUp ? -0.65 : 0.65);
      }
      return new THREE.Vector3(POS_SCREEN_X - 0.02, isUp ? 1.72 : 0.42, 0);
    };

    const addSilverSpot = (isUp: boolean, isXAxis: boolean) => {
      const center = getTargetPoint(isUp, isXAxis);
      const j1 = (Math.random() - 0.5) * 0.24;
      const j2 = (Math.random() - 0.5) * 0.24;
      const spot = new THREE.Mesh(
        new THREE.SphereGeometry(0.028, 10, 10),
        new THREE.MeshStandardMaterial({
          color: isUp ? 0x60a5fa : 0xf472b6,
          emissive: isUp ? 0x2563eb : 0xdb2777,
          emissiveIntensity: 0.45,
          metalness: 0.6,
          roughness: 0.2,
        })
      );
      spot.position.set(POS_SCREEN_X, center.y + j1, center.z + j2);
      marksGroup.add(spot);
      if (marksGroup.children.length > 140) {
        const old = marksGroup.children.shift()!;
        if ((old as THREE.Mesh).geometry) (old as THREE.Mesh).geometry.dispose();
      }
    };

    let rafId = 0;
    const renderLoop = (now: number) => {
      rafId = requestAnimationFrame(renderLoop);
      controls.update();

      // Smoothly rotate the 3D magnet when toggling Z vs X axis
      const targetRot = targetAxisRotRef.current;
      magnetGroup.rotation.x += (targetRot - magnetGroup.rotation.x) * 0.1;

      // Position target rings cleanly for Z vs X axis
      if (targetRot > 0.5) {
        upRing.position.lerp(new THREE.Vector3(POS_SCREEN_X, 1.05, -0.65), 0.12);
        downRing.position.lerp(new THREE.Vector3(POS_SCREEN_X, 1.05, 0.65), 0.12);
      } else {
        upRing.position.lerp(new THREE.Vector3(POS_SCREEN_X, 1.72, 0), 0.12);
        downRing.position.lerp(new THREE.Vector3(POS_SCREEN_X, 0.42, 0), 0.12);
      }

      const st = sceneRef.current?.animState;
      if (st && st.active) {
        const dur = 450;
        const p = Math.min(1, (now - st.t0) / dur);
        if (st.phase === 'toMagnet') {
          atom.position.lerpVectors(POS_OVEN, POS_MAG_EXIT, p);
          if (p >= 1) {
            st.phase = 'deflect';
            st.t0 = now;
            ghost.visible = true;
            ghost.position.copy(POS_MAG_EXIT);
            // Collapse spin arrow to the measured eigenstate
            const collapsedDir = st.isXAxis
              ? new THREE.Vector3(0, 0, st.isUp ? -1 : 1)
              : new THREE.Vector3(0, st.isUp ? 1 : -1, 0);
            spinArrow.setDirection(collapsedDir);
          }
        } else {
          const winTgt = getTargetPoint(st.isUp, st.isXAxis);
          const loseTgt = getTargetPoint(!st.isUp, st.isXAxis);
          atom.position.lerpVectors(POS_MAG_EXIT, winTgt, p);
          ghost.position.lerpVectors(POS_MAG_EXIT, loseTgt, p);
          ghost.scale.setScalar(Math.max(0.1, 1 - p * 0.8));

          if (p >= 1) {
            st.active = false;
            atom.visible = false;
            ghost.visible = false;
            if (st.isUp) flashState.up = 1;
            else flashState.down = 1;
            addSilverSpot(st.isUp, st.isXAxis);
            st.onComplete?.();
          }
        }
      }

      if (flashState.up > 0.01) {
        flashState.up *= 0.9;
        upFlashMat.opacity = 0.22 + flashState.up * 0.78;
        upRing.scale.setScalar(1 + (1 - flashState.up) * 0.45);
      } else {
        upFlashMat.opacity = 0.22;
        upRing.scale.setScalar(1);
      }

      if (flashState.down > 0.01) {
        flashState.down *= 0.9;
        downFlashMat.opacity = 0.22 + flashState.down * 0.78;
        downRing.scale.setScalar(1 + (1 - flashState.down) * 0.45);
      } else {
        downFlashMat.opacity = 0.22;
        downRing.scale.setScalar(1);
      }

      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(renderLoop);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 760;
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
          3D Stern–Gerlach Apparatus · Drag to orbit · Scroll to zoom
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
          flexWrap: 'wrap',
        }}
      >
        <span style={{ padding: '2px 8px', borderRadius: 6, background: 'rgba(249,115,22,0.16)', color: '#ea580c', fontWeight: 600 }}>
          ● Silver Oven
        </span>
        <span style={{ padding: '2px 8px', borderRadius: 6, background: 'rgba(37,99,235,0.16)', color: '#2563eb', fontWeight: 600 }}>
          ▲ S-Pole (Up / +)
        </span>
        <span style={{ padding: '2px 8px', borderRadius: 6, background: 'rgba(225,29,72,0.16)', color: '#e11d48', fontWeight: 600 }}>
          ▼ N-Pole (Down / −)
        </span>
      </div>
    </div>
  );
});

export default SternGerlach3D;
