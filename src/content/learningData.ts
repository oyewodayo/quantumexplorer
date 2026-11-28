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
];

export interface LearningTrack {
  id: string;
  name: string;
  badge: string;
  description: string;
  tabs: string[];
  lessonIds: string[];
}

export const LEARNING_TRACKS: LearningTrack[] = [
  {
    id: 'intuitive',
    name: 'Intuitive Starter',
    badge: 'Beginner · No heavy math',
    description: 'Build physical intuition visually before diving into matrices.',
    tabs: ['introduction', 'qubit', 'gates', 'measure', 'entangle', 'tunnel', 'interference'],
    lessonIds: ['qubit', 'gates', 'measure', 'entangle', 'tunnel', 'interference'],
  },
  {
    id: 'math',
    name: 'Math & Circuits',
    badge: 'Foundations · Linear algebra',
    description: 'Master state vectors, Dirac notation, unitary gates, and multi-qubit circuits.',
    tabs: ['mathsconcept', 'qubit', 'gates', 'circuit', 'bellstates', 'noise'],
    lessonIds: ['maths-complex', 'maths-vectors', 'maths-matrices', 'maths-statevector', 'maths-dirac', 'maths-tensor', 'gates', 'circuit', 'bellstates', 'noise'],
  },
  {
    id: 'algorithms',
    name: 'Protocols & Algorithms',
    badge: 'Intermediate · Applications',
    description: 'Combine entanglement and interference into Bell tests, teleportation, BB84 cryptography, error correction, and Grover search.',
    tabs: ['bellstates', 'chsh', 'beamsplitter', 'sterngerlach', 'teleport', 'superdense', 'bb84', 'qec', 'grover'],
    lessonIds: ['bellstates', 'chsh', 'beamsplitter', 'sterngerlach', 'teleport', 'superdense', 'bb84', 'qec', 'grover'],
  },
];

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
      explanation: 'Energy relaxation (T₁) itself disrupts phase coherence, imposing the fundamental quantum limit T₂ ≤ 2·T₁.',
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
export const TOTAL_LAB_MISSIONS = 28;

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
