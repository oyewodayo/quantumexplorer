import { useEffect, useMemo, useRef, useState } from 'react';
import { C } from '../../core/complex.ts';
import { Qubit, blochVectorLabel } from '../../core/qubit.ts';
import {
  computeMarkovT2,
  openQubitCompute,
  sampleOpenQubitTrajectory,
  type NoiseMechanismId,
  type OpenQubitParams,
} from '../../core/noise.ts';
import { useI18n } from '../../hooks/useI18n.ts';
import { useNav } from '../../hooks/useNav.ts';
import { useTheme } from '../../hooks/useTheme.ts';
import BlochSphere from '../BlochSphere.tsx';
import Explainer from '../Explainer.tsx';
import LessonEmbed from '../LessonEmbed.tsx';
import LabMission from '../LabMission.tsx';
import MathTex, { renderInlineMathHtml } from '../MathTex.tsx';
import InteractiveEquation from '../InteractiveEquation.tsx';

const NOISE_US_PER_SEC = 34;
const PRESET_MATCH_EPS = 1e-3;
const DEFAULT_OMEGA = 0.24; // rad/us -> clean visual 3D spiral

interface NoisePreset {
  label: string;
  thetaMult: number;
  phiMult: number;
}

const PRESETS: NoisePreset[] = [
  { label: '|0⟩', thetaMult: 0, phiMult: 0 },
  { label: '|1⟩', thetaMult: 1, phiMult: 0 },
  { label: '|+⟩', thetaMult: 0.5, phiMult: 0 },
  { label: '|-⟩', thetaMult: 0.5, phiMult: 1 },
  { label: '|+i⟩', thetaMult: 0.5, phiMult: 0.5 },
  { label: 'Tilted', thetaMult: 0.72, phiMult: 0.25 },
];

interface MechanismMeta {
  id: NoiseMechanismId;
  shortLabel: string;
  name: string;
  effect: string;
  metric: string;
  accent: string;
  defaultTheta: number;
  defaultPhi: number;
}

const MECHANISMS: MechanismMeta[] = [
  {
    id: 'combined',
    shortLabel: 'All 5 Combined',
    name: 'Combined Open-System Noise',
    effect: 'Simultaneous relaxation, dephasing, drift, and leakage spiral the Bloch vector inward',
    metric: 'T₁, T₂*, p_leak',
    accent: 'var(--zero)',
    defaultTheta: 0.72 * Math.PI,
    defaultPhi: 0.25 * Math.PI,
  },
  {
    id: 't1',
    shortLabel: '1. Relaxation (T₁)',
    name: 'Energy relaxation (Amplitude damping)',
    effect: 'Irreversible decay of excited state to ground state: |1⟩ → |0⟩',
    metric: 'T₁',
    accent: '#2563EB',
    defaultTheta: 0.85 * Math.PI,
    defaultPhi: 0,
  },
  {
    id: 'thermal',
    shortLabel: '2. Thermal (p_th)',
    name: 'Thermal excitation',
    effect: 'Finite-temperature environment excites ground state: |0⟩ → |1⟩',
    metric: 'p_th',
    accent: '#D97706',
    defaultTheta: 0,
    defaultPhi: 0,
  },
  {
    id: 'dephasing',
    shortLabel: '3. Pure Dephasing (T_φ)',
    name: 'Pure dephasing',
    effect: 'Relative phase information is lost while diagonal populations remain unchanged',
    metric: 'T_φ, T₂',
    accent: '#7C3AED',
    defaultTheta: 0.5 * Math.PI,
    defaultPhi: 0,
  },
  {
    id: 'inhomogeneous',
    shortLabel: '4. Inhomogeneous (T₂*)',
    name: 'Inhomogeneous dephasing + Hahn Echo',
    effect: 'Slow shot-to-shot detuning causes fast Gaussian decay — refocused by a midpoint π-pulse',
    metric: 'T₂*, T₂,echo',
    accent: '#0E7C66',
    defaultTheta: 0.5 * Math.PI,
    defaultPhi: 0,
  },
  {
    id: 'leakage',
    shortLabel: '5. Leakage (p_leak)',
    name: 'Subspace leakage',
    effect: 'State leaves the 2D computational subspace {|0⟩, |1⟩} into non-computational level |2⟩',
    metric: 'p_leak',
    accent: '#C81E3A',
    defaultTheta: 0.72 * Math.PI,
    defaultPhi: 0,
  },
];

function isPresetMatch(p: NoisePreset, theta: number, phi: number): boolean {
  const twoPi = 2 * Math.PI;
  const normPhi = ((phi % twoPi) + twoPi) % twoPi;
  const bTheta = p.thetaMult * Math.PI;
  const bPhi = (((p.phiMult * Math.PI) % twoPi) + twoPi) % twoPi;
  const phiDiff = Math.min(Math.abs(bPhi - normPhi), twoPi - Math.abs(bPhi - normPhi));
  return Math.abs(bTheta - theta) < PRESET_MATCH_EPS && phiDiff < PRESET_MATCH_EPS;
}

export default function NoiseTab() {
  const { t } = useI18n();
  const nav = useNav();
  const { isDark } = useTheme();
  const isActive = nav.mode === 'sim' && nav.tab === 'noise';

  const [mechanism, setMechanism] = useState<NoiseMechanismId>('combined');
  const [angles, setAngles] = useState({ theta: 0.72 * Math.PI, phi: 0.25 * Math.PI });
  const [t1, setT1] = useState(80);
  const [tPhi, setTPhi] = useState(55);
  const [pThermalPct, setPThermalPct] = useState(18); // %
  const [t2Star, setT2Star] = useState(22);
  const [echoEnabled, setEchoEnabled] = useState(false);
  const [pLeakPct, setPLeakPct] = useState(32); // %
  const [precess, setPrecess] = useState(true);

  const [elapsed, setElapsed] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [settled, setSettled] = useState(false);

  const initialBloch = useMemo(() => {
    const q = new Qubit();
    q.setState(angles.theta, angles.phi);
    return q.getBloch();
  }, [angles]);

  const elapsedRef = useRef(0);
  const settledRef = useRef(false);
  const lastFrameRef = useRef<number | null>(null);

  // Build active physical parameters based on selected mechanism
  const horizon = useMemo(() => {
    if (mechanism === 'inhomogeneous') return Math.max(120, Math.round(4.5 * t2Star));
    if (mechanism === 'dephasing') return Math.max(120, Math.round(4.5 * tPhi));
    if (mechanism === 'leakage') return 160;
    return Math.max(160, Math.round(3.6 * t1));
  }, [mechanism, t1, tPhi, t2Star]);

  const echoTau = useMemo(() => {
    const showEcho = (mechanism === 'inhomogeneous' || mechanism === 'combined') && echoEnabled;
    return showEcho ? Math.round(horizon * 0.4) : null;
  }, [mechanism, echoEnabled, horizon]);

  const activeParams: OpenQubitParams = useMemo(() => {
    const omega = precess ? DEFAULT_OMEGA : 0;
    const base: OpenQubitParams = {
      x0: initialBloch.x,
      y0: initialBloch.y,
      z0: initialBloch.z,
      t1: Infinity,
      pThermal: 0,
      tPhi: Infinity,
      t2Star: Infinity,
      echoTau: null,
      pLeakMax: 0,
      tLeak: 45,
      omega,
    };

    switch (mechanism) {
      case 't1':
        return { ...base, t1 };
      case 'thermal':
        return { ...base, t1: Math.min(t1, 60), pThermal: pThermalPct / 100 };
      case 'dephasing':
        return { ...base, tPhi };
      case 'inhomogeneous':
        return {
          ...base,
          t1: 180,
          tPhi: 220,
          t2Star,
          echoTau,
        };
      case 'leakage':
        return {
          ...base,
          pLeakMax: pLeakPct / 100,
          tLeak: 45,
        };
      case 'combined':
      default:
        return {
          ...base,
          t1,
          pThermal: pThermalPct / 100,
          tPhi,
          t2Star: echoEnabled ? t2Star : Infinity,
          echoTau,
          pLeakMax: pLeakPct / 100,
          tLeak: 65,
        };
    }
  }, [
    mechanism,
    initialBloch,
    t1,
    tPhi,
    pThermalPct,
    t2Star,
    echoEnabled,
    echoTau,
    pLeakPct,
    precess,
  ]);

  function restart(autoPlay = true) {
    elapsedRef.current = 0;
    settledRef.current = false;
    lastFrameRef.current = null;
    setElapsed(0);
    setSettled(false);
    setPlaying(autoPlay);
  }

  function selectMechanism(id: NoiseMechanismId) {
    const meta = MECHANISMS.find((m) => m.id === id);
    setMechanism(id);
    if (meta) {
      setAngles({ theta: meta.defaultTheta, phi: meta.defaultPhi });
    }
    if (id === 'inhomogeneous') {
      setEchoEnabled(true);
    }
    restart(true);
  }

  function updateInitialAngles(theta: number, phi: number) {
    setAngles({ theta, phi });
    restart(true);
  }

  function scrubTime(nextT: number) {
    const clamped = Math.max(0, Math.min(horizon, nextT));
    elapsedRef.current = clamped;
    settledRef.current = clamped >= horizon;
    setElapsed(clamped);
    setSettled(clamped >= horizon);
    setPlaying(false);
  }

  useEffect(() => {
    if (!isActive || !playing || settled) {
      lastFrameRef.current = null;
      return undefined;
    }
    let animId: number;
    const step = (now: number) => {
      if (lastFrameRef.current === null) lastFrameRef.current = now;
      const dtReal = (now - lastFrameRef.current) / 1000;
      lastFrameRef.current = now;

      let nextElapsed = elapsedRef.current + dtReal * NOISE_US_PER_SEC;
      if (nextElapsed >= horizon) {
        nextElapsed = horizon;
        elapsedRef.current = nextElapsed;
        settledRef.current = true;
        setElapsed(nextElapsed);
        setSettled(true);
        return;
      }
      elapsedRef.current = nextElapsed;
      setElapsed(nextElapsed);
      animId = requestAnimationFrame(step);
    };
    animId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animId);
  }, [isActive, playing, settled, horizon]);

  const state = useMemo(() => openQubitCompute(elapsed, activeParams), [elapsed, activeParams]);
  const trajectories = useMemo(
    () => sampleOpenQubitTrajectory(elapsed, activeParams, 130),
    [elapsed, activeParams]
  );

  // Sample curves across the entire horizon for the live decay graph
  const graphData = useMemo(() => {
    const N = 120;
    const pts = [];
    for (let i = 0; i <= N; i++) {
      const ti = (i / N) * horizon;
      const s = openQubitCompute(ti, activeParams);
      pts.push({
        t: ti,
        rho11: s.rho11,
        coh2: Math.min(1, 2 * s.coherence),
        purity: s.purity,
        pLeak: s.pLeak,
      });
    }
    return pts;
  }, [horizon, activeParams]);

  const t2Markov = computeMarkovT2(t1, tPhi);
  const t2EffDisplay = Number.isFinite(t2Markov) ? t2Markov.toFixed(1) : '∞';
  const idealLabel = blochVectorLabel(state.ideal.x, state.ideal.y, state.ideal.z);
  const noisyLabel =
    state.pLeak > 0.01
      ? `${blochVectorLabel(state.bloch.x, state.bloch.y, state.bloch.z)} · |2⟩ ${(state.pLeak * 100).toFixed(0)}%`
      : blochVectorLabel(state.bloch.x, state.bloch.y, state.bloch.z);

  const rho00Str = C.fmt({ r: state.rho00, i: 0 });
  const rho01Str = C.fmt({ r: state.rho01Re, i: state.rho01Im });
  const rho10Str = C.fmt({ r: state.rho01Re, i: -state.rho01Im });
  const rho11Str = C.fmt({ r: state.rho11, i: 0 });
  const rho22Str = state.pLeak.toFixed(2);

  // SVG plot helpers
  const plotW = 680;
  const plotH = 190;
  const padL = 44;
  const padR = 16;
  const padT = 16;
  const padB = 30;
  const innerW = plotW - padL - padR;
  const innerH = plotH - padT - padB;
  const xOf = (ti: number) => padL + (ti / horizon) * innerW;
  const yOf = (v: number) => padT + (1 - Math.max(0, Math.min(1, v))) * innerH;

  const buildPolyline = (getter: (d: (typeof graphData)[number]) => number) =>
    graphData.map((d) => `${xOf(d.t).toFixed(1)},${yOf(getter(d)).toFixed(1)}`).join(' ');

  const cursorX = xOf(elapsed);
  const echoX = echoTau !== null ? xOf(echoTau) : null;
  const echoPeakX = echoTau !== null && 2 * echoTau <= horizon ? xOf(2 * echoTau) : null;

  const explainerHtml = useMemo(() => {
    switch (mechanism) {
      case 't1':
        return (
          `<strong>Amplitude Damping (T₁ = ${t1} μs):</strong> Energy leaks irreversibly into the environment, pulling the Bloch vector upward toward the ground state |0⟩ (north pole) via ρ₁₁(t) = ρ₁₁(0)e<sup>−t/T₁</sup>. ` +
          `Notice that even with zero pure dephasing (T_φ → ∞), energy decay still damps coherence at rate 1/(2T₁), enforcing the universal ceiling <strong>T₂ ≤ 2T₁</strong>.`
        );
      case 'thermal':
        return (
          `<strong>Thermal Excitation (p_th = ${pThermalPct}%):</strong> At finite bath temperature T, thermal quanta drive upward transitions |0⟩ → |1⟩ by detailed balance (p_th / (1−p_th) = e<sup>−ħω/k_BT</sup>). ` +
          `Even starting in pure |0⟩, the vector is pulled <em>downward</em> from the north pole to z_eq = ${(1 - 2 * (pThermalPct / 100)).toFixed(2)}, leaving a mixed thermal state.`
        );
      case 'dephasing':
        return (
          `<strong>Pure Dephasing (T_φ = ${tPhi} μs):</strong> Elastic fluctuations in qubit frequency scramble the relative phase φ without exchanging energy. ` +
          `Diagonal populations ρ₀₀ and ρ₁₁ stay completely frozen while the Bloch vector collapses horizontally straight onto the Z-axis (|ρ₀₁(t)| = |ρ₀₁(0)|e<sup>−t/T_φ</sup>).`
        );
      case 'inhomogeneous':
        return echoEnabled && echoTau !== null
          ? `<strong>Inhomogeneous Dephasing (T₂* = ${t2Star} μs) + Hahn Spin Echo:</strong> Slow shot-to-shot detuning causes rapid Gaussian decay e<sup>−(t/T₂*)²</sup>. ` +
              `At midpoint <strong>τ = ${echoTau} μs</strong>, the refocusing π-pulse inverts the accumulated phase so slow drift cancels at <strong>2τ = ${2 * echoTau} μs</strong> — watch the Bloch vector visibly <em>re-grow outward</em> back to the T₂,echo envelope!`
          : `<strong>Inhomogeneous Dephasing (T₂* = ${t2Star} μs):</strong> Averaging over slow shot-to-shot frequency fluctuations produces a fast <em>Gaussian</em> decay e<sup>−(t/T₂*)²</sup> — faster than exponential. Toggle <strong>Hahn Spin Echo</strong> to inject a midpoint π-pulse and recover the reversible phase!`;
      case 'leakage':
        return (
          `<strong>Computational Subspace Leakage (p_leak → ${pLeakPct}%):</strong> Real hardware has extra levels |2⟩, |3⟩, … (e.g., excited orbital/valley states or transmon |2⟩). ` +
          `Probability literally drains out of {|0⟩, |1⟩} so Tr(P_Q ρ P_Q) = ρ₀₀ + ρ₁₁ = <strong>${(state.subspaceNorm * 100).toFixed(0)}% &lt; 100%</strong>. Unlike Pauli X/Z errors, leakage breaks standard stabilizer QEC.`
        );
      case 'combined':
      default:
        return settled
          ? `<strong>Settled Open-System State:</strong> All active noise channels have reached steady state: T₁ pulled z toward thermal equilibrium (z_eq = ${(1 - 2 * (pThermalPct / 100)).toFixed(2)}), T₂ erased equatorial phase coherence, and ${(state.pLeak * 100).toFixed(0)}% leaked outside {|0⟩, |1⟩} into |2⟩.`
          : `<strong>Real Open Qubit vs. Ideal Closed Qubit:</strong> On the left, an isolated qubit precesses unitarily on the Bloch surface (|r| = 1, Purity = 100%). On the right, environmental noise spirals the Bloch vector inward (|r| = ${state.r.toFixed(2)}), reducing purity and draining ${(state.pLeak * 100).toFixed(0)}% into |2⟩. Click any of the 5 mechanism pills above to isolate each channel live!`;
    }
  }, [mechanism, t1, tPhi, pThermalPct, t2Star, echoEnabled, echoTau, pLeakPct, settled, state.r, state.pLeak, state.subspaceNorm]);

  const idealColor = isDark ? '#60A5FA' : '#1D4ED8';
  const noisyTrailColor =
    mechanism === 'inhomogeneous'
      ? (isDark ? 'rgba(45, 212, 191, 0.90)' : 'rgba(14, 124, 102, 0.88)')
      : mechanism === 'dephasing'
        ? (isDark ? 'rgba(167, 139, 250, 0.90)' : 'rgba(124, 58, 237, 0.88)')
        : (isDark ? 'rgba(251, 113, 133, 0.90)' : 'rgba(200, 30, 58, 0.88)');

  return (
    <section
      id="tab-noise"
      className={`tab-content${isActive ? ' active' : ''}`}
      style={{ display: nav.mode === 'sim' ? undefined : 'none' }}
    >
      <div className="compare-header">
        <h1 className="compare-title">
          {t('noise.title', 'Geometry of Decoherence & Single-Qubit Noise Mechanisms')}
        </h1>
        <p
          className="compare-subtitle"
          dangerouslySetInnerHTML={{
            __html: renderInlineMathHtml(
              t(
                'noise.subtitle',
                'Noise shrinks the Bloch vector inward into the interior of the sphere (|r| < 1) and splits into five distinct physical mechanisms: T₁, p_th, T_φ/T₂, T₂* (with Hahn echo), and subspace leakage p_leak.'
              )
            ),
          }}
        />
      </div>

      <div className="noise-layout">
        <LabMission
          missions={[
            {
              id: 'noise-decohere-mixed',
              title: 'Witness decoherence into a mixed state',
              goal: 'Let open-system noise shrink the Bloch vector until Purity Tr(ρ²) drops below 65%.',
              hint: 'Select Pure Dephasing (T_φ) or Combined mode from an equator state and watch Purity fall as time passes T₂.',
              check: () => state.purity < 0.65,
            },
            {
              id: 'noise-hahn-echo',
              title: 'Refocus inhomogeneous T₂* dephasing with Hahn Spin Echo',
              goal: 'Switch to Inhomogeneous (T₂*), enable Hahn Spin Echo, and observe the coherence echo peak at t = 2τ.',
              hint: 'Click "4. Inhomogeneous (T₂*)" and let elapsed time reach 2τ on the live decay graph.',
              check: () =>
                mechanism === 'inhomogeneous' &&
                echoEnabled &&
                echoTau !== null &&
                elapsed >= 1.85 * echoTau &&
                state.coherence > 0.2,
            },
            {
              id: 'noise-leakage',
              title: 'Observe computational subspace leakage into |2⟩',
              goal: 'Activate Subspace Leakage (p_leak) and watch probability drain out of {|0⟩, |1⟩} until p_leak exceeds 20%.',
              hint: 'Click "5. Leakage (p_leak)" and watch ρ₀₀ + ρ₁₁ drop below 80% while |2⟩ fills up.',
              check: () => state.pLeak >= 0.2,
            },
          ]}
          onReset={() => restart(true)}
        />

        {/* ── 5-MECHANISM MODE SELECTOR ── */}
        <div className="card noise-mech-card">
          <div className="noise-mech-header">
            <div className="card-title" style={{ marginBottom: 0 }}>
              Select Physical Noise Mechanism
            </div>
            <label className="noise-toggle-pill">
              <input
                type="checkbox"
                checked={precess}
                onChange={(e) => {
                  setPrecess(e.target.checked);
                  restart(true);
                }}
              />
              <span>Larmor precession (3D spiral)</span>
            </label>
          </div>
          <div className="noise-mech-pills" role="tablist" aria-label="Single-qubit noise mechanisms">
            {MECHANISMS.map((m) => (
              <button
                key={m.id}
                role="tab"
                aria-selected={mechanism === m.id}
                className={`noise-mech-pill${mechanism === m.id ? ' is-active' : ''}`}
                style={mechanism === m.id ? { borderColor: m.accent, color: m.accent } : undefined}
                onClick={() => selectMechanism(m.id)}
                dangerouslySetInnerHTML={{ __html: renderInlineMathHtml(m.shortLabel) }}
              />
            ))}
          </div>
        </div>

        {/* ── SIDE-BY-SIDE IDEAL VS REAL BLOCH SPHERES + LIVE TELEMETRY ── */}
        <div className="noise-arena">
          {/* Ideal Closed Qubit */}
          <div className="card noise-sphere-card">
            <div className="col-label">
              <span className="col-badge noise-ideal-badge">Ideal Closed Qubit</span>
              <span className="col-desc">|r| = 1.00 · Tr(ρ²) = 100%</span>
            </div>
            <div className="bloch-wrap">
              <BlochSphere
                id="bloch-noise-ideal"
                width={236}
                height={236}
                vector={state.ideal}
                label={idealLabel}
                animate={false}
                trajectory={trajectories.idealPath}
                trajectoryColor={isDark ? 'rgba(96, 165, 250, 0.78)' : 'rgba(29, 78, 216, 0.75)'}
                vectorColor={idealColor}
                ariaLabel={`Ideal closed qubit Bloch sphere. Vector length 1.00, state ${idealLabel}.`}
              />
              <div className="state-label">{idealLabel}</div>
            </div>
            <p className="noise-sphere-caption">
              Unitary evolution U(t) = e<sup>−iHt/ħ</sup> stays strictly on the sphere surface.
            </p>
          </div>

          {/* Real Open Qubit */}
          <div className="card noise-sphere-card noise-sphere-card--noisy">
            <div className="col-label">
              <span className="col-badge quantum-badge">{t('noise.qubitBadge', 'Real Open Qubit')}</span>
              <span className="col-desc" id="noise-state-desc">
                |r| = {state.r.toFixed(2)} · Tr(ρ²) = {Math.round(state.purity * 100)}%
              </span>
            </div>
            <div className="bloch-wrap">
              <BlochSphere
                id="bloch-noise"
                width={236}
                height={236}
                vector={state.bloch}
                label={noisyLabel}
                animate={false}
                trajectory={trajectories.noisyPath}
                trajectoryColor={noisyTrailColor}
                ariaLabel={`Bloch sphere for a real open qubit. Elapsed ${elapsed.toFixed(1)} microseconds, vector length ${state.r.toFixed(2)}, purity ${Math.round(state.purity * 100)} percent.`}
              />
              <div className="state-label" id="label-noise">
                {noisyLabel}
              </div>
            </div>
            <p className="noise-sphere-caption">
              {echoTau !== null && elapsed >= echoTau
                ? `Hahn echo π-pulse fired at τ = ${echoTau} μs — refocusing slow phase drift!`
                : 'Environmental coupling pulls the state vector inward into the mixed interior.'}
            </p>
          </div>

          {/* Live Readout + Density Matrix + 3-Level Subspace Bar */}
          <div className="card noise-telemetry-card">
            <div className="card-title">{t('noise.statsTitle', 'Live Readout')}</div>
            <div className="noise-stats">
              <div className="noise-stat">
                <span className="noise-stat-label">{t('noise.elapsed', 'Elapsed time t')}</span>
                <span className="noise-stat-val" id="noise-elapsed-val">
                  {elapsed.toFixed(1)} μs
                </span>
              </div>
              <div className="noise-stat">
                <span className="noise-stat-label">{t('noise.vectorLength', 'Bloch length |r|')}</span>
                <span className="noise-stat-val" id="noise-r-val">
                  {state.r.toFixed(2)}
                </span>
              </div>
              <div className="noise-stat">
                <span className="noise-stat-label">{t('noise.purity', 'Purity Tr(ρ²)')}</span>
                <span className="noise-stat-val" id="noise-purity-val">
                  {Math.round(state.purity * 100)}%
                </span>
              </div>
              <div className="noise-stat">
                <span className="noise-stat-label">Coherence |ρ₀₁|</span>
                <span className="noise-stat-val">{state.coherence.toFixed(3)}</span>
              </div>
              <div className="noise-stat">
                <span className="noise-stat-label">{'Subspace {|0⟩,|1⟩}'}</span>
                <span className="noise-stat-val">{(state.subspaceNorm * 100).toFixed(1)}%</span>
              </div>
              <div className="noise-stat">
                <span className="noise-stat-label">Leaked p<sub>leak</sub> (|2⟩)</span>
                <span
                  className="noise-stat-val"
                  style={{ color: state.pLeak > 0.01 ? '#C81E3A' : undefined }}
                >
                  {(state.pLeak * 100).toFixed(1)}%
                </span>
              </div>
            </div>

            <div className="track noise-purity-track" title="Purity Tr(ρ²)">
              <div
                className="fill zero-fill"
                id="noise-purity-fill"
                style={{ width: `${Math.max(0, Math.min(100, state.purity * 100))}%` }}
              />
            </div>

            {/* 3-level Population Distribution Bar */}
            <div className="noise-subspace-bar-wrap">
              <div className="noise-subspace-labels">
                <span>|0⟩ {(state.rho00 * 100).toFixed(0)}%</span>
                <span>|1⟩ {(state.rho11 * 100).toFixed(0)}%</span>
                <span style={{ color: state.pLeak > 0.01 ? '#C81E3A' : 'var(--text2)' }}>
                  |2⟩ {(state.pLeak * 100).toFixed(0)}%
                </span>
              </div>
              <div className="noise-subspace-bar" aria-label="3-level population split between |0>, |1>, and leaked |2>">
                <div className="seg-0" style={{ width: `${state.rho00 * 100}%` }} />
                <div className="seg-1" style={{ width: `${state.rho11 * 100}%` }} />
                <div className="seg-leak" style={{ width: `${state.pLeak * 100}%` }} />
              </div>
            </div>

            <div className="card-title" style={{ marginTop: '12px', marginBottom: '4px' }}>
              {t('noise.densityMatrix', 'Density Matrix ρ')}
            </div>
            <div
              className="noise-matrix"
              id="noise-matrix"
              role="img"
              aria-label="Density matrix of the qubit, updating live as it decoheres."
            >
              <span id="noise-rho-00" className="diag-cell" title="Population ρ₀₀">
                {rho00Str}
              </span>
              <span id="noise-rho-01" className="coh-cell" title="Coherence ρ₀₁">
                {rho01Str}
              </span>
              <span id="noise-rho-10" className="coh-cell" title="Coherence ρ₁₀">
                {rho10Str}
              </span>
              <span id="noise-rho-11" className="diag-cell" title="Population ρ₁₁">
                {rho11Str}
              </span>
            </div>
            {state.pLeak > 0.001 && (
              <div className="noise-leak-cell">
                <span>Non-computational ρ₂₂ (|2⟩⟨2|):</span>
                <strong>{rho22Str}</strong>
              </div>
            )}
          </div>
        </div>

        {/* ── LIVE TIME-EVOLUTION PLOT + TIME SCRUBBER ── */}
        <div className="card noise-graph-card">
          <div className="noise-graph-header">
            <div className="card-title" style={{ marginBottom: 0 }}>
              Real-Time Dynamics: Populations, Coherence, Purity &amp; Leakage
            </div>
            <div className="noise-graph-legend">
              <span className="leg-item"><i style={{ background: '#2563EB' }} /> ρ₁₁(t)</span>
              <span className="leg-item"><i style={{ background: '#C81E3A' }} /> 2|ρ₀₁(t)|</span>
              <span className="leg-item"><i style={{ background: '#0E7C66' }} /> Purity Tr(ρ²)</span>
              {activeParams.pLeakMax > 0 && (
                <span className="leg-item"><i style={{ background: '#D97706' }} /> p<sub>leak</sub>(t)</span>
              )}
            </div>
          </div>

          <div className="noise-svg-wrap">
            <svg
              viewBox={`0 0 ${plotW} ${plotH}`}
              className="noise-svg"
              role="img"
              aria-label="Live time-evolution plot of excited population, coherence, purity, and leakage."
            >
              {/* Grid lines */}
              {[0, 0.25, 0.5, 0.75, 1].map((v) => (
                <g key={v}>
                  <line
                    x1={padL}
                    y1={yOf(v)}
                    x2={plotW - padR}
                    y2={yOf(v)}
                    stroke="var(--border2)"
                    strokeDasharray={v === 0 ? undefined : '3 4'}
                    strokeWidth={v === 0 ? 1.2 : 0.8}
                  />
                  <text
                    x={padL - 8}
                    y={yOf(v) + 3.5}
                    textAnchor="end"
                    fontSize="10"
                    fill="var(--text2)"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {v.toFixed(2)}
                  </text>
                </g>
              ))}

              {/* X-axis ticks */}
              {[0, 0.25, 0.5, 0.75, 1].map((f) => {
                const ti = f * horizon;
                return (
                  <text
                    key={f}
                    x={xOf(ti)}
                    y={plotH - 8}
                    textAnchor="middle"
                    fontSize="10"
                    fill="var(--text2)"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {Math.round(ti)} μs
                  </text>
                );
              })}

              {/* Echo pi-pulse marker & echo peak marker */}
              {echoX !== null && (
                <g>
                  <line
                    x1={echoX}
                    y1={padT}
                    x2={echoX}
                    y2={plotH - padB}
                    stroke="#0E7C66"
                    strokeWidth="1.4"
                    strokeDasharray="4 3"
                  />
                  <text
                    x={echoX + 4}
                    y={padT + 11}
                    fontSize="10"
                    fontWeight="700"
                    fill="#0E7C66"
                  >
                    π-pulse (τ)
                  </text>
                </g>
              )}
              {echoPeakX !== null && (
                <g>
                  <line
                    x1={echoPeakX}
                    y1={padT}
                    x2={echoPeakX}
                    y2={plotH - padB}
                    stroke="#0E7C66"
                    strokeWidth="1.1"
                    strokeDasharray="2 4"
                    opacity="0.7"
                  />
                  <text
                    x={echoPeakX + 4}
                    y={padT + 11}
                    fontSize="10"
                    fontWeight="700"
                    fill="#0E7C66"
                  >
                    Echo (2τ)
                  </text>
                </g>
              )}

              {/* Data curves */}
              <polyline
                fill="none"
                stroke="#0E7C66"
                strokeWidth="1.9"
                strokeDasharray="5 3"
                points={buildPolyline((d) => d.purity)}
              />
              <polyline
                fill="none"
                stroke="#2563EB"
                strokeWidth="2.2"
                points={buildPolyline((d) => d.rho11)}
              />
              <polyline
                fill="none"
                stroke="#C81E3A"
                strokeWidth="2.5"
                points={buildPolyline((d) => d.coh2)}
              />
              {activeParams.pLeakMax > 0 && (
                <polyline
                  fill="none"
                  stroke="#D97706"
                  strokeWidth="2.2"
                  points={buildPolyline((d) => d.pLeak)}
                />
              )}

              {/* Live current-time vertical cursor */}
              <line
                x1={cursorX}
                y1={padT}
                x2={cursorX}
                y2={plotH - padB}
                stroke="var(--text)"
                strokeWidth="1.5"
                opacity="0.75"
              />
              <circle cx={cursorX} cy={yOf(Math.min(1, 2 * state.coherence))} r="4" fill="#C81E3A" />
              <circle cx={cursorX} cy={yOf(state.rho11)} r="3.5" fill="#2563EB" />
            </svg>
          </div>

          <div className="noise-scrubber-row">
            <button className="btn-run" id="noise-play-btn" onClick={() => setPlaying((p) => !p)}>
              {playing ? t('noise.pauseBtn', '⏸ Pause') : t('noise.playBtn', '▶ Play')}
            </button>
            <button className="btn-secondary" id="btn-noise-restart" onClick={() => restart(true)}>
              {t('noise.restartBtn', '↻ Restart')}
            </button>
            <input
              type="range"
              className="noise-time-slider"
              aria-label="Scrub elapsed decoherence time"
              min="0"
              max={horizon * 10}
              value={Math.round(elapsed * 10)}
              onChange={(e) => scrubTime(parseInt(e.target.value, 10) / 10)}
            />
            <span className="slider-val">{elapsed.toFixed(1)} / {horizon} μs</span>
          </div>
        </div>

        {/* ── CONTROLS GRID ── */}
        <div className="noise-controls-grid">
          <div className="card">
            <div className="card-title">{t('noise.initialStateTitle', 'Initial State')}</div>
            <div className="preset-grid preset-grid--3col">
              {PRESETS.map((p) => (
                <button
                  key={p.label}
                  className={`preset-btn${isPresetMatch(p, angles.theta, angles.phi) ? ' is-active' : ''}`}
                  data-noise-preset=""
                  onClick={() => updateInitialAngles(p.thetaMult * Math.PI, p.phiMult * Math.PI)}
                >
                  {p.label}
                </button>
              ))}
            </div>
            <div className="slider-group" style={{ marginTop: '10px' }}>
              <div className="slider-row">
                <span className="slider-sym">θ</span>
                <input
                  type="range"
                  id="sl-noise-theta"
                  min="0"
                  max="3141"
                  value={Math.round(angles.theta * 1000)}
                  onChange={(e) => updateInitialAngles(parseInt(e.target.value, 10) / 1000, angles.phi)}
                />
                <span className="slider-val" id="val-noise-theta">
                  {Math.round((angles.theta * 180) / Math.PI)}°
                </span>
              </div>
              <div className="slider-row">
                <span className="slider-sym">φ</span>
                <input
                  type="range"
                  id="sl-noise-phi"
                  min="0"
                  max="6283"
                  value={Math.round(angles.phi * 1000)}
                  onChange={(e) => updateInitialAngles(angles.theta, parseInt(e.target.value, 10) / 1000)}
                />
                <span className="slider-val" id="val-noise-phi">
                  {Math.round((angles.phi * 180) / Math.PI)}°
                </span>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-title">Channel Parameters</div>
            <div className="slider-group">
              {(mechanism === 'combined' || mechanism === 't1' || mechanism === 'thermal') && (
                <div className="slider-row">
                  <span className="slider-sym">T₁</span>
                  <input
                    type="range"
                    id="sl-noise-t1"
                    min="10"
                    max="200"
                    value={t1}
                    onChange={(e) => {
                      setT1(parseInt(e.target.value, 10));
                      restart(true);
                    }}
                  />
                  <span className="slider-val" id="val-noise-t1">
                    {t1} μs
                  </span>
                </div>
              )}

              {(mechanism === 'combined' || mechanism === 'dephasing') && (
                <div className="slider-row">
                  <span className="slider-sym">T<sub>φ</sub></span>
                  <input
                    type="range"
                    id="sl-noise-t2"
                    min="8"
                    max="200"
                    value={tPhi}
                    onChange={(e) => {
                      setTPhi(parseInt(e.target.value, 10));
                      restart(true);
                    }}
                  />
                  <span className="slider-val" id="val-noise-t2">
                    {tPhi} μs
                  </span>
                </div>
              )}

              {(mechanism === 'combined' || mechanism === 'thermal') && (
                <div className="slider-row">
                  <span className="slider-sym">p<sub>th</sub></span>
                  <input
                    type="range"
                    min="0"
                    max="45"
                    value={pThermalPct}
                    onChange={(e) => {
                      setPThermalPct(parseInt(e.target.value, 10));
                      restart(true);
                    }}
                  />
                  <span className="slider-val">{pThermalPct}%</span>
                </div>
              )}

              {(mechanism === 'combined' || mechanism === 'inhomogeneous') && (
                <>
                  <div className="slider-row">
                    <span className="slider-sym">T₂*</span>
                    <input
                      type="range"
                      min="6"
                      max="80"
                      value={t2Star}
                      onChange={(e) => {
                        setT2Star(parseInt(e.target.value, 10));
                        restart(true);
                      }}
                    />
                    <span className="slider-val">{t2Star} μs</span>
                  </div>
                  <label className="noise-echo-toggle">
                    <input
                      type="checkbox"
                      checked={echoEnabled}
                      onChange={(e) => {
                        setEchoEnabled(e.target.checked);
                        restart(true);
                      }}
                    />
                    <span>Hahn Spin Echo (refocusing π-pulse at τ)</span>
                  </label>
                </>
              )}

              {(mechanism === 'combined' || mechanism === 'leakage') && (
                <div className="slider-row">
                  <span className="slider-sym">p<sub>leak</sub></span>
                  <input
                    type="range"
                    min="0"
                    max="55"
                    value={pLeakPct}
                    onChange={(e) => {
                      setPLeakPct(parseInt(e.target.value, 10));
                      restart(true);
                    }}
                  />
                  <span className="slider-val">{pLeakPct}%</span>
                </div>
              )}
            </div>
            <p className="muted-text" id="noise-t2-cap-note" style={{ marginTop: '8px' }}>
              Effective Markovian T₂ = {t2EffDisplay} μs (bounded by 2T₁ = {2 * t1} μs).
            </p>
          </div>

          <div className="card explainer-card">
            <div className="card-title">{t('common.whatJustHappened', 'What just happened')}</div>
            <Explainer id="noise-explainer" html={explainerHtml} />
          </div>
        </div>

        {/* ── INTERACTIVE 5-MECHANISM SUMMARY TABLE (MATCHING SEMINAR SLIDE 6) ── */}
        <div className="card">
          <div className="card-title">
            Five Single-Qubit Noise Mechanisms (Click Any Row to Demonstrate Live)
          </div>
          <div className="noise-table-wrap">
            <table className="noise-mech-table">
              <thead>
                <tr>
                  <th>Noise Mechanism</th>
                  <th>Physical Effect on Qubit State</th>
                  <th>Primary Metric</th>
                </tr>
              </thead>
              <tbody>
                {MECHANISMS.filter((m) => m.id !== 'combined').map((m) => (
                  <tr
                    key={m.id}
                    className={mechanism === m.id ? 'is-selected' : undefined}
                    onClick={() => selectMechanism(m.id)}
                  >
                    <td className="mech-name-col">{m.name}</td>
                    <td>{m.effect}</td>
                    <td
                      className="mech-metric-col"
                      style={{ color: m.accent }}
                      dangerouslySetInnerHTML={{ __html: renderInlineMathHtml(m.metric) }}
                    />
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* ── INTERACTIVE T1 / T2 / T_phi EQUATION ── */}
        <div className="card">
          <div className="card-title">{t('noise.t1t2Title', 'T₁ vs. T₂ — Coherence Hierarchy')}</div>
          <div className="math-formula-block">
            <MathTex
              display
              tex="T_2^* \le T_{2,\mathrm{echo}} \le 2T_1, \qquad \frac{1}{T_2} = \frac{1}{2T_1} + \frac{1}{T_\varphi}, \qquad p_{\mathrm{leak}} = 1 - \mathrm{Tr}(P_Q \rho P_Q)"
            />
          </div>
          <div style={{ marginTop: 12 }}>
            <InteractiveEquation
              parts={[
                {
                  kind: 'term',
                  term: {
                    id: 'noise-t2',
                    tex: '\\frac{1}{T_2}',
                    label: 'Total transverse dephasing rate',
                    liveValue: `T₂ = ${t2EffDisplay} μs`,
                    explanation:
                      'Rate at which equatorial coherence ρ₀₁ decays. Always bounded by 2×T₁ because population relaxation damps amplitude at half the rate.',
                    accent: 'var(--zero)',
                  },
                },
                { kind: 'static', tex: '=' },
                {
                  kind: 'term',
                  term: {
                    id: 'noise-t1',
                    tex: '\\frac{1}{2T_1}',
                    label: 'Energy relaxation contribution',
                    liveValue: `T₁ = ${t1} μs`,
                    explanation:
                      'Irreversible decay |1⟩ → |0⟩ pulls z toward thermal equilibrium z_eq = 1 − 2p_th.',
                    accent: 'var(--mm-phenomena)',
                  },
                },
                { kind: 'static', tex: '+' },
                {
                  kind: 'term',
                  term: {
                    id: 'noise-tphi',
                    tex: '\\frac{1}{T_\\varphi}',
                    label: 'Pure dephasing rate',
                    liveValue: `T_φ = ${tPhi} μs`,
                    explanation:
                      'Elastic frequency fluctuations that scramble phase without exchanging energy; slow drift further compresses free decay to T₂*.',
                    accent: 'var(--mm-protocols)',
                  },
                },
              ]}
            />
          </div>
        </div>
      </div>
      <LessonEmbed id="noise" />
    </section>
  );
}
