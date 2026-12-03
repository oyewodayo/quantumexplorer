// Wikipedia-style automatic cross-linking between Quantum Explorer concepts.
// Safely scans HTML text nodes (skipping tags, existing <a> links, and KaTeX
// .math-tex spans) and links the first occurrence of each referenced concept
// in blue to /concepts/<slug>.

import { ALL_CONCEPTS, conceptPath, getConceptBySlug } from './conceptsData.ts';

interface LinkRule {
  phrase: string;
  slug: string;
}

/** Curated domain aliases mapped to their canonical concept slugs. */
const EXTRA_ALIASES: Array<[string, string]> = [
  ['superpositions', 'superposition'],
  ['superposition', 'superposition'],
  ['wave–particle duality', 'wave-particle-duality'],
  ['wave-particle duality', 'wave-particle-duality'],
  ['quantum states', 'quantum-state'],
  ['quantum state', 'quantum-state'],
  ['wavefunctions', 'quantum-state'],
  ['wavefunction', 'quantum-state'],
  ['Born rule', 'the-born-rule'],
  ['wavefunction collapse', 'wavefunction-collapse'],
  ['state-vector reduction', 'wavefunction-collapse'],
  ['Heisenberg uncertainty principle', 'heisenberg-uncertainty-principle'],
  ['uncertainty principle', 'heisenberg-uncertainty-principle'],
  ['Heisenberg uncertainty', 'heisenberg-uncertainty-principle'],
  ['quantum entanglement', 'quantum-entanglement'],
  ['entanglement', 'quantum-entanglement'],
  ['quantum interference', 'quantum-interference'],
  ['destructive interference', 'quantum-interference'],
  ['constructive interference', 'quantum-interference'],
  ['interference', 'quantum-interference'],
  ['quantum tunneling', 'quantum-tunneling'],
  ['tunneling', 'quantum-tunneling'],
  ['quantum decoherence', 'decoherence'],
  ['decoherence', 'decoherence'],
  ['Schrödinger equation', 'schrodinger-equation'],
  ["Bell's theorem", 'bells-theorem-and-epr-paradox'],
  ['Bell inequalities', 'bells-theorem-and-epr-paradox'],
  ['Bell inequality', 'bells-theorem-and-epr-paradox'],
  ['Bell-inequality', 'bells-theorem-and-epr-paradox'],
  ['quantum Zeno effect', 'quantum-zeno-effect'],
  ['Hilbert spaces', 'hilbert-space'],
  ['Hilbert space', 'hilbert-space'],
  ['linear operators', 'linear-operators'],
  ['linear operator', 'linear-operators'],
  ['Hermitian operators', 'observable'],
  ['Hermitian operator', 'observable'],
  ['observables', 'observable'],
  ['observable', 'observable'],
  ['eigenstates', 'eigenstates-and-eigenvalues'],
  ['eigenstate', 'eigenstates-and-eigenvalues'],
  ['eigenvalues', 'eigenstates-and-eigenvalues'],
  ['eigenvalue', 'eigenstates-and-eigenvalues'],
  ['expectation values', 'expectation-value'],
  ['expectation value', 'expectation-value'],
  ['probability amplitudes', 'probability-amplitudes'],
  ['probability amplitude', 'probability-amplitudes'],
  ['global phase', 'global-phase-vs-relative-phase'],
  ['relative phases', 'global-phase-vs-relative-phase'],
  ['relative phase', 'global-phase-vs-relative-phase'],
  ['electron spin', 'spin'],
  ['intrinsic spin', 'spin'],
  ['spin-½', 'spin'],
  ['spin states', 'spin'],
  ['Pauli exclusion principle', 'pauli-exclusion-principle'],
  ['identical particles', 'identical-particles'],
  ['identical fermions', 'identical-particles'],
  ['bosons', 'bosons-and-fermions'],
  ['boson', 'bosons-and-fermions'],
  ['fermions', 'bosons-and-fermions'],
  ['fermion', 'bosons-and-fermions'],
  ['density matrices', 'density-matrix'],
  ['density matrix', 'density-matrix'],
  ['density operator', 'density-matrix'],
  ['reduced density matrix', 'density-matrix'],
  ['mixed states', 'mixed-states'],
  ['mixed state', 'mixed-states'],
  ['maximally mixed', 'mixed-states'],
  ['measurement bases', 'measurement-basis'],
  ['measurement basis', 'measurement-basis'],
  ['Stern–Gerlach experiment', 'stern-gerlach-experiment'],
  ['Stern–Gerlach', 'stern-gerlach-experiment'],
  ['EPR paradox', 'epr-paradox'],
  ['Bloch sphere', 'bloch-sphere'],
  ['Bloch vector', 'bloch-sphere'],
  ['Bloch vectors', 'bloch-sphere'],
  ['Bloch ball', 'bloch-sphere'],
  ['quantum logic gates', 'quantum-gate'],
  ['quantum logic gate', 'quantum-gate'],
  ['quantum gates', 'quantum-gate'],
  ['quantum gate', 'quantum-gate'],
  ['unitarity', 'unitarity-and-reversibility'],
  ['unitary evolution', 'unitarity-and-reversibility'],
  ['quantum circuits', 'quantum-circuit'],
  ['quantum circuit', 'quantum-circuit'],
  ['Bell states', 'bell-states-and-ghz-states'],
  ['Bell state', 'bell-states-and-ghz-states'],
  ['Bell pairs', 'bell-states-and-ghz-states'],
  ['Bell pair', 'bell-states-and-ghz-states'],
  ['GHZ states', 'bell-states-and-ghz-states'],
  ['GHZ state', 'bell-states-and-ghz-states'],
  ['no-cloning theorem', 'no-cloning-theorem'],
  ['no-cloning', 'no-cloning-theorem'],
  ['quantum algorithms', 'quantum-algorithms'],
  ['quantum algorithm', 'quantum-algorithms'],
  ['quantum error correction', 'quantum-error-correction'],
  ['quantum error-correcting', 'quantum-error-correction'],
  ['QEC', 'quantum-error-correction'],
  ['quantum supremacy', 'quantum-supremacy-advantage'],
  ['quantum advantage', 'quantum-supremacy-advantage'],
  ['quantum teleportation', 'quantum-teleportation'],
  ['teleportation', 'quantum-teleportation'],
  ['quantum key distribution', 'quantum-cryptography-qkd'],
  ['quantum cryptography', 'quantum-cryptography-qkd'],
  ['BB84', 'quantum-cryptography-qkd'],
  ['QKD', 'quantum-cryptography-qkd'],
  ['Quantum Fourier Transform', 'quantum-fourier-transform'],
  ['QFT', 'quantum-fourier-transform'],
  ['tensor product', 'tensor-product'],
  ['tensor-product', 'tensor-product'],
  ['multi-qubit states', 'multi-qubit-states'],
  ['multi-qubit state', 'multi-qubit-states'],
  ['controlled gates', 'controlled-gates'],
  ['controlled gate', 'controlled-gates'],
  ['CNOT', 'controlled-gates'],
  ['SWAP gates', 'swap-gate'],
  ['SWAP gate', 'swap-gate'],
  ['universal gate sets', 'universal-gate-sets'],
  ['universal gate set', 'universal-gate-sets'],
  ['quantum parallelism', 'quantum-parallelism'],
  ['quantum oracle', 'oracle'],
  ['phase oracle', 'oracle'],
  ['ancilla qubits', 'ancilla-qubits'],
  ['ancilla qubit', 'ancilla-qubits'],
  ['syndrome ancillas', 'ancilla-qubits'],
  ['quantum measurement', 'quantum-measurement'],
  ['projective measurement', 'quantum-measurement'],
  ['mid-circuit measurement', 'mid-circuit-measurement'],
  ['classical feedforward', 'classical-feedforward'],
  ['feedforward', 'classical-feedforward'],
  ['quantum information', 'quantum-information'],
  ['quantum channels', 'quantum-channel'],
  ['quantum channel', 'quantum-channel'],
  ['CPTP', 'quantum-channel'],
  ['gate fidelity', 'fidelity'],
  ['state fidelity', 'fidelity'],
  ['trace distance', 'trace-distance'],
  ['entanglement entropy', 'entanglement-entropy'],
  ['quantum state tomography', 'quantum-state-tomography'],
  ['state tomography', 'quantum-state-tomography'],
  ['process tomography', 'process-tomography'],
  ['variational quantum algorithms', 'variational-quantum-algorithms-vqe-qaoa'],
  ['variational algorithms', 'variational-quantum-algorithms-vqe-qaoa'],
  ['VQE', 'variational-quantum-algorithms-vqe-qaoa'],
  ['QAOA', 'variational-quantum-algorithms-vqe-qaoa'],
  ['NISQ', 'nisq-computing'],
  ['fault-tolerant quantum computing', 'fault-tolerant-quantum-computing'],
  ['fault-tolerant', 'fault-tolerant-quantum-computing'],
  ['FTQC', 'fault-tolerant-quantum-computing'],
  ['surface codes', 'surface-code'],
  ['surface code', 'surface-code'],
  ['logical qubits', 'logical-vs-physical-qubits'],
  ['logical qubit', 'logical-vs-physical-qubits'],
  ['physical qubits', 'logical-vs-physical-qubits'],
  ['physical qubit', 'logical-vs-physical-qubits'],
  ['magic-state distillation', 'magic-state-distillation'],
  ['magic state distillation', 'magic-state-distillation'],
  ['magic-state injection', 'magic-state-distillation'],
  ['magic state injection', 'magic-state-distillation'],
  ['magic-state cultivation', 'magic-state-distillation'],
  ['magic state cultivation', 'magic-state-distillation'],
  ['gate teleportation', 'magic-state-distillation'],
  ['magic states', 'magic-states'],
  ['magic state', 'magic-states'],
  ['Hamiltonian simulation', 'hamiltonian-simulation'],
  ['Quantum Phase Estimation', 'quantum-phase-estimation'],
  ['QPE', 'quantum-phase-estimation'],
  ['Adiabatic Quantum Computing', 'adiabatic-quantum-computing'],
  ['AQC', 'adiabatic-quantum-computing'],
  ['Measurement-Based Quantum Computing', 'measurement-based-quantum-computing'],
  ['MBQC', 'measurement-based-quantum-computing'],
  ['amplitude damping', 'amplitude-damping-t1'],
  ['energy relaxation', 'amplitude-damping-t1'],
  ['thermal excitation', 'thermal-excitation'],
  ['pure dephasing', 'pure-dephasing-t2'],
  ['inhomogeneous dephasing', 'inhomogeneous-dephasing-t2-star'],
  ['Hahn spin echo', 'hahn-spin-echo-cpmg'],
  ['Hahn echo', 'hahn-spin-echo-cpmg'],
  ['spin-echo', 'hahn-spin-echo-cpmg'],
  ['spin echo', 'hahn-spin-echo-cpmg'],
  ['dynamical decoupling', 'hahn-spin-echo-cpmg'],
  ['CPMG', 'hahn-spin-echo-cpmg'],
  ['Rabi oscillations', 'rabi-oscillations-and-hamiltonian-control'],
  ['Rabi frequency', 'rabi-oscillations-and-hamiltonian-control'],
  ['sweet spots', 'sweet-spots'],
  ['sweet spot', 'sweet-spots'],
  ['subspace leakage', 'subspace-leakage'],
  ['computational subspace leakage', 'subspace-leakage'],
  ['anharmonicity', 'anharmonicity-and-drag'],
  ['DRAG', 'anharmonicity-and-drag'],
  ['Pauli Spin Blockade', 'pauli-spin-blockade'],
  ['Coulomb blockade', 'pauli-spin-blockade'],
  ['PSB', 'pauli-spin-blockade'],
  ['Leakage Reduction Units', 'leakage-reduction-units'],
  ['Leakage Reduction Unit', 'leakage-reduction-units'],
  ['LRUs', 'leakage-reduction-units'],
  ['Kraus operators', 'kraus-operators'],
  ['Kraus operator', 'kraus-operators'],
  ['operator-sum representation', 'kraus-operators'],
  ['error discretization', 'error-discretization'],
  ['discretization of quantum errors', 'error-discretization'],
  ['Knill–Laflamme conditions', 'knill-laflamme-conditions'],
  ['Knill–Laflamme condition', 'knill-laflamme-conditions'],
  ['Knill–Laflamme', 'knill-laflamme-conditions'],
  ['Knill-Laflamme', 'knill-laflamme-conditions'],
  ['stabilizer formalism', 'stabilizer-formalism'],
  ['stabilizer codes', 'stabilizer-formalism'],
  ['stabilizer code', 'stabilizer-formalism'],
  ['Pauli group', 'stabilizer-formalism'],
  ['syndrome extraction', 'syndrome-extraction-and-decoding'],
  ['error syndrome', 'syndrome-extraction-and-decoding'],
  ['error syndromes', 'syndrome-extraction-and-decoding'],
  ['Minimum-Weight Perfect Matching', 'syndrome-extraction-and-decoding'],
  ['MWPM', 'syndrome-extraction-and-decoding'],
  ['Pauli frame', 'syndrome-extraction-and-decoding'],
  ['CSS codes', 'css-codes'],
  ['CSS code', 'css-codes'],
  ['Steane code', 'css-codes'],
  ['Shor code', 'css-codes'],
  ['code distance', 'code-distance'],
  ['transversal gates', 'transversal-gates'],
  ['transversal gate', 'transversal-gates'],
  ['bitwise gates', 'transversal-gates'],
  ['bitwise gate', 'transversal-gates'],
  ['bitwise CNOT', 'transversal-gates'],
  ['Eastin–Knill theorem', 'eastin-knill-theorem'],
  ['Eastin-Knill theorem', 'eastin-knill-theorem'],
  ['Eastin–Knill', 'eastin-knill-theorem'],
  ['Threshold Theorem', 'threshold-theorem'],
  ['error threshold', 'threshold-theorem'],
  ['below-threshold', 'threshold-theorem'],
  ['qLDPC codes', 'quantum-ldpc-codes'],
  ['qLDPC', 'quantum-ldpc-codes'],
  ['Quantum LDPC', 'quantum-ldpc-codes'],
  ['repetition code', 'quantum-repetition-code'],
  ['3-qubit repetition code', 'quantum-repetition-code'],
  ['3-qubit bit-flip code', 'quantum-repetition-code'],
  ['phase-flip code', 'quantum-repetition-code'],
  ['Quantum Hamming Bound', 'five-qubit-code-and-hamming-bound'],
  ['5-qubit code', 'five-qubit-code-and-hamming-bound'],
  ['[[5, 1, 3]]', 'five-qubit-code-and-hamming-bound'],
  ['degenerate codes', 'degenerate-quantum-codes'],
  ['degenerate QEC', 'degenerate-quantum-codes'],
  ['non-degenerate codes', 'degenerate-quantum-codes'],
  ['Clifford group', 'clifford-group-and-gottesman-knill'],
  ['Gottesman–Knill theorem', 'clifford-group-and-gottesman-knill'],
  ['Gottesman–Knill', 'clifford-group-and-gottesman-knill'],
  ['Clifford gates', 'clifford-group-and-gottesman-knill'],
  ['hook errors', 'hook-errors'],
  ['hook error', 'hook-errors'],
  ['flag-qubit', 'hook-errors'],
  ['code switching', 'code-switching-and-gauge-fixing'],
  ['gauge fixing', 'code-switching-and-gauge-fixing'],
  ['3D gauge color codes', 'code-switching-and-gauge-fixing'],
  ['subsystem code', 'code-switching-and-gauge-fixing'],
  ['circuit-level threshold', 'qec-noise-models-and-thresholds'],
  ['code-capacity', 'qec-noise-models-and-thresholds'],
  ['phenomenological noise', 'qec-noise-models-and-thresholds'],
  ['homological equivalence', 'spacetime-syndrome-graphs-and-homological-equivalence'],
  ['space-time detection events', 'spacetime-syndrome-graphs-and-homological-equivalence'],
  ['Union-Find', 'real-time-qec-decoders'],
  ['AlphaQubit', 'real-time-qec-decoders'],
  ['real-time decoding', 'real-time-qec-decoders'],
  ['coherent errors', 'coherent-vs-stochastic-errors'],
  ['coherent over-rotations', 'coherent-vs-stochastic-errors'],
  ['Pauli twirling', 'coherent-vs-stochastic-errors'],
  ['randomized compiling', 'coherent-vs-stochastic-errors'],
  ['XZZX surface code', 'biased-noise-and-bosonic-codes'],
  ['XZZX', 'biased-noise-and-bosonic-codes'],
  ['bosonic codes', 'biased-noise-and-bosonic-codes'],
  ['GKP', 'biased-noise-and-bosonic-codes'],
  ['Schrödinger cat codes', 'biased-noise-and-bosonic-codes'],
  ['qubits', 'qubit'],
  ['qubit', 'qubit'],
];

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Build deduplicated, longest-first rules verified against ALL_CONCEPTS.
const LINK_RULES: LinkRule[] = (() => {
  const map = new Map<string, LinkRule>();

  // 1. Prefer aliases colocated directly on ConceptDef entries (scalable content model).
  for (const c of ALL_CONCEPTS) {
    if (!c.aliases) continue;
    for (const phrase of c.aliases) {
      const trimmed = phrase.trim();
      if (!trimmed) continue;
      const key = trimmed.toLowerCase();
      if (!map.has(key)) map.set(key, { phrase: trimmed, slug: c.slug });
    }
  }

  // 2. Fallback to curated global aliases.
  for (const [phrase, slug] of EXTRA_ALIASES) {
    if (!getConceptBySlug(slug)) continue;
    const key = phrase.toLowerCase();
    if (!map.has(key)) map.set(key, { phrase, slug });
  }

  // 3. Also include every canonical titleDefault (skipping very short generic 1-word titles already handled above)
  for (const c of ALL_CONCEPTS) {
    const clean = c.titleDefault.replace(/\s*\([^)]*\)\s*/g, '').trim();
    if (clean.length >= 4 && !map.has(clean.toLowerCase())) {
      map.set(clean.toLowerCase(), { phrase: clean, slug: c.slug });
    }
  }

  return Array.from(map.values()).sort((a, b) => b.phrase.length - a.phrase.length);
})();

const PHRASE_TO_SLUG = new Map<string, string>(
  LINK_RULES.map((r) => [r.phrase.toLowerCase(), r.slug])
);

// Acronyms require exact case matching so common words like 'drag' never misfire.
const CASE_SENSITIVE_EXACT = new Map<string, string>(
  [
    'QFT', 'QPE', 'PSB', 'CPMG', 'DRAG', 'CNOT', 'QKD', 'QEC',
    'VQE', 'QAOA', 'NISQ', 'FTQC', 'MBQC', 'AQC', 'CPTP', 'BB84', 'LRUs', 'EPR', 'MWPM', 'qLDPC', 'XZZX', 'GKP',
  ].map((s) => [s.toLowerCase(), s])
);

const MASTER_LINK_REGEX = new RegExp(
  `(?<![A-Za-z0-9_\\-])(${LINK_RULES.map((r) => escapeRegex(r.phrase)).join('|')})(?![A-Za-z0-9_\\-])`,
  'gi'
);

/**
 * Transforms an HTML string by turning the first mention of other Quantum Explorer
 * concepts into Wikipedia-style blue links (`/concepts/<slug>`).
 *
 * - Never links `currentSlug` to itself.
 * - Links each target slug at most once across a shared `alreadyLinked` set (Wikipedia MOS:OVERLINK).
 * - Never touches HTML tags, existing `<a>` elements, or KaTeX `.math-tex` spans.
 */
export function linkifyConceptsHtml(
  html: string,
  currentSlug: string,
  alreadyLinked: Set<string> = new Set()
): string {
  // Split HTML into tags and text segments
  const tokens = html.split(/(<[^>]+>)/g);
  let insideAnchor = 0;
  let insideMathSpan = 0;
  const openSpanIsMath: boolean[] = [];

  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];
    if (!tok) continue;

    if (tok.startsWith('<')) {
      const lower = tok.toLowerCase();
      if (lower.startsWith('<a ') || lower === '<a>') {
        insideAnchor++;
      } else if (lower.startsWith('</a')) {
        insideAnchor = Math.max(0, insideAnchor - 1);
      } else if (lower.startsWith('<span')) {
        const isMath = /class=["'][^"']*(?:math-tex|katex)/i.test(tok);
        openSpanIsMath.push(isMath);
        if (isMath) insideMathSpan++;
      } else if (lower.startsWith('</span')) {
        const popped = openSpanIsMath.pop();
        if (popped) insideMathSpan = Math.max(0, insideMathSpan - 1);
      }
      continue;
    }

    if (insideAnchor > 0 || insideMathSpan > 0) continue;

    tokens[i] = tok.replace(MASTER_LINK_REGEX, (match) => {
      const lowerMatch = match.toLowerCase();
      const requiredExact = CASE_SENSITIVE_EXACT.get(lowerMatch);
      if (requiredExact && match !== requiredExact) return match;

      const targetSlug = PHRASE_TO_SLUG.get(lowerMatch);
      if (!targetSlug || targetSlug === currentSlug || alreadyLinked.has(targetSlug)) {
        return match;
      }

      const target = getConceptBySlug(targetSlug);
      if (!target) return match;

      alreadyLinked.add(targetSlug);
      return `<a href="${conceptPath(targetSlug)}" class="concept-wiki-link" data-concept-slug="${targetSlug}">${match}</a>`;
    });
  }

  return tokens.join('');
}
