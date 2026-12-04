import { ROADMAP_QUIZ, type RoadmapQuizItem } from './roadmapContent.ts';

export interface GlossaryEntry {
  term: string;
  aliases?: string[];
  definition: string;
}

export const GLOSSARY_TERMS: GlossaryEntry[] = [
  {
    term: 'superposition',
    definition: 'A quantum state that is a linear combination of basis states (like α|0⟩ + β|1⟩) until measured.',
  },
  {
    term: 'Bloch sphere',
    definition: 'A unit 3D sphere where every pure single-qubit state corresponds to a unique point on the surface.',
  },
  {
    term: 'amplitude',
    aliases: ['amplitudes'],
    definition: 'A complex number weighting a basis state; its squared magnitude |z|² gives the measurement probability.',
  },
  {
    term: 'phase',
    aliases: ['relative phase'],
    definition: 'The complex angle φ of an amplitude. Invisible to a single basis measurement, yet essential for quantum interference.',
  },
  {
    term: 'unitary',
    aliases: ['unitarity'],
    definition: 'A matrix property (U†U = I) guaranteeing total probability stays 100% and every quantum gate is reversible.',
  },
  {
    term: 'entangled',
    aliases: ['entanglement'],
    definition: 'A multi-qubit state that cannot be factored into independent single-qubit states, producing correlated outcomes.',
  },
  {
    term: 'Bell state',
    aliases: ['Bell states', 'Bell pairs'],
    definition: 'One of the four maximally entangled two-qubit states (Φ⁺, Φ⁻, Ψ⁺, Ψ⁻) formed by Hadamard + CNOT.',
  },
  {
    term: 'Born rule',
    definition: 'The law of quantum mechanics stating that the probability of measuring outcome k is |amplitude_k|².',
  },
  {
    term: 'Dirac',
    aliases: ['bra-ket'],
    definition: 'Compact vector notation where |ψ⟩ (ket) is a column vector, ⟨ψ| (bra) is its conjugate transpose, and ⟨φ|ψ⟩ is their inner product.',
  },
  {
    term: 'tensor product',
    aliases: ['tensor products'],
    definition: 'The ⊗ operation that combines individual qubit state spaces into a joint multi-qubit state space of size 2ⁿ.',
  },
  {
    term: 'interference',
    definition: 'When complex amplitudes from indistinguishable paths add constructively (boost probability) or destructively (cancel out).',
  },
  {
    term: 'decoherence',
    aliases: ['decoheres'],
    definition: 'Loss of quantum phase coherence due to uncontrolled interaction with the environment, turning pure states into mixed states.',
  },
  {
    term: 'mixed state',
    definition: 'A statistical mixture or reduced subsystem state whose Bloch vector lies strictly inside the sphere (|r| < 1).',
  },
  {
    term: 'no-cloning theorem',
    definition: 'A fundamental theorem proving it is impossible to create an identical copy of an arbitrary unknown quantum state.',
  },
  {
    term: 'oracle',
    definition: 'A quantum subroutine that marks target solutions by flipping their amplitude sign (phase kickback) without revealing them directly.',
  },
  {
    term: 'orthonormal',
    aliases: ['orthogonal'],
    definition: 'Basis states that have length 1 and zero overlap (⟨0|1⟩ = 0), making them 100% distinguishable on measurement.',
  },
  {
    term: 'density matrix',
    aliases: ['density matrices'],
    definition: 'A positive semi-definite Hermitian matrix ρ = Σ p_k |ψ_k⟩⟨ψ_k| whose diagonals are populations and off-diagonals are quantum coherences.',
  },
  {
    term: 'amplitude damping',
    aliases: ['energy relaxation'],
    definition: 'Irreversible energy loss |1⟩ → |0⟩ into the environment characterized by relaxation time T₁, pulling the Bloch vector toward the north pole.',
  },
  {
    term: 'pure dephasing',
    definition: 'Randomization of relative quantum phase φ without energy exchange, shrinking equatorial Bloch components at rate 1/T_φ while leaving populations unchanged.',
  },
  {
    term: 'Hahn spin echo',
    aliases: ['spin echo', 'dynamical decoupling', 'CPMG'],
    definition: 'A refocusing π-pulse sequence that reverses slow quasi-static phase drift so fanned-out spins re-converge, extending coherence from T₂* toward T₂,echo.',
  },
  {
    term: 'sweet spot',
    aliases: ['sweet spots'],
    definition: 'A hardware operating point where ∂ω_q/∂δ = 0, eliminating first-order sensitivity to charge or flux noise while preserving fast qubit control.',
  },
  {
    term: 'subspace leakage',
    aliases: ['leakage'],
    definition: 'Probability p_leak = |γ|² escaping the 2D computational subspace {|0⟩, |1⟩} into higher physical levels |2⟩, |3⟩, …, invalidating standard Pauli error correction.',
  },
  {
    term: 'DRAG',
    definition: 'Derivative Removal by Adiabatic Gate — adding a quadrature pulse Ω_Q = −(λ/α) dΩ_I/dt to carve a spectral notch at ω₁₂ and suppress transmon |2⟩ leakage.',
  },
  {
    term: 'Pauli spin blockade',
    aliases: ['Coulomb blockade'],
    definition: 'Spin-to-charge readout in a double quantum dot where S(1,1) → S(0,2) tunnels freely while T(1,1) is blocked by the Pauli exclusion principle up to E_ST.',
  },
];

export interface LearningTrack {
  id: string;
  name: string;
  role: string;
  badge: string;
  description: string;
  tabs: string[];
  lessonIds: string[];
}

export const LEARNING_TRACKS: LearningTrack[] = [
  {
    id: 'foundations',
    name: 'Quantum Mechanics & Foundations',
    role: 'Physics Student · Conceptual & Experimental',
    badge: 'Track 1 · Foundations',
    description:
      'Build deep physical intuition from single qubits, Stern–Gerlach spin quantization, beam splitters, double-slit interference, tunneling, and Bell–CHSH nonlocality.',
    tabs: ['introduction', 'qubit', 'sterngerlach', 'beamsplitter', 'interference', 'tunnel', 'measure', 'chsh'],
    lessonIds: ['qubit', 'sterngerlach', 'beamsplitter', 'interference', 'tunnel', 'measure', 'chsh'],
  },
  {
    id: 'algorithms',
    name: 'Quantum Algorithms & Circuits',
    role: 'CS & Algorithm Engineer',
    badge: 'Track 2 · Circuits & Algorithms',
    description:
      'Master complex linear algebra, Dirac notation, unitary gates, 1–12Q circuits, Grover amplitude amplification, QFT/QPE, VQE, and BB84 cryptography.',
    tabs: ['mathsconcept', 'gates', 'circuit', 'measure', 'grover', 'algorithms', 'bb84'],
    lessonIds: [
      'maths-complex',
      'maths-vectors',
      'maths-matrices',
      'maths-statevector',
      'maths-dirac',
      'maths-tensor',
      'gates',
      'circuit',
      'grover',
      'bb84',
    ],
  },
  {
    id: 'hardware',
    name: 'Open Systems & Hardware Physics',
    role: 'Hardware & Experimental Physicist',
    badge: 'Track 3 · Physical Qubits',
    description:
      'Explore open-system T₁/T₂ decoherence, Ramsey & CPMG dynamical decoupling, Rabi sweet spots, 3-level transmon DRAG pulses, Pauli spin blockade, and neutral-atom Rydberg arrays.',
    tabs: ['noise', 'ramsey', 'sweetspot', 'transmon', 'spinblockade', 'rydberg'],
    lessonIds: ['noise', 'ramsey', 'sweetspot', 'transmon', 'spinblockade'],
  },
  {
    id: 'qec',
    name: 'QEC & Fault-Tolerant Computing',
    role: 'Fault-Tolerance & QEC Researcher',
    badge: 'Track 4 · Error Correction',
    description:
      'Connect entanglement, Bell states, and teleportation to 3-qubit/5-qubit stabilizer codes, leakage reduction, d=3 rotated surface codes, hook errors, and fault-tolerant thresholds.',
    tabs: ['entangle', 'bellstates', 'teleport', 'superdense', 'circuit', 'qec'],
    lessonIds: ['entangle', 'bellstates', 'teleport', 'superdense', 'circuit', 'qec'],
  },
];

export interface TrackProgressSummary {
  trackId: string;
  lessonsDone: number;
  lessonsTotal: number;
  quizzesCorrect: number;
  quizzesTotal: number;
  percent: number;
  nextTab: string;
}

/** Computes per-track completion summary combining lessons read and quiz mastery. */
export function computeTrackSummary(
  track: LearningTrack,
  completedLessons: string[],
  quizHistory: Record<string, Record<number, number>>
): TrackProgressSummary {
  const lessonsDone = track.lessonIds.filter((id) => completedLessons.includes(id)).length;
  const lessonsTotal = track.lessonIds.length;
  let quizzesCorrect = 0;
  let quizzesTotal = 0;
  for (const id of track.lessonIds) {
    const qs = getQuestionsForLesson(id);
    quizzesTotal += qs.length;
    const ans = quizHistory[id] ?? {};
    qs.forEach((q, idx) => {
      if (ans[idx] === q.correct) quizzesCorrect++;
    });
  }
  const percent = lessonsTotal > 0 ? Math.round((100 * lessonsDone) / lessonsTotal) : 0;
  const nextLessonId = track.lessonIds.find((id) => !completedLessons.includes(id));
  const nextTab = nextLessonId
    ? nextLessonId.startsWith('maths-')
      ? 'mathsconcept'
      : nextLessonId
    : track.tabs[0];
  return {
    trackId: track.id,
    lessonsDone,
    lessonsTotal,
    quizzesCorrect,
    quizzesTotal,
    percent,
    nextTab,
  };
}

/** Additional questions per lesson (appended after the primary ROADMAP_QUIZ item). */
export const EXTRA_QUIZ_QUESTIONS: Record<string, Omit<RoadmapQuizItem, 'lessonId'>[]> = {
  qubit: [
    {
      q: 'Where on the Bloch sphere do all equal 50/50 superposition states live?',
      options: ['Only at the north pole', 'Along the equator (θ = 90°)', 'At the exact center of the sphere', 'Only at the south pole'],
      correct: 1,
      explanation: 'Every point on the equator has θ = 90°, giving cos²(45°) = 50% for |0⟩ and sin²(45°) = 50% for |1⟩, differing only by their relative phase φ.',
    },
    {
      q: 'What does moving horizontally around the Bloch sphere (changing φ) alter?',
      options: ['The measurement probabilities P(0) and P(1)', 'The relative phase between |0⟩ and |1⟩', 'The number of qubits', 'The speed of measurement'],
      correct: 1,
      explanation: 'Longitude φ controls the relative phase e^(iφ). It leaves Z-basis probabilities unchanged while changing how the qubit interferes after subsequent gates.',
    },
  ],
  gates: [
    {
      q: 'What happens if you apply the Hadamard (H) gate twice in a row to |0⟩?',
      options: ['It stays in 50/50 superposition', 'It returns cleanly to |0⟩', 'It flips to |1⟩', 'It measures the qubit'],
      correct: 1,
      explanation: 'H is its own inverse (H·H = I). The second Hadamard causes the two paths to interfere constructively on |0⟩ and cancel on |1⟩.',
    },
    {
      q: 'Which gate leaves |0⟩ and |1⟩ probabilities completely unchanged, only flipping the sign of |1⟩?',
      options: ['Pauli-X', 'Hadamard (H)', 'Pauli-Z', 'Rx(90°)'],
      correct: 2,
      explanation: 'Pauli-Z is a 180° rotation around the Z-axis: it maps |+⟩ to |−⟩ by applying a −1 phase to |1⟩ without changing |α|² or |β|².',
    },
  ],
  circuit: [
    {
      q: 'What two-gate sequence on two qubits starting at |00⟩ creates the Bell state |Φ⁺⟩ = (|00⟩ + |11⟩)/√2?',
      options: ['X on Q0, then X on Q1', 'H on Q0, then CNOT (Q0 → Q1)', 'CNOT (Q0 → Q1), then H on Q0', 'Z on Q0, then H on Q1'],
      correct: 1,
      explanation: 'H puts Q0 into (|0⟩+|1⟩)/√2, and CNOT entangles Q1 with Q0 so the |10⟩ branch flips to |11⟩, yielding (|00⟩+|11⟩)/√2.',
    },
    {
      q: 'Why can a quantum circuit never contain a classical AND gate directly without extra helper qubits?',
      options: ['Quantum computers cannot do logic', 'Classical AND is irreversible (2 inputs → 1 output), whereas quantum gates must be unitary and reversible', 'AND gates are too slow', 'Qubits only support 1-qubit gates'],
      correct: 1,
      explanation: 'Every quantum gate must be reversible (unitary). To compute AND reversibly, quantum circuits use a 3-qubit Toffoli (CCNOT) gate.',
    },
  ],
  bellstates: [
    {
      q: 'If you measure both qubits of |Ψ⁺⟩ = (|01⟩ + |10⟩)/√2 in the computational basis, what outcomes are possible?',
      options: ['Only 00 or 11', 'Only 01 or 10 (always opposite)', 'All four outcomes equally', 'Always 01'],
      correct: 1,
      explanation: '|Ψ⁺⟩ only has nonzero amplitudes on |01⟩ and |10⟩, so the two qubits always produce opposite results.',
    },
  ],
  measure: [
    {
      q: 'If a qubit is in state |ψ⟩ = √0.25 |0⟩ + √0.75 |1⟩ and you measure it once and get |1⟩, what will a second immediate measurement give?',
      options: ['75% chance of |1⟩ again', '100% guaranteed |1⟩', '50/50 random', '100% guaranteed |0⟩'],
      correct: 1,
      explanation: 'Measurement collapses the state to the observed eigenstate |1⟩. Measuring immediately again in the same basis always repeats |1⟩.',
    },
  ],
  entangle: [
    {
      q: 'Can Alice and Bob use an entangled pair alone to send a faster-than-light message?',
      options: ['Yes, instantly across any distance', 'No — each side sees locally 50/50 random results until they compare via a classical channel', 'Yes, if they use 3 qubits', 'Only in vacuum'],
      correct: 1,
      explanation: 'While outcomes are perfectly correlated, Bob’s local measurement distribution is completely random regardless of what Alice does, preserving causality.',
    },
  ],
  tunnel: [
    {
      q: 'How does making a potential barrier twice as wide affect the tunneling transmission probability?',
      options: ['It cuts transmission exactly in half', 'It drops transmission exponentially', 'It increases transmission', 'It has no effect'],
      correct: 1,
      explanation: 'Inside a classically forbidden barrier, the wavefunction decays exponentially with distance, so wider barriers suppress tunneling dramatically.',
    },
  ],
  interference: [
    {
      q: 'What happens to the double-slit interference pattern if you place a detector to learn which slit each particle passed through?',
      options: ['The stripes become brighter', 'The interference stripes disappear, leaving a smooth classical distribution', 'No particles reach the screen', 'The wavelength doubles'],
      correct: 1,
      explanation: 'Knowing which-path information makes the two paths distinguishable, destroying the phase coherence required for interference.',
    },
  ],
  teleport: [
    {
      q: 'Why must Alice send 2 classical bits to Bob during quantum teleportation?',
      options: ['To tell Bob which correction gates (I, X, Z, or XZ) to apply so his qubit matches her original state', 'To recharge Bob’s qubit', 'Because entanglement only works over Wi-Fi', 'To copy the qubit twice'],
      correct: 0,
      explanation: 'Alice’s Bell measurement yields one of 4 random outcomes (00, 01, 10, 11). Without those 2 classical bits, Bob cannot undo the corresponding Pauli rotation.',
    },
  ],
  superdense: [
    {
      q: 'Which gate does Alice apply to her half of |Φ⁺⟩ to encode the 2-bit message "11" in superdense coding?',
      options: ['Identity (I)', 'Pauli-X only', 'Pauli-Z only', 'Both X and Z (or Y up to global phase)'],
      correct: 3,
      explanation: 'Applying I, X, Z, or ZX maps |Φ⁺⟩ into the four orthogonal Bell states (Φ⁺, Ψ⁺, Φ⁻, Ψ⁻), which Bob cleanly distinguishes with CNOT + H.',
    },
  ],
  noise: [
    {
      q: 'What is the physical upper bound relating dephasing time T₂ and energy relaxation time T₁?',
      options: ['T₂ ≤ 2·T₁', 'T₂ ≥ 2·T₁', 'T₁ + T₂ = 1', 'They are completely unrelated'],
      correct: 0,
      explanation: 'Population ρ₁₁ = |c₁|² decays as e^(−t/T₁), so amplitude |c₁| decays at half that rate e^(−t/2T₁), capping coherence ρ₀₁ = c₀c₁* at T₂ ≤ 2·T₁.',
    },
    {
      q: 'Which of the five single-qubit noise mechanisms causes the computational subspace norm ρ₀₀ + ρ₁₁ to drop strictly below 100%?',
      options: ['Pure dephasing (T_φ)', 'Thermal excitation (p_th)', 'Subspace leakage (p_leak into |2⟩)', 'Inhomogeneous dephasing (T₂*)'],
      correct: 2,
      explanation: 'Energy relaxation, thermal excitation, and dephasing all keep total probability inside {|0⟩, |1⟩} equal to 1. Only subspace leakage moves population into |2⟩, |3⟩, … so ρ₀₀ + ρ₁₁ = 1 − p_leak < 1.',
    },
  ],
  ramsey: [
    {
      q: 'Why does free-induction Ramsey decay under Gaussian static detuning follow a Gaussian envelope exp(−(t/T₂*)²) rather than a simple exponential?',
      options: ['Because the pulse is too weak', 'Averaging e^(−iδωt) over a Gaussian distribution of offsets is the Fourier transform of a Gaussian, yielding exp(−½σ_ω²t²)', 'Because T₁ is always Gaussian', 'Because CPMG was applied'],
      correct: 1,
      explanation: 'Integrating P(δω) e^(−iδωt) over a Gaussian distribution of width σ_ω gives exp(−½σ_ω²t²) = exp(−(t/T₂*)²) with T₂* = √2/σ_ω.',
    },
    {
      q: 'When environmental noise drifts slowly *during* the measurement (not strictly static), why does CPMG-8 outperform a single Hahn spin echo?',
      options: ['More π-pulses act as a higher-frequency filter, cancelling fluctuations slower than the shorter inter-pulse spacing', 'CPMG-8 eliminates T₁ completely', 'Hahn echo only works on photons', 'CPMG-8 doubles the qubit frequency'],
      correct: 0,
      explanation: 'Each π-pulse flips the noise sign more frequently, shifting the decoupling filter passband upward so slowly drifting 1/f noise is effectively averaged out.',
    },
  ],
  sweetspot: [
    {
      q: 'Under off-resonant Rabi driving H = (ħ/2)(ΔZ + ΩX) with nonzero detuning Δ ≠ 0, what happens to the maximum excited-state population P(|1⟩)?',
      options: ['It still reaches 100% at t = π/Ω', 'It drops to Ω² / (Ω² + Δ²) < 100% because the rotation axis tilts away from the X-axis', 'It stays stuck at 0%', 'It becomes negative'],
      correct: 1,
      explanation: 'Detuning tilts the rotation vector out of the equatorial plane toward Z, so a trajectory starting from |0⟩ can no longer reach the south pole |1⟩; peak contrast falls to Ω² / (Ω² + Δ²).',
    },
    {
      q: 'At a sweet spot (∂ω_q/∂δ = 0), why can a semiconductor hole spin qubit still be driven electrically at high speed?',
      options: ['Because electrical noise is turned off at the wall socket', 'Longitudinal dephasing depends on ∂H_z/∂δ (which vanishes), whereas Rabi driving depends on transverse coupling ∂H_x/∂δ (which remains strong)', 'Because hole spins ignore electric fields completely', 'Because sweet spots only exist at T = 0 K'],
      correct: 1,
      explanation: 'Anisotropic g-tensors in Ge heavy holes allow aligning the magnetic field or detuning so longitudinal frequency sensitivity vanishes while transverse electrical driving remains fast.',
    },
  ],
  transmon: [
    {
      q: 'How does the DRAG quadrature pulse Ω_Q(t) = −(λ/α) dΩ_I/dt suppress |1⟩ → |2⟩ leakage in the frequency domain?',
      options: ['It increases the pulse duration by 10×', 'It creates destructive interference (a spectral notch) at the |1⟩ → |2⟩ transition frequency ω₁₂ = ω₀₁ + α', 'It deletes the |2⟩ energy level physically', 'It shifts ω₀₁ to zero'],
      correct: 1,
      explanation: 'Adding the out-of-phase derivative component modifies the complex Fourier spectrum so spectral power drops sharply at detuning f = α, preventing resonant excitation of |2⟩.',
    },
    {
      q: 'What happens if a superconducting qubit had zero anharmonicity (α = 0, a pure harmonic LC oscillator)?',
      options: ['It would be an ideal zero-leakage qubit', 'Every level spacing would be identical (ω₀₁ = ω₁₂ = ω₂₃), making it impossible to address |0⟩ ↔ |1⟩ without climbing the entire ladder', 'It could not absorb microwaves', 'Its T₁ would become infinite'],
      correct: 1,
      explanation: 'Nonlinearity from the Josephson junction creates nonzero anharmonicity α ≠ 0, which is essential to isolate {|0⟩, |1⟩} as an individually addressable qubit transition.',
    },
  ],
  spinblockade: [
    {
      q: 'Why does Pauli spin blockade readout keep working at "hot" temperatures of 1–5 K where energy-selective (Elzerman) readout fails?',
      options: ['PSB depends on the large singlet–triplet orbital/valley splitting E_ST (≫ k_B T) rather than the much smaller Zeeman splitting E_Z', 'Temperature has no effect on quantum dots', 'PSB uses superconducting cables', 'Spin flips stop above 1 K'],
      correct: 0,
      explanation: 'At 4 K, thermal energy k_B T ≈ 0.34 meV smears out typical Zeeman splittings, breaking Elzerman readout. In contrast, E_ST (~1–2 meV) easily exceeds k_B T, preserving clear Singlet vs. Triplet contrast.',
    },
    {
      q: 'What happens if detuning ε is pushed too far past the singlet–triplet splitting (ε > E_ST)?',
      options: ['The dot empties to (0,0)', 'The excited Triplet level T(0,2) drops below T(1,1), lifting Pauli spin blockade and destroying readout contrast', 'Singlet tunneling becomes blocked', 'The Coulomb diamonds disappear'],
      correct: 1,
      explanation: 'Once ε > E_ST, both S(1,1) → S(0,2) and T(1,1) → T(0,2) become energetically allowed, so current flows for both spin states and spin-to-charge contrast vanishes.',
    },
  ],
  qec: [
    {
      q: 'Why does computational subspace leakage (|1⟩ → |2⟩) break the standard 3-qubit bit-flip code unless a Leakage Reduction Unit (LRU) is applied?',
      options: ['Pauli-X recovery gates only act inside {|0⟩, |1⟩}, leaving a leaked |2⟩ qubit outside the code space with ambiguous parity syndromes', 'Leakage simply acts like a normal Pauli-Z gate', 'Stabilizers automatically repair |2⟩ back to |1⟩', 'Leakage doubles the logical fidelity'],
      correct: 0,
      explanation: 'Standard stabilizer codes assume every physical qubit lives in {|0⟩, |1⟩}. An LRU actively resets |2⟩ → |0⟩, converting uncorrectable leakage back into a standard single-qubit bit-flip error that Z₀Z₁ and Z₁Z₂ can diagnose and fix.',
    },
  ],
  grover: [
    {
      q: 'For an unstructured database of N = 8 items, how many Grover iterations maximize the probability of finding the marked item?',
      options: ['1 iteration', '2 iterations (~94.5%)', '3 iterations (100%)', '8 iterations'],
      correct: 1,
      explanation: 'Grover’s algorithm rotates toward the target in discrete steps; for N=8, 2 iterations hit ~94.5%, while a 3rd iteration actually overshoots past the peak!',
    },
  ],
};

/** Total hands-on lab missions across all simulator tabs. */
export const TOTAL_LAB_MISSIONS = 38;

/** Returns all quiz questions (primary + extra) for a given lessonId. */
export function getQuestionsForLesson(lessonId: string): RoadmapQuizItem[] {
  const primary = ROADMAP_QUIZ.find((q) => q.lessonId === lessonId);
  const extras = (EXTRA_QUIZ_QUESTIONS[lessonId] ?? []).map((q) => ({ lessonId, ...q }));
  return primary ? [primary, ...extras] : extras;
}

/** Total number of quiz questions across all lessons. */
export function getTotalQuizQuestionCount(lessonIds: string[]): number {
  return lessonIds.reduce((sum, id) => sum + getQuestionsForLesson(id).length, 0);
}
