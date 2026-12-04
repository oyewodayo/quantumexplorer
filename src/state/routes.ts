export const SITE_URL = 'https://quantumexplorer.co';

export interface RouteMeta {
  tab: string;
  slug: string;
  title: string;
  description: string;
  lessonIds: string[];
}

export const HOME_META = {
  slug: '',
  title: 'Quantum Explorer · Learn Quantum Computing Interactively',
  description:
    'Free interactive platform for learning quantum computing and quantum mechanics: Bloch sphere, qubits, quantum gates, circuits, entanglement, teleportation, Grover search and more.',
};

export const ROUTES: RouteMeta[] = [
  {
    tab: 'introduction',
    slug: 'introduction',
    title: 'Introduction to Quantum Computing · Quantum Explorer',
    description:
      'Start your quantum computing journey with interactive explanations of how quantum mechanics powers qubits, superposition, entanglement, and quantum algorithms.',
    lessonIds: [],
  },
  {
    tab: 'important-concepts',
    slug: 'concepts',
    title: 'Quantum Concepts Glossary · Quantum Explorer',
    description:
      'Explore 80+ essential quantum mechanics, quantum computing, and physical qubit hardware concepts—each with dedicated pages and interactive simulations.',
    lessonIds: [],
  },
  {
    tab: 'qubit',
    slug: 'qubits-and-bloch-sphere',
    title: 'Bits, Qubits & the Bloch Sphere Simulator · Quantum Explorer',
    description:
      'Compare classical bits with quantum qubits on an interactive 3D Bloch sphere. Drag states, adjust θ and φ angles, and explore 1, 2, and 3-qubit systems.',
    lessonIds: ['qubit'],
  },
  {
    tab: 'mathsconcept',
    slug: 'quantum-math',
    title: 'Quantum Computing Math: Complex Numbers, Vectors & Dirac Notation · Quantum Explorer',
    description:
      'Interactive visual guide to the mathematics of quantum computing: complex numbers, state vectors, unitary matrices, Dirac bra-ket notation, and tensor products.',
    lessonIds: ['maths-complex', 'maths-vectors', 'maths-matrices', 'maths-statevector', 'maths-dirac', 'maths-tensor'],
  },
  {
    tab: 'gates',
    slug: 'quantum-gates',
    title: 'Quantum Gates Simulator (H, X, Y, Z, S, T, Rx, Ry, Rz) · Quantum Explorer',
    description:
      'Apply Hadamard, Pauli-X/Y/Z, S, T, and rotation gates to a live Bloch sphere, inspect unitary matrices, and compare classical vs. quantum logic gates.',
    lessonIds: ['gates'],
  },
  {
    tab: 'circuit',
    slug: 'quantum-circuits',
    title: 'Interactive Quantum Circuit Builder (1–12 Qubits) · Quantum Explorer',
    description:
      'Build and simulate 1-to-12 qubit quantum circuits with Hadamard, Pauli, phase, CNOT, and Toffoli gates, OpenQASM 2.0 import/export, and exact density-matrix noise.',
    lessonIds: ['circuit'],
  },
  {
    tab: 'measure',
    slug: 'quantum-measurement',
    title: 'Quantum Measurement & Wavefunction Collapse Simulator · Quantum Explorer',
    description:
      'Experiment with quantum measurement, Born-rule probabilities, repeated sampling statistics, and irreversible wavefunction collapse.',
    lessonIds: ['measure'],
  },
  {
    tab: 'entangle',
    slug: 'quantum-entanglement',
    title: 'Quantum Entanglement Simulator · Quantum Explorer',
    description:
      'Explore quantum entanglement interactively: entangle two qubits, measure one, and observe instantaneous correlations that classical bits cannot replicate.',
    lessonIds: ['entangle'],
  },
  {
    tab: 'bellstates',
    slug: 'bell-states',
    title: 'Bell States Simulator (Φ⁺, Φ⁻, Ψ⁺, Ψ⁻) · Quantum Explorer',
    description:
      'Construct and measure all four maximally entangled Bell states using Hadamard and CNOT circuits, and see how relative phase distinguishes Φ⁺, Φ⁻, Ψ⁺, and Ψ⁻.',
    lessonIds: ['bellstates'],
  },
  {
    tab: 'tunnel',
    slug: 'quantum-tunneling',
    title: 'Quantum Tunneling Wavepacket Simulator · Quantum Explorer',
    description:
      'Watch a real-time Schrödinger wavepacket encounter a potential energy barrier. Adjust barrier height and width to observe reflection and quantum tunneling.',
    lessonIds: ['tunnel'],
  },
  {
    tab: 'interference',
    slug: 'double-slit-interference',
    title: 'Double-Slit Quantum Interference Simulator · Quantum Explorer',
    description:
      'Simulate the double-slit experiment particle by particle. Toggle single-slit, double-slit, and which-path detectors to see interference fringes appear and vanish.',
    lessonIds: ['interference'],
  },
  {
    tab: 'beamsplitter',
    slug: 'beam-splitter',
    title: 'Quantum Beam Splitter & Single-Photon Simulator · Quantum Explorer',
    description:
      'Fire single photons at a 50/50 beam splitter and Mach–Zehnder interferometer to see quantum randomness and wave-particle duality in action.',
    lessonIds: ['beamsplitter'],
  },
  {
    tab: 'sterngerlach',
    slug: 'stern-gerlach',
    title: 'Stern–Gerlach Experiment Simulator · Quantum Explorer',
    description:
      'Send silver atoms through inhomogeneous magnetic fields in the Stern–Gerlach simulator to observe spin quantization and sequential measurement collapse.',
    lessonIds: ['sterngerlach'],
  },
  {
    tab: 'teleport',
    slug: 'quantum-teleportation',
    title: 'Quantum Teleportation Protocol Simulator · Quantum Explorer',
    description:
      'Step through the quantum teleportation protocol: prepare Alice’s unknown qubit state, perform a Bell measurement, send two classical bits, and reconstruct the state at Bob.',
    lessonIds: ['teleport'],
  },
  {
    tab: 'superdense',
    slug: 'superdense-coding',
    title: 'Superdense Coding Protocol Simulator · Quantum Explorer',
    description:
      'Transmit two classical bits using a single qubit and a shared entangled Bell pair in this interactive superdense coding simulator.',
    lessonIds: ['superdense'],
  },
  {
    tab: 'noise',
    slug: 'noise-and-decoherence',
    title: 'Quantum Noise & Decoherence (T₁/T₂/T₂*/Leakage) Simulator · Quantum Explorer',
    description:
      'Visualize how all five single-qubit noise mechanisms (T₁, p_th, T_φ/T₂, T₂* with Hahn echo, and subspace leakage) shrink a qubit’s Bloch vector inward.',
    lessonIds: ['noise'],
  },
  {
    tab: 'ramsey',
    slug: 'ramsey-and-dynamical-decoupling',
    title: 'Ensemble Ramsey & Dynamical Decoupling (Hahn Echo / CPMG) · Quantum Explorer',
    description:
      'Watch 21 detuned qubit shots fan out under inhomogeneous T₂* dephasing and snap back into coherence under Hahn spin echo and CPMG π-pulse trains.',
    lessonIds: ['ramsey'],
  },
  {
    tab: 'sweetspot',
    slug: 'rabi-control-and-sweet-spots',
    title: 'Rabi Hamiltonian Control & Sweet-Spot Engineering · Quantum Explorer',
    description:
      'Drive resonant Rabi oscillations on the Bloch sphere and tune physical qubits to first-order charge-noise sweet spots (∂ω_q/∂δ = 0).',
    lessonIds: ['sweetspot'],
  },
  {
    tab: 'transmon',
    slug: 'transmon-leakage-and-drag',
    title: '3-Level Transmon & DRAG Leakage Simulator · Quantum Explorer',
    description:
      'Simulate a 3-level anharmonic superconducting transmon under fast Gaussian pulses and watch DRAG quadrature shaping carve a spectral notch to suppress |2⟩ leakage.',
    lessonIds: ['transmon'],
  },
  {
    tab: 'spinblockade',
    slug: 'pauli-spin-blockade',
    title: 'Quantum Dot Stability & Pauli Spin Blockade Readout · Quantum Explorer',
    description:
      'Interact with a 2D double quantum dot honeycomb charge stability diagram and demonstrate spin-to-charge Pauli spin blockade readout from 0.1 K to 5 K.',
    lessonIds: ['spinblockade'],
  },
  {
    tab: 'rydberg',
    slug: 'rydberg-atom-arrays',
    title: 'Neutral-Atom / Rydberg Array & Optical Tweezer Simulator · Quantum Explorer',
    description:
      'Simulate van der Waals Rydberg blockade (C₆/R⁶), native two-qubit CZ gates vs. blockade failure beyond R_b, and reconfigurable optical tweezer transversal zones.',
    lessonIds: [],
  },
  {
    tab: 'grover',
    slug: 'grovers-search',
    title: "Grover's Quantum Search Algorithm Simulator · Quantum Explorer",
    description:
      "Simulate Grover's amplitude amplification algorithm for N=4 and N=8 items. Watch the oracle flip phase and the diffusion operator boost the marked state.",
    lessonIds: ['grover'],
  },
  {
    tab: 'algorithms',
    slug: 'qft-qpe-and-vqe',
    title: 'QFT, Quantum Phase Estimation (QPE) & 2-Qubit VQE Lab · Quantum Explorer',
    description:
      'Step through controlled-U^{2^k} phase kickback and inverse QFT readout, and explore a 2-qubit H₂ VQE energy landscape with parameter-shift gradient descent and noise plateaus.',
    lessonIds: [],
  },
  {
    tab: 'chsh',
    slug: 'bell-inequality',
    title: 'CHSH Bell Inequality Experiment Simulator · Quantum Explorer',
    description:
      'Rotate measurement angles on entangled pairs to test Bell’s inequality and break the classical S ≤ 2 limit up to Tsirelson’s quantum bound 2√2.',
    lessonIds: ['chsh'],
  },
  {
    tab: 'bb84',
    slug: 'quantum-cryptography-bb84',
    title: 'BB84 Quantum Key Distribution (QKD) Simulator · Quantum Explorer',
    description:
      'Simulate the BB84 quantum cryptography protocol with Alice, Bob, and Eve to see how basis sifting and the No-Cloning Theorem expose eavesdroppers via QBER.',
    lessonIds: ['bb84'],
  },
  {
    tab: 'qec',
    slug: 'quantum-error-correction',
    title: 'Quantum Error Correction (3-Qubit Bit-Flip Code) · Quantum Explorer',
    description:
      'Encode a logical superposition across 3 physical qubits, inject bit-flip noise, measure non-destructive parity syndromes, and recover 100% fidelity.',
    lessonIds: ['qec'],
  },
  {
    tab: 'classroom',
    slug: 'classroom',
    title: 'Quantum Classroom, Problem Sets & Auto-Grader · Quantum Explorer',
    description:
      'Create shareable quantum circuit problem sets, solve constrained challenges with live exact statevector verification, and bulk auto-grade student OpenQASM submissions with Canvas/Moodle CSV export.',
    lessonIds: [],
  },
];

const ROUTE_BY_TAB = new Map(ROUTES.map((r) => [r.tab, r]));
const ROUTE_BY_SLUG = new Map(ROUTES.map((r) => [r.slug, r]));

export function getRouteByTab(tab: string): RouteMeta | undefined {
  return ROUTE_BY_TAB.get(tab);
}

export function getRouteByPath(pathname: string): RouteMeta | undefined {
  const clean = pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
  if (!clean) return undefined;
  if (clean === 'important-concepts' || clean === 'concepts' || clean.startsWith('concepts/')) {
    return ROUTE_BY_TAB.get('important-concepts');
  }
  return ROUTE_BY_SLUG.get(clean) ?? ROUTE_BY_TAB.get(clean);
}

/** Extracts the concept slug from `/concepts/<slug>`, or null otherwise. */
export function getConceptSlugFromPath(pathname: string): string | null {
  const clean = pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
  if (!clean.startsWith('concepts/')) return null;
  const slug = clean.slice('concepts/'.length).split('/')[0];
  return slug || null;
}

export function tabToPath(tab: string): string {
  const route = ROUTE_BY_TAB.get(tab);
  return route ? `/${route.slug}` : '/';
}
