# Quantum Explorer

**Quantum Explorer** is a free, open, client-side interactive platform for learning, simulating, and teaching **quantum mechanics, quantum computing, physical qubit hardware, and fault-tolerant quantum error correction**.

Built with **React 19, TypeScript, Vite, Three.js, and KaTeX**, every simulation runs deterministically in the browser from exact complex-amplitude statevectors, density matrices, and Hamiltonian solvers — with **zero backend required**, **100% English/French/Spanish localization**, and **64 automated physics and mathematical verification tests**.

Live site: [quantumexplorer.co](https://quantumexplorer.co)

---

## Highlights

- **27 Interactive Labs & Views** covering foundations, linear algebra, multi-qubit circuits, quantum algorithms, open quantum systems, physical qubit hardware, quantum error correction, and classroom grading.
- **Dynamic 1-to-12 Qubit Circuit Builder (`/quantum-circuits`)**
  - Exact pure statevector evolution up to **12 qubits** (4,096 computational basis states) with clickable `|0⟩` wire targeting, drag-and-drop gate reordering, step-by-step debugger, per-qubit reduced Bloch spheres, and an expandable full-screen **Output State** modal showing complex amplitudes and phases.
  - **OpenQASM 2.0 Import & Export** (1–12 qubits: `h, x, y, z, s, t, cx, ccx`) + runnable **Qiskit (Python)** export and compact shareable circuit URLs (`?circuit=...`).
  - **Ideal vs. Noisy Density-Matrix Mode** (1–6 qubits): exact $2^n \times 2^n$ Kraus-channel simulation with amplitude damping ($T_1$), pure dephasing ($T_2 \le 2T_1$), and 1Q/2Q depolarizing noise, reporting exact state fidelity $F = \langle\psi_{\text{ideal}}|\rho|\psi_{\text{ideal}}\rangle$, purity $\mathrm{Tr}(\rho^2)$, and histogram TVD.
- **Quantum Algorithms & Hardware Physics Labs**
  - **QFT / QPE & 2-Qubit $\text{H}_2$ VQE (`/qft-qpe-and-vqe`)**: step-by-step controlled-$U^{2^k}$ phase kickback, inverse QFT readout, and exact STO-3G $\text{H}_2$ variational eigensolver with parameter-shift gradients and noise-induced barren plateaus.
  - **Neutral-Atom Rydberg Arrays (`/rydberg-atom-arrays`)**: interactive $V(r) = C_6 / r^6$ blockade-radius explorer and exact 4-level Levine–Pichler CZ gate solver.
  - **Open Systems & Physical Qubits**: 5-mechanism open-qubit decoherence ($T_1$, thermal $p_{\text{th}}$, $T_\phi$, $T_2^*$, leakage), Ramsey & CPMG-8 dynamical decoupling, Rabi control & noise sweet spots, 3-level Transmon + DRAG pulse leakage suppression, and Double Quantum Dot Pauli Spin Blockade.
- **Fault-Tolerant Quantum Error Correction (`/quantum-error-correction`)**
  - Interactive 3-qubit bit-flip/phase-flip codes, 5-qubit stabilizer syndrome extraction, subspace leakage + Leakage Reduction Units (LRU), **3-qubit threshold & Monte Carlo explorer** ($P_L(p) = 3p^2 - 2p^3$, phenomenological & circuit-level models), and an interactive **$d=3$ Rotated Surface Code (`[[9, 1, 3]]`)** patch with hook-safe CNOT scheduling and minimum-weight decoder.
- **105-Concept Peer-Reviewed Encyclopedia (`/concepts`)**
  - Structured into 6 domains (`mechanics`, `computing`, `information`, `advanced`, `hardware`, `qec`) with KaTeX formulations, auto-linked **DOI / arXiv** primary literature citations, review timestamps, and one-click **BibTeX** export.
- **Role-Based Learning Pathways & Zero-Backend Classroom Auto-Grader (`/classroom`)**
  - **4 Role-Based Tracks** on the Home Roadmap (*Quantum Mechanics & Foundations*, *Quantum Algorithms & Circuits*, *Open Systems & Hardware Physics*, *QEC & Fault-Tolerant Computing*) with per-track progress, quiz mastery, and local JSON backup/restore.
  - **Instructor Studio & Bulk Auto-Grader**: author constrained 1–12Q problem sets, share via URL (`?pset=...`) or single-problem lecture links (`?challenge=...`), collect student OpenQASM submissions (`.qesub.json`), re-simulate every circuit from scratch for cheat-proof exact fidelity grading, and export **`grades.csv`** for Canvas, Moodle, Blackboard, or Excel.
- **Precision UX**: click any numeric slider readout anywhere in the app to type an exact value inline, dark/light theme support, and full `en` / `fr` / `es` localization (**924/924 keys at 100% parity**).

---

## Quick Start

Requires **Node.js 20.19+** and **npm**.

```bash
npm install
npm run dev
```

`npm start` runs the same Vite dev server (`http://localhost:5173`).

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` / `npm start` | Start the Vite development server with HMR. |
| `npm test` | Run all **64 automated scientific, math, i18n, and SEO checks** via `tsx tests/run.ts`. |
| `npm run typecheck` | Run strict TypeScript typechecking (`tsc --noEmit`). |
| `npm run lint` | Run ESLint across `src/`, `tests/`, and `scripts/`. |
| `npm run build` | Typecheck, bundle with Vite, and prerender **27 routes + 105 concept pages (133 sitemap URLs) + `llms.txt`** into `dist/`. |
| `npm run preview` | Serve the production `dist/` build locally. |

---

## Interactive Labs & Routes

| Category | Route | Tab Component |
| --- | --- | --- |
| **Onboarding & Reference** | `/introduction` | `IntroductionTab.tsx` — Visual primer on classical vs. quantum computing |
| | `/concepts` & `/concepts/<slug>` | `ImportantConceptsTab.tsx` — 105 encyclopedia entries with verified DOIs & BibTeX |
| | `/quantum-math` | `MathsconceptTab.tsx` — Complex numbers, vectors, matrices, Dirac notation & tensor products |
| **Foundations & Experiments** | `/qubits-and-bloch-sphere` | `QubitTab.tsx` — Classical bits vs. 1Q/2Q/3Q qubits & interactive 3D Bloch sphere |
| | `/quantum-gates` | `GatesTab.tsx` — Pauli, Hadamard, S, T, and continuous $R_x, R_y, R_z$ unitaries |
| | `/quantum-circuits` | `CircuitTab.tsx` — Classical half-adder, dynamic 1–12Q builder, OpenQASM 2.0 & noisy $\rho$ mode |
| | `/quantum-measurement` | `MeasureTab.tsx` — Born-rule statistics & projective wavefunction collapse |
| | `/quantum-entanglement` | `EntangleTab.tsx` — Non-separable joint states & reduced Bloch spheres |
| | `/bell-states` | `BellstatesTab.tsx` — $\Phi^+, \Phi^-, \Psi^+, \Psi^-$ construction & phase signatures |
| | `/quantum-tunneling` | `TunnelTab.tsx` — Real-time 1D Schrödinger wavepacket barrier solver |
| | `/double-slit-interference` | `InterferenceTab.tsx` — Coherent interference vs. which-path erasure |
| | `/beam-splitter` | `BeamsplitterTab.tsx` — Single-photon 50/50 beam splitter & Mach–Zehnder interferometer |
| | `/stern-gerlach` | `SterngerlachTab.tsx` — Spin quantization & sequential Stern–Gerlach analyzers |
| **Protocols & Algorithms** | `/quantum-teleportation` | `TeleportTab.tsx` — Full 3-qubit teleportation with all 4 Bell-measurement branches |
| | `/superdense-coding` | `SuperdenseTab.tsx` — 2 classical bits transmitted via 1 entangled qubit |
| | `/grovers-search` | `GroverTab.tsx` — $N=4$ and $N=8$ oracle phase-kickback & amplitude amplification |
| | `/qft-qpe-and-vqe` | `AlgorithmsTab.tsx` — QFT / Quantum Phase Estimation & 2-qubit $\text{H}_2$ VQE |
| | `/bell-inequality` | `ChshTab.tsx` — CHSH Bell test breaking $S \le 2$ up to Tsirelson's bound $2\sqrt{2}$ |
| | `/quantum-cryptography-bb84` | `Bb84Tab.tsx` — BB84 QKD key sifting & Eve intercept-resend QBER detection |
| **Hardware & Open Systems** | `/noise-and-decoherence` | `NoiseTab.tsx` — 5 open-system decoherence channels ($T_1$, $p_{\text{th}}$, $T_\phi$, $T_2^*$, leakage) |
| | `/ramsey-and-dynamical-decoupling` | `RamseyTab.tsx` — Free Ramsey decay, Hahn spin echo & CPMG-8 dynamical decoupling |
| | `/rabi-control-and-sweet-spots` | `SweetSpotTab.tsx` — Off-resonant Rabi chevrons & first-order noise sweet spots |
| | `/transmon-leakage-and-drag` | `TransmonTab.tsx` — 3-level anharmonic transmon & DRAG quadrature leakage suppression |
| | `/pauli-spin-blockade` | `SpinBlockadeTab.tsx` — Double quantum dot charge stability & hot-spin readout |
| | `/rydberg-atom-arrays` | `RydbergTab.tsx` — Neutral-atom Rydberg blockade ($C_6/r^6$) & Levine–Pichler CZ gate |
| **QEC & Classroom** | `/quantum-error-correction` | `QecTab.tsx` — 3Q/5Q codes, LRU, threshold/Monte Carlo plots & $d=3$ rotated surface code |
| | `/classroom` | `ClassroomTab.tsx` — Problem set runner, Instructor Studio & bulk OpenQASM auto-grader |

---

## Project Architecture

```text
QuantumExplorer/
├── src/
│   ├── App.tsx                       # Root layout, lazy tab routing, global UX hooks
│   ├── main.tsx                      # React entry point & CSS bundle imports
│   ├── core/                         # Pure, framework-agnostic physics & math engines (29 modules)
│   │   ├── complex.ts                # Complex arithmetic & polar/rectangular formatting
│   │   ├── qubit.ts                  # Single-qubit Bloch-sphere state & normalization
│   │   ├── twoQubit.ts / threeQubit.ts
│   │   ├── nQubit.ts                 # Exact 1–12 qubit big-endian statevector & partial-trace Bloch
│   │   ├── gates.ts / classicalGates.ts
│   │   ├── circuitExport.ts          # OpenQASM 2.0 parser/exporter, Qiskit exporter, URL codec
│   │   ├── noise.ts                  # 5-channel open qubit & 1–6Q exact Kraus density-matrix engine
│   │   ├── qec.ts / surfaceCode.ts   # Repetition codes, LRU, 5Q syndrome, [[9,1,3]] surface code
│   │   ├── algorithms.ts             # QFT, QPE, and exact 2-qubit H2 STO-3G VQE + parameter-shift
│   │   ├── rydberg.ts                # Rydberg van der Waals blockade & 4-level CZ solver
│   │   ├── ramsey.ts / rabiSweetSpot.ts / transmonDrag.ts / spinBlockade.ts
│   │   ├── tunnelSolver.ts / interference.ts / chsh.ts / bb84.ts
│   │   ├── classroom.ts              # Problem set URL codec, exact physics auto-grader, CSV export
│   │   ├── blochRenderer.ts / editableSliderVal.ts / mindmapLayout.ts / theme.ts
│   ├── components/
│   │   ├── tabs/                     # 27 lazy-loaded lab & classroom tab components
│   │   ├── RoadmapView.tsx           # Interactive concept map, 4 role-based tracks & progress view
│   │   ├── DynamicCircuitPanel.tsx   # 4Q–12Q dynamic circuit grid & presets
│   │   ├── CircuitNoiseAndQasmPanel.tsx
│   │   ├── OutputStateModal.tsx      # Full-screen Output State inspector (Bloch, LaTeX, amplitudes)
│   │   ├── SurfaceCodePatch.tsx / QecThresholdExplorer.tsx
│   │   ├── BlochSphere.tsx / MathTex.tsx / LabMission.tsx / Sidebar.tsx / AppHeader.tsx
│   ├── content/
│   │   ├── concepts/                 # 105 peer-reviewed concepts (mechanics, computing, information,
│   │   │                             #   advanced, hardware, qec) + citationUtils.ts (DOI/arXiv/BibTeX)
│   │   ├── roadmapContent.ts         # Concept-map tree, lessons, primary quizzes
│   │   └── learningData.ts           # 4 role-based tracks, glossary, extended quiz bank
│   ├── i18n/locales/                 # en.ts, fr.ts, es.ts (924 keys each, 100% parity)
│   ├── state/                        # nav.ts (History API & URL params), routes.ts, progress.ts
│   └── styles/                       # Base tokens, layout, roadmap, and per-tab CSS + Tailwind 4
├── scripts/
│   └── prerender.ts                  # Static HTML prerenderer, sitemap.xml & llms.txt generator
└── tests/
    └── run.ts                        # 64 automated scientific, numerical, i18n & SEO assertions
```

---

## Scientific Verification & Quality Bar

All simulation kernels live in `src/core/` with zero DOM dependencies so they are tested directly in Node via `npm test` (`tests/run.ts`). The verification suite checks:

- **Unitarity & Normalization:** All standard and continuous rotation gates satisfy $U^\dagger U = I$; statevectors stay normalized across arbitrary 1–12Q circuits.
- **Entanglement & Protocols:** Exact Bell-state correlations, all 4 teleportation correction branches across 40 random states, deterministic superdense decoding, CHSH Tsirelson bound $2\sqrt{2}$, and BB84 ~25% Eve QBER.
- **Algorithms & Hardware Solvers:** QFT round-trip unitarity, exact QPE dyadic & non-dyadic phase recovery, $\text{H}_2$ VQE parameter-shift gradients matching finite differences to $10^{-7}$ and converging within chemical accuracy ($1.6\text{ mHa}$), Rydberg $V(R_b) = \hbar\Omega$ blockade & CZ fidelity, Crank–Nicolson tunneling conservation, and DRAG leakage suppression.
- **Open Systems & QEC:** $T_2 \le 2T_1$ cap, exact density-matrix trace conservation & noiseless fidelity $= 1$ up to 6 qubits, 3-qubit exact $P_L(p) = 3p^2 - 2p^3$ & Monte Carlo convergence, and `[[9, 1, 3]]` surface code stabilizer commutation, exact distance $d=3$, hook-safe scheduling, and recovery of all 27 single-qubit Pauli errors.
- **Classroom Auto-Grader & Localization:** Global-phase-invariant state fidelity, relative-phase rejection, gate-set/budget enforcement, tamper-proof OpenQASM re-simulation, RFC-4180 CSV escaping, and **100% key parity** across `en`, `fr`, and `es`.

---

## URL Sharing & Deep Linking

Quantum Explorer encodes interactive states directly in URLs for lecture slides, seminars, and problem sets:

- **Bloch State:** `/qubits-and-bloch-sphere?theta=1.5708&phi=1.5708`
- **Multi-Qubit Circuit (1Q–12Q):** `/quantum-circuits?circuit=4q:H0,CX0-1,CX1-2,CX2-3`
- **Single Classroom Challenge:** `/quantum-circuits?challenge=<base64url>`
- **Full Problem Set:** `/classroom?pset=<base64url>`
- **Encyclopedia Entry:** `/concepts/quantum-interference`

---

## Contributing

1. Fork the repository and install dependencies with `npm install`.
2. Keep physics engines pure inside `src/core/` and add corresponding numerical assertions in `tests/run.ts`.
3. Keep `src/i18n/locales/{en,fr,es}.ts` in 100% key parity.
4. Ensure all checks pass before opening a pull request:

```bash
npm test && npm run lint && npm run typecheck && npm run build
```
