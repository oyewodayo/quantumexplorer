// Single source of truth for all Quantum Explorer concepts (/concepts and /concepts/<slug>).
// Consumed by ImportantConceptsTab.tsx, GlobalSearch.tsx, and scripts/prerender.ts.

export interface ConceptDef {
  slug: string;
  titleKey: string;
  titleDefault: string;
  /** Formal, encyclopedic definition stated clearly before any explanation. */
  definition: string;
  /** Canonical LaTeX expression rendered in display mode when applicable. */
  formula?: string;
  bodyKey: string;
  /** Detailed physical explanation, historical/experimental context, and practical significance. */
  bodyDefault: string;
  /** Concise, structured takeaways displayed on the standalone concept page. */
  keyPoints: string[];
  isHtml?: boolean;
  simTab?: string;
  simLabel?: string;
}

export interface ConceptGroup {
  groupKey: string;
  groupDefault: string;
  concepts: ConceptDef[];
}

export interface ConceptEntry extends ConceptDef {
  groupKey: string;
  groupDefault: string;
  index: number;
}

export const CONCEPT_GROUPS: ConceptGroup[] = [
  {
    groupKey: 'concepts.mechanicsGroupTitle',
    groupDefault: 'Quantum Mechanics Fundamentals',
    concepts: [
      {
        titleKey: 'concepts.superpositionTitle',
        slug: 'superposition',
        titleDefault: 'Superposition',
        definition:
          'Quantum superposition is a fundamental principle of quantum mechanics stating that any linear combination of two or more valid quantum states of a physical system is itself a valid quantum state of that system.',
        formula: '|\\psi\\rangle = \\sum_k c_k |\\phi_k\\rangle, \\qquad \\sum_k |c_k|^2 = 1',
        bodyKey: 'concepts.superpositionBody',
        bodyDefault:
          'Mathematically, superposition follows directly from the linearity of the Schrödinger equation and the vector-space structure of Hilbert space. For a two-level system (qubit) with orthonormal basis states |0⟩ and |1⟩, any normalized combination |ψ⟩ = α|0⟩ + β|1⟩ with complex amplitudes α, β represents a single, definite physical state—not classical ignorance about whether the system is secretly 0 or 1. Unlike a classical probability mixture, the components of a superposition carry relative complex phases that can interfere constructively or destructively in subsequent measurements or gate operations.',
        keyPoints: [
          'Superposition is a property of linear vector spaces: any valid state can be decomposed as a superposition in another basis.',
          'Complex probability amplitudes—not real probabilities—add together, enabling quantum interference.',
          'A projective measurement yields only one eigenstate of the measured observable with probability given by the Born rule.',
        ],
        simTab: 'qubit',
        simLabel: 'Bits & Qubits',
      },
      {
        titleKey: 'concepts.waveParticleTitle',
        slug: 'wave-particle-duality',
        titleDefault: 'Wave–Particle Duality',
        definition:
          'Wave–particle duality is the principle in quantum mechanics that fundamental physical entities—such as photons, electrons, atoms, and larger molecules—exhibit wave-like properties (interference and diffraction) or particle-like properties (localized detection and discrete energy exchange) depending on the experimental arrangement.',
        formula: 'E = h\\nu = \\hbar\\omega, \\qquad \\lambda = \\frac{h}{p}',
        bodyKey: 'concepts.waveParticleBody',
        bodyDefault:
          'Wave–particle duality expresses the inability of classical concepts like "point particle" or "continuous wave" to fully describe quantum objects. During the 19th century, Thomas Young\'s double-slit experiment (1801) established the wave nature of light through interference fringes, whereas Max Planck (1900) and Albert Einstein (1905, photoelectric effect) showed that electromagnetic energy is emitted and absorbed in discrete quanta called photons of energy E = hν. Conversely, Louis de Broglie (1924) proposed that matter carries a wavelength λ = h/p, confirmed experimentally by Clinton Davisson, Lester Germer, and George Paget Thomson (1927) via electron diffraction from crystals. In modern quantum mechanics, a quantum object is neither a classical wave nor a classical particle: it evolves deterministically as a complex wavefunction (producing interference when paths are indistinguishable) and registers as a single localized event upon measurement.',
        keyPoints: [
          'Light exhibits wave interference (Young, 1801) and particle quanta (Einstein, 1905, photoelectric effect).',
          'Matter exhibits de Broglie wavelength λ = h/p, demonstrated by electron diffraction (Davisson–Germer, 1927) and single-electron double-slit experiments.',
          'Complementarity (Niels Bohr): acquiring which-path (particle) information unavoidably suppresses interference (wave) fringes.',
        ],
        simTab: 'beamsplitter',
        simLabel: 'Beam Splitter',
      },
      {
        titleKey: 'concepts.quantumStateTitle',
        slug: 'quantum-state',
        titleDefault: 'Quantum State (Wavefunction)',
        definition:
          'A quantum state is a mathematical object—represented by a unit vector |ψ⟩ (pure state) or a density operator ρ (general mixed state) on a Hilbert space—that encapsulates the complete statistical information needed to predict the outcome probabilities of every possible measurement on a physical system.',
        formula: '|\\psi\\rangle = \\alpha|0\\rangle + \\beta|1\\rangle \\in \\mathcal{H}, \\qquad \\langle\\psi|\\psi\\rangle = 1',
        bodyKey: 'concepts.quantumStateBody',
        bodyDefault:
          'In continuous-variable mechanics, the quantum state of a particle is written in the position representation as the complex-valued wavefunction ψ(x, t) = ⟨x|ψ(t)⟩, whose squared modulus |ψ(x, t)|² gives the probability density of finding the particle at position x. In discrete systems such as spin-½ particles or qubits, the state is a finite-dimensional complex column vector in ℂⁿ. Two state vectors that differ only by an overall unit-modulus complex factor e^(iγ) represent the exact same physical state (a ray in projective Hilbert space).',
        keyPoints: [
          'Pure states are represented by normalized kets |ψ⟩; statistical ensembles or subsystems of entangled states require density matrices ρ.',
          'The wavefunction is not directly observable as a classical field; all physical predictions enter through inner products and expectation values.',
          'State vectors are defined only up to an unobservable global phase factor e^(iγ).',
        ],
        simTab: 'qubit',
        simLabel: 'Bits & Qubits',
      },
      {
        titleKey: 'concepts.bornRuleTitle',
        slug: 'the-born-rule',
        titleDefault: 'The Born Rule',
        definition:
          'The Born rule is a postulate of quantum mechanics, formulated by Max Born in 1926, stating that the probability of obtaining a specific eigenvalue a_k when measuring an observable on a normalized quantum state |ψ⟩ equals the squared modulus of the inner product between |ψ⟩ and the corresponding eigenstate |a_k⟩.',
        formula: 'P(a_k) = |\\langle a_k | \\psi \\rangle|^2 = \\operatorname{Tr}(\\hat{\\Pi}_k \\rho)',
        bodyKey: 'concepts.bornRuleBody',
        bodyDefault:
          'For a single qubit in state |ψ⟩ = α|0⟩ + β|1⟩ measured in the computational basis {|0⟩, |1⟩}, the Born rule yields P(0) = |α|² and P(1) = |β|², with normalization guaranteeing |α|² + |β|² = 1. For a continuous position wavefunction ψ(x), it states that P(x ∈ [a, b]) = ∫_a^b |ψ(x)|² dx. More generally, for any mixed state ρ and measurement projector Π̂_k (or POVM element E_k), P(k) = Tr(E_k ρ). The Born rule is the sole bridge connecting deterministic unitary amplitude evolution to empirically observed statistical frequencies.',
        keyPoints: [
          'Introduced by Max Born in 1926 (1954 Nobel Prize in Physics) to interpret Erwin Schrödinger\'s wavefunction.',
          'Squaring the magnitude of a complex amplitude guarantees real, non-negative probabilities summing to 1.',
          'Generalizes cleanly to degenerate eigenspaces via projectors Π̂_k and to open systems via ρ.',
        ],
        simTab: 'measure',
        simLabel: 'Measure',
      },
      {
        titleKey: 'concepts.collapseTitle',
        slug: 'wavefunction-collapse',
        titleDefault: 'Wavefunction Collapse',
        definition:
          'Wavefunction collapse (or state-vector reduction) is the discontinuous, non-unitary update of a quantum state from a superposition of eigenstates into the specific eigenstate (or projected subspace) corresponding to the outcome actually recorded during a projective measurement.',
        formula: '|\\psi\\rangle \\xrightarrow{\\text{outcome } k} |\\psi\'\\rangle = \\frac{\\hat{\\Pi}_k |\\psi\\rangle}{\\sqrt{\\langle\\psi|\\hat{\\Pi}_k|\\psi\\rangle}}',
        bodyKey: 'concepts.collapseBody',
        bodyDefault:
          'In the standard textbook (Copenhagen / von Neumann) formulation of quantum mechanics, a system undergoes two distinct dynamics: continuous, reversible unitary evolution under the Schrödinger equation between measurements, and irreversible state projection (Lüders rule) when measured. Immediately repeating the same projective measurement therefore yields the identical outcome with certainty. Different interpretations of quantum mechanics explain this transition differently—environmental decoherence accounts for why interference between distinct measurement branches becomes unobservable in practice, while Many-Worlds, objective-collapse (GRW), and QBism disagree on whether collapse is a physical process or an update of an observer\'s information.',
        keyPoints: [
          'Projective collapse is non-unitary and irreversible: information about the unmeasured relative phases is destroyed.',
          'Immediate re-measurement in the same basis reproduces the obtained eigenstate with probability 1.',
          'Decoherence explains the suppression of interference between macroscopic outcomes without specifying a single outcome.',
        ],
        simTab: 'measure',
        simLabel: 'Measure',
      },
      {
        titleKey: 'concepts.uncertaintyTitle',
        slug: 'heisenberg-uncertainty-principle',
        titleDefault: 'Heisenberg Uncertainty Principle',
        definition:
          'The Heisenberg uncertainty principle is a mathematical theorem of quantum mechanics asserting a fundamental lower bound on the product of the standard deviations of two incompatible (non-commuting) observables measured on an ensemble of identically prepared quantum systems.',
        formula: '\\sigma_x \\sigma_p \\ge \\frac{\\hbar}{2}, \\qquad \\sigma_A \\sigma_B \\ge \\frac{1}{2}\\left|\\langle [\\hat{A}, \\hat{B}] \\rangle\\right|',
        bodyKey: 'concepts.uncertaintyBody',
        bodyDefault:
          'First formulated by Werner Heisenberg in 1927 and proved rigorously by Earle Hesse Kennard and Howard Percy Robertson, the Robertson–Schrödinger uncertainty relation links uncertainty directly to the commutator [Â, B̂] = ÂB̂ − B̂Â. For position x̂ and momentum p̂, [x̂, p̂] = iħ, so narrowing a wavepacket\'s spatial spread σ_x necessarily broadens its Fourier-conjugate momentum spread σ_p, yielding σ_x σ_p ≥ ħ/2 (saturated by Gaussian minimum-uncertainty wavepackets). Crucially, this bound is an intrinsic property of quantum states—not an artifact of imperfect detectors or measurement disturbance. For a single qubit, the non-commuting Pauli operators [X, Z] = −2iY mean a state cannot simultaneously have sharp X and Z values.',
        keyPoints: [
          'Originates from non-commuting operators ([Â, B̂] ≠ 0) and Fourier duality between conjugate wavefunctions.',
          'Sets an intrinsic limit on state preparation—not merely a limitation of laboratory instruments.',
          'Explains zero-point energy in harmonic oscillators, atomic stability, and finite spectral bandwidth of short control pulses.',
        ],
        simTab: 'tunnel',
        simLabel: 'Tunnel',
      },
      {
        titleKey: 'concepts.entanglementTitle',
        slug: 'quantum-entanglement',
        titleDefault: 'Quantum Entanglement',
        definition:
          'Quantum entanglement is a physical phenomenon occurring when the joint quantum state of two or more subsystems cannot be factored into a tensor product of independent individual states, producing correlations between measurements that cannot be reproduced by any local classical model.',
        formula: '|\\Psi\\rangle_{AB} \\neq |\\psi\\rangle_A \\otimes |\\phi\\rangle_B, \\qquad |\\Phi^+\\rangle = \\frac{|00\\rangle + |11\\rangle}{\\sqrt{2}}',
        bodyKey: 'concepts.entanglementBody',
        bodyDefault:
          'In an entangled bipartite pure state such as the Bell state |Φ⁺⟩ = (|00⟩ + |11⟩)/√2, the composite system is in a perfectly definite pure state, yet each individual subsystem traced out on its own is maximally mixed (ρ_A = I/2), carrying zero local information about whether it is 0 or 1. Measuring qubit A instantaneously updates the conditional description of qubit B regardless of spatial separation. However, by the no-signaling theorem, the marginal statistics observed locally at B are completely independent of what—or whether—Alice measures at A, preventing faster-than-light communication. Entanglement is the primary non-classical resource powering Bell-inequality violation, quantum teleportation, superdense coding, entanglement-based QKD, and fault-tolerant quantum error correction.',
        keyPoints: [
          'A pure multipartite state is entangled if and only if it is not separable (cannot be written as |ψ_A⟩ ⊗ |ψ_B⟩).',
          'Individual subsystems of a maximally entangled pair have maximally mixed reduced density matrices.',
          'Entanglement exhibits nonlocal correlations that violate Bell inequalities yet strictly obeys the no-signaling theorem.',
        ],
        simTab: 'entangle',
        simLabel: 'Entangle',
      },
      {
        titleKey: 'concepts.interferenceTitle',
        slug: 'quantum-interference',
        titleDefault: 'Quantum Interference',
        definition:
          'Quantum interference is the phenomenon in which complex probability amplitudes associated with two or more indistinguishable pathways to the same final outcome add linearly before being squared, enhancing (constructive interference) or suppressing (destructive interference) the resulting detection probability.',
        formula: 'P = |\\psi_1 + \\psi_2|^2 = |\\psi_1|^2 + |\\psi_2|^2 + 2|\\psi_1||\\psi_2|\\cos\\Delta\\phi',
        bodyKey: 'concepts.interferenceBody',
        bodyDefault:
          'The cross term 2|ψ₁||ψ₂|cos(Δφ) distinguishes quantum mechanics from classical probability theory, where probabilities of mutually exclusive paths simply add (P_classical = P₁ + P₂). When Δφ = 0, amplitudes add constructively; when Δφ = π, equal-magnitude amplitudes cancel completely (P = 0), even though either path alone would allow the event to occur. Quantum interference appears in Young\'s double-slit experiment with single photons or electrons, Mach–Zehnder interferometers, and virtually every quantum algorithm—from Grover\'s search to Shor\'s factoring—which are engineered so wrong answers destructively interfere while right answers constructively amplify.',
        keyPoints: [
          'Driven by the relative phase Δφ in the cross term 2|ψ₁||ψ₂|cos(Δφ).',
          'Occurs even for a single particle sent through an interferometer one at a time.',
          'Disappears if any environmental or detector record distinguishes which path was taken (which-way decoherence).',
        ],
        simTab: 'interference',
        simLabel: 'Interference',
      },
      {
        titleKey: 'concepts.tunnelingTitle',
        slug: 'quantum-tunneling',
        titleDefault: 'Quantum Tunneling',
        definition:
          'Quantum tunneling is a quantum-mechanical phenomenon in which a particle passes through a potential-energy barrier of height V₀ greater than the particle\'s total energy E—a region strictly forbidden in classical mechanics.',
        formula: 'T \\approx \\exp\\!\\left(-2\\int_{x_1}^{x_2} \\sqrt{\\frac{2m(V(x) - E)}{\\hbar^2}}\\,dx\\right)',
        bodyKey: 'concepts.tunnelingBody',
        bodyDefault:
          'Inside a classically forbidden barrier (E < V₀), the time-independent Schrödinger equation admits exponentially decaying (evanescent) solutions ψ(x) ∝ e^(−κx) with κ = √(2m(V₀ − E))/ħ rather than dropping identically to zero. If the barrier has finite width, the evanescent tail reaches the far side with nonzero amplitude and resumes oscillating as a transmitted traveling wave, giving a finite transmission probability T > 0 that decreases exponentially with barrier width and √(m(V₀ − E)). Quantum tunneling underpins alpha radioactive decay (Gamow, 1928), nuclear fusion in stars, scanning tunneling microscopes (STM), flash memory, and Cooper-pair tunneling across Josephson junctions in superconducting qubits.',
        keyPoints: [
          'Transmission probability decays exponentially with barrier thickness and the square root of mass times barrier height.',
          'Energy is conserved: the transmitted particle emerges with the same kinetic energy E it had before the barrier.',
          'Essential to Josephson junctions (transmon qubits), semiconductor quantum dots, stellar fusion, and STMs.',
        ],
        simTab: 'tunnel',
        simLabel: 'Tunnel',
      },
      {
        titleKey: 'concepts.decoherenceTitle',
        slug: 'decoherence',
        titleDefault: 'Decoherence',
        definition:
          'Quantum decoherence is the physical process by which an open quantum system interacts and becomes entangled with uncontrolled degrees of freedom in its environment, causing the off-diagonal coherence terms of its reduced density matrix to decay and suppressing observable quantum interference.',
        formula: '\\rho_{01}(t) = \\rho_{01}(0)\\,e^{-t/T_2}',
        bodyKey: 'concepts.decoherenceBody',
        bodyDefault:
          'While the combined system-plus-environment evolves unitarily, tracing over the inaccessible environmental modes leaves the system in a statistical mixture that appears diagonal in a preferred "pointer basis." Decoherence splits experimentally into energy relaxation (T₁), pure dephasing (T_φ), inhomogeneous dephasing (T₂*), thermal excitation (p_th), and subspace leakage (p_leak). It explains both the emergence of classical behavior in macroscopic objects and why quantum processors require ultra-cold dilution refrigerators, ultra-high vacuum, dynamical decoupling, and quantum error correction.',
        keyPoints: [
          'Caused by uncontrolled entanglement between the quantum system and its surrounding bath.',
          'Shrinks the Bloch vector inside the unit sphere (|r| < 1), reducing state purity Tr(ρ²).',
          'Mitigated via hardware engineering (sweet spots, cryogenics), dynamical decoupling, and quantum error correction.',
        ],
        simTab: 'noise',
        simLabel: 'Noise & Decoherence',
      },
      {
        titleKey: 'concepts.schrodingerTitle',
        slug: 'schrodinger-equation',
        titleDefault: 'The Schrödinger Equation',
        definition:
          'The Schrödinger equation is the fundamental linear partial differential equation of non-relativistic quantum mechanics, formulated by Erwin Schrödinger in 1925–1926, that governs how the quantum state vector |ψ(t)⟩ of a closed physical system evolves continuously over time.',
        formula: 'i\\hbar \\frac{d}{dt}|\\psi(t)\\rangle = \\hat{H}(t)|\\psi(t)\\rangle',
        bodyKey: 'concepts.schrodingerBody',
        bodyDefault:
          'The Hermitian operator Ĥ—the Hamiltonian—represents the system\'s total energy. When Ĥ is time-independent, the formal solution is unitary evolution |ψ(t)⟩ = U(t)|ψ(0)⟩ with U(t) = exp(−iĤt/ħ), and energy eigenstates |E_n⟩ satisfy the time-independent Schrödinger equation Ĥ|E_n⟩ = E_n|E_n⟩, evolving only by a phase factor e^(−iE_n t/ħ). Because Ĥ is Hermitian, U(t) is automatically unitary, guaranteeing conservation of total probability and reversibility. Every ideal quantum gate in a quantum processor is physically implemented by tailoring a control Hamiltonian Ĥ(t) for a calibrated pulse duration.',
        keyPoints: [
          'Linearity of the Schrödinger equation directly implies the superposition principle.',
          'Hermiticity of the Hamiltonian Ĥ guarantees unitary, norm-preserving, reversible time evolution.',
          'Physical quantum gates are realized as time-ordered integrals U(T) = 𝒯 exp(−(i/ħ)∫₀ᵀ Ĥ(t) dt).',
        ],
        simTab: 'sweetspot',
        simLabel: 'Rabi & Sweet Spots',
      },
      {
        titleKey: 'concepts.bellTheoremTitle',
        slug: 'bells-theorem-and-epr-paradox',
        titleDefault: "Bell's Theorem & the EPR Paradox",
        definition:
          "Bell's theorem, proved by John Stewart Bell in 1964, states that no physical theory satisfying both locality (no faster-than-light causal influence) and realism (pre-existing definite values independent of measurement—local hidden variables) can reproduce all statistical predictions of quantum mechanics.",
        formula: 'S = |E(a,b) - E(a,b\') + E(a\',b) + E(a\',b\')| \\le 2 \\;\\text{(classical)}, \\qquad S_{\\text{QM}} \\le 2\\sqrt{2}',
        bodyKey: 'concepts.bellTheoremBody',
        bodyDefault:
          'In 1935, Albert Einstein, Boris Podolsky, and Nathan Rosen (EPR) argued that entanglement implied quantum mechanics was incomplete and should be supplemented by local hidden variables. Bell turned that philosophical debate into a quantitative inequality—later cast in the experimentally friendly CHSH form S ≤ 2 for any local hidden-variable theory, whereas quantum mechanics achieves Tsirelson\'s bound S = 2√2 ≈ 2.828 using a maximally entangled Bell state. Landmark experiments by John Clauser (1972), Alain Aspect (1982), and Anton Zeilinger (1998 onward, plus loophole-free tests in 2015)—recognized with the 2022 Nobel Prize in Physics—decisively violated Bell inequalities in agreement with quantum mechanics.',
        keyPoints: [
          'Any local hidden-variable theory obeys the CHSH bound |S| ≤ 2; quantum mechanics reaches 2√2 ≈ 2.828.',
          'Loophole-free Bell tests (2015) closed both the detection and locality loopholes simultaneously.',
          'Bell violation serves as a device-independent certification of true randomness and cryptographic security.',
        ],
        simTab: 'chsh',
        simLabel: 'Bell Inequality (CHSH)',
      },
      {
        titleKey: 'concepts.zenoTitle',
        slug: 'quantum-zeno-effect',
        titleDefault: 'Quantum Zeno Effect',
        definition:
          'The quantum Zeno effect is the suppression of a quantum system\'s unitary time evolution—effectively freezing it in its initial state—caused by performing frequent projective measurements (or strong continuous coupling to a probe) at intervals much shorter than the system\'s characteristic evolution timescale.',
        formula: 'P_{\\text{surv}}(t) = \\left[1 - \\left(\\frac{\\Delta E\\,\\tau}{\\hbar}\\right)^2\\right]^{t/\\tau} \\xrightarrow{\\tau \\to 0} 1',
        bodyKey: 'concepts.zenoBody',
        bodyDefault:
          'Named by Baidyanath Misra and E. C. G. Sudarshan (1977) after Zeno\'s classical arrow paradox, the effect arises because short-time quantum transition probabilities grow quadratically with elapsed time, P_decay(τ) ≈ (ΔE·τ/ħ)², rather than linearly. Dividing a total interval t into N = t/τ rapid projective checks makes the total escape probability scale as N·O(τ²) = O(t²/N), which vanishes as N → ∞. Conversely, measuring at intermediate timescales can accelerate transitions (the anti-Zeno effect). Experimentally observed in trapped ions (Itano et al., 1990) and superconducting qubits, Zeno dynamics can also confine a qubit to a decoherence-free or leakage-free subspace.',
        keyPoints: [
          'Stems from quadratic short-time survival decay: 1 − (ΔE·τ/ħ)² instead of exponential decay at very short τ.',
          'Repeated projection resets the quadratic clock on every step, suppressing transitions as N → ∞.',
          'Used in quantum control to stabilize subspaces and suppress transitions out of computational manifolds.',
        ],
        simTab: 'measure',
        simLabel: 'Measure',
      },
      {
        titleKey: 'concepts.hilbertSpaceTitle',
        slug: 'hilbert-space',
        titleDefault: 'Hilbert Space',
        definition:
          'A Hilbert space ℋ is a complete complex vector space equipped with an inner product ⟨φ|ψ⟩, serving as the mathematical arena in which all pure quantum states are represented as unit vectors and physical observables as linear operators.',
        formula: '\\langle\\phi|\\psi\\rangle = \\sum_i \\phi_i^* \\psi_i \\in \\mathbb{C}, \\qquad \\mathcal{H}_{\\text{n qubits}} = (\\mathbb{C}^2)^{\\otimes n} \\cong \\mathbb{C}^{2^n}',
        bodyKey: 'concepts.hilbertSpaceBody',
        bodyDefault:
          'Introduced by David Hilbert and adopted by John von Neumann (1932) to axiomatize quantum mechanics, Hilbert space generalizes Euclidean geometry to arbitrary (including infinite) complex dimensions. Its inner product defines vector lengths (normalization ⟨ψ|ψ⟩ = 1), orthogonality (distinguishable states ⟨φ|ψ⟩ = 0), and transition amplitudes. A single qubit inhabits the two-dimensional complex Hilbert space ℂ², while n qubits span the tensor-product space ℂ^(2ⁿ)—growing exponentially with qubit count—and a particle in one-dimensional space inhabits the infinite-dimensional space L²(ℝ) of square-integrable wavefunctions.',
        keyPoints: [
          'The inner product ⟨φ|ψ⟩ is conjugate-linear in the bra ⟨φ| and linear in the ket |ψ⟩.',
          'Completeness guarantees that Cauchy sequences of states converge within the space, essential for infinite-dimensional systems.',
          'Multi-qubit Hilbert spaces grow exponentially as dim(ℋ) = 2ⁿ.',
        ],
        simTab: 'mathsconcept',
        simLabel: 'Maths Concept',
      },
      {
        titleKey: 'concepts.linearOperatorsTitle',
        slug: 'linear-operators',
        titleDefault: 'Linear Operators',
        definition:
          'A linear operator Â on a Hilbert space ℋ is a mapping Â : ℋ → ℋ that preserves vector addition and scalar multiplication, representing physical observables, symmetry transformations, time evolution, and quantum logic gates.',
        formula: '\\hat{A}(\\alpha|\\psi\\rangle + \\beta|\\phi\\rangle) = \\alpha\\hat{A}|\\psi\\rangle + \\beta\\hat{A}|\\phi\\rangle',
        bodyKey: 'concepts.linearOperatorsBody',
        bodyDefault:
          'Once an orthonormal basis {|e_i⟩} is chosen, any linear operator on a d-dimensional Hilbert space is uniquely represented by a d × d complex matrix with entries A_ij = ⟨e_i|Â|e_j⟩. Three special classes of linear operators dominate quantum physics and computing: Hermitian (self-adjoint, Â† = Â) operators represent measurable observables; unitary (U†U = I) operators represent reversible time evolution and quantum gates; and projection (Π̂² = Π̂ = Π̂†) operators represent projective measurements. Unlike ordinary numbers, two linear operators generally do not commute (ÂB̂ ≠ B̂Â), which directly generates the uncertainty principle and gate-order dependence in circuits.',
        keyPoints: [
          'Hermitian operators (Â† = Â) have real eigenvalues and orthogonal eigenstates; unitary operators (U†U = I) preserve inner products.',
          'Non-commutativity ([Â, B̂] ≠ 0) means the order of quantum gates or measurements physically matters.',
          'In finite dimensions, every linear operator corresponds to a matrix acting on state column vectors.',
        ],
        simTab: 'mathsconcept',
        simLabel: 'Maths Concept',
      },
      {
        titleKey: 'concepts.observableTitle',
        slug: 'observable',
        titleDefault: 'Observable',
        definition:
          'An observable in quantum mechanics is a physically measurable quantity of a system—such as position, momentum, energy, or spin—mathematically represented by a self-adjoint (Hermitian) linear operator Ô = Ô† on the system\'s Hilbert space.',
        formula: '\\hat{O} = \\hat{O}^\\dagger = \\sum_k \\lambda_k |\\lambda_k\\rangle\\langle\\lambda_k|, \\qquad \\lambda_k \\in \\mathbb{R}',
        bodyKey: 'concepts.observableBody',
        bodyDefault:
          'By the spectral theorem, any Hermitian operator admits a spectral decomposition into real eigenvalues λ_k (the only numerical values a measurement of the observable can ever return) and a complete orthonormal basis of eigenstates |λ_k⟩. Two observables can be measured simultaneously to arbitrary precision if and only if their operators commute ([Â, B̂] = 0), in which case they share a common eigenbasis. In quantum computing, the Pauli operators X, Y, Z are the canonical single-qubit observables, each with eigenvalues +1 and −1.',
        keyPoints: [
          'Hermiticity (Ô = Ô†) guarantees real measurement outcomes and orthogonal eigenstates for distinct eigenvalues.',
          'Commuting observables ([Â, B̂] = 0) are compatible and share a simultaneous eigenbasis.',
          'Single-qubit measurements along the X, Y, or Z Bloch axes correspond to measuring the Pauli observables σ_x, σ_y, σ_z.',
        ],
        simTab: 'measure',
        simLabel: 'Measure',
      },
      {
        titleKey: 'concepts.eigenstatesTitle',
        slug: 'eigenstates-and-eigenvalues',
        titleDefault: 'Eigenstates & Eigenvalues',
        definition:
          'An eigenstate of a linear operator Â is a nonzero quantum state |a⟩ that is left unchanged in direction when Â acts on it, being scaled solely by a scalar number a called the corresponding eigenvalue.',
        formula: '\\hat{A}|a\\rangle = a|a\\rangle',
        bodyKey: 'concepts.eigenstatesBody',
        bodyDefault:
          'If a system is prepared in an eigenstate |a⟩ of a Hermitian observable Â, measuring Â yields the eigenvalue a deterministically (with probability 1 and zero variance) and leaves the state undisturbed. For example, |0⟩ and |1⟩ are the eigenstates of Pauli Z with eigenvalues +1 and −1, whereas |+⟩ = (|0⟩ + |1⟩)/√2 and |−⟩ = (|0⟩ − |1⟩)/√2 are the eigenstates of Pauli X. Stationary states of an atom are the eigenstates of its Hamiltonian Ĥ, with the eigenvalues being the quantized energy levels E_n.',
        keyPoints: [
          'Measuring Â on its eigenstate |a⟩ always returns a with zero statistical spread (σ_A = 0).',
          'Eigenstates of a Hermitian operator corresponding to distinct eigenvalues are mutually orthogonal.',
          'Every quantum state can be expanded as a superposition of the eigenstates of any chosen observable.',
        ],
        simTab: 'mathsconcept',
        simLabel: 'Maths Concept',
      },
      {
        titleKey: 'concepts.expectationValueTitle',
        slug: 'expectation-value',
        titleDefault: 'Expectation Value',
        definition:
          'The expectation value ⟨Â⟩ of an observable Â in a quantum state is the probabilistic mean (weighted average) of the measurement outcomes obtained across an infinite ensemble of identically prepared copies of the system.',
        formula: '\\langle\\hat{A}\\rangle_\\psi = \\langle\\psi|\\hat{A}|\\psi\\rangle = \\sum_k a_k P(a_k), \\qquad \\langle\\hat{A}\\rangle_\\rho = \\operatorname{Tr}(\\rho\\hat{A})',
        bodyKey: 'concepts.expectationValueBody',
        bodyDefault:
          'Crucially, the expectation value is generally NOT a value that any single measurement can return: for a qubit in state |+⟩ = (|0⟩ + |1⟩)/√2, measuring Z returns +1 half the time and −1 half the time, so ⟨Z⟩ = 0 even though 0 is not an eigenvalue of Z. The three Pauli expectation values (⟨X⟩, ⟨Y⟩, ⟨Z⟩) directly give the Cartesian coordinates r = (x, y, z) of a single-qubit state on or inside the Bloch sphere. In variational algorithms like VQE, estimating the energy expectation value ⟨ψ(θ)|Ĥ|ψ(θ)⟩ is the central quantum subroutine.',
        keyPoints: [
          'Represents the statistical mean over many identically prepared trials, not necessarily a single allowed outcome.',
          'For a qubit, (⟨X⟩, ⟨Y⟩, ⟨Z⟩) equals the Bloch vector r.',
          'Ehrenfest\'s theorem shows that expectation values obey classical-like equations of motion in the macroscopic limit.',
        ],
        simTab: 'measure',
        simLabel: 'Measure',
      },
      {
        titleKey: 'concepts.probabilityAmplitudesTitle',
        slug: 'probability-amplitudes',
        titleDefault: 'Probability Amplitudes',
        definition:
          'A probability amplitude is a complex number c_k = ⟨k|ψ⟩ associated with a specific quantum state component or transition pathway, whose squared modulus |c_k|² equals the probability of observing that outcome under the Born rule.',
        formula: 'c_k = \\langle k | \\psi \\rangle = |c_k|\\,e^{i\\phi_k} \\in \\mathbb{C}, \\qquad P(k) = |c_k|^2',
        bodyKey: 'concepts.probabilityAmplitudesBody',
        bodyDefault:
          'Unlike classical probabilities—which are non-negative real numbers in [0, 1]—probability amplitudes carry both magnitude |c_k| and phase φ_k ∈ [0, 2π). Because amplitudes can be positive, negative, or complex, alternative quantum paths to the same outcome can cancel each other completely (c₁ + c₂ = 0) even when |c₁|² > 0 and |c₂|² > 0. Quantum mechanics can be viewed concisely as a generalization of probability theory from the L¹-norm of non-negative reals to the L²-norm of complex vectors.',
        keyPoints: [
          'Amplitudes are complex numbers; probabilities are their squared magnitudes |c_k|².',
          'Alternative indistinguishable pathways add at the amplitude level (c₁ + c₂), enabling cancellation.',
          'Normalization requires ∑_k |c_k|² = 1 so total probability across all mutually exclusive outcomes equals 1.',
        ],
        simTab: 'mathsconcept',
        simLabel: 'Maths Concept',
      },
      {
        titleKey: 'concepts.phaseTitle',
        slug: 'phase',
        titleDefault: 'Phase',
        definition:
          'In quantum mechanics, phase is the angular argument φ ∈ [0, 2π) of a complex probability amplitude c = |c|e^(iφ), governing how different components of a quantum superposition interfere with one another.',
        formula: '|\\psi\\rangle = \\cos\\frac{\\theta}{2}|0\\rangle + e^{i\\phi}\\sin\\frac{\\theta}{2}|1\\rangle',
        bodyKey: 'concepts.phaseBody',
        bodyDefault:
          'On the Bloch sphere, the relative phase φ corresponds to the azimuthal longitude around the Z-axis. Measuring directly in the computational basis {|0⟩, |1⟩} yields probabilities cos²(θ/2) and sin²(θ/2), completely independent of φ. However, rotating the measurement axis (for instance by applying a Hadamard gate before measuring) converts phase differences directly into measurable probability differences—the exact mechanism behind Ramsey interferometry, phase kickback, Grover\'s oracle, and the Quantum Fourier Transform.',
        keyPoints: [
          'Phase is the azimuthal angle φ around the Bloch sphere equator.',
          'Invisible in a single Z-basis measurement, but revealed immediately upon interference (e.g., after a Hadamard gate).',
          'Phase gates (Z, S, T, R_z) manipulate φ without changing computational-basis probabilities.',
        ],
        simTab: 'gates',
        simLabel: 'Gates',
      },
      {
        titleKey: 'concepts.globalPhaseTitle',
        slug: 'global-phase-vs-relative-phase',
        titleDefault: 'Global Phase vs. Relative Phase',
        definition:
          'A global phase is an overall unit-modulus complex factor e^(iγ) multiplying an entire quantum state vector—which has zero observable physical consequences—whereas a relative phase is the phase difference φ between distinct basis components within a superposition, which directly controls interference and measurement statistics in other bases.',
        formula: 'e^{i\\gamma}|\\psi\\rangle \\equiv |\\psi\\rangle \\;\\text{(global)}, \\qquad \\frac{|0\\rangle + e^{i\\phi}|1\\rangle}{\\sqrt{2}} \\;\\text{(relative)}',
        bodyKey: 'concepts.globalPhaseBody',
        bodyDefault:
          'For any observable Ô and any global phase γ, ⟨e^(iγ)ψ|Ô|e^(iγ)ψ⟩ = e^(−iγ)e^(iγ)⟨ψ|Ô|ψ⟩ = ⟨ψ|Ô|ψ⟩, so global phase cancels out of every Born-rule probability and density matrix (ρ = |ψ⟩⟨ψ|). By contrast, changing the relative phase between |0⟩ and |1⟩ from 0 to π transforms |+⟩ = (|0⟩ + |1⟩)/√2 into the orthogonal state |−⟩ = (|0⟩ − |1⟩)/√2. Note an important subtlety in multi-qubit circuits: a gate\'s global phase becomes an observable relative phase when that gate is made controlled by another qubit (phase kickback).',
        keyPoints: [
          'Global phase e^(iγ) cancels in |⟨k|e^(iγ)ψ⟩|² = |⟨k|ψ⟩|² and maps to the exact same point on the Bloch sphere.',
          'Relative phase φ distinguishes orthogonal equatorial states like |+⟩, |−⟩, |+i⟩, and |−i⟩.',
          'Turning a unitary U into a controlled-U promotes U\'s global phase into a physically observable relative phase on the control qubit.',
        ],
        simTab: 'gates',
        simLabel: 'Gates',
      },
      {
        titleKey: 'concepts.spinTitle',
        slug: 'spin',
        titleDefault: 'Spin',
        definition:
          'Spin is an intrinsic, quantized form of angular momentum carried by elementary and composite quantum particles, characterized by a fixed spin quantum number s (integer for bosons, half-integer for fermions) that is independent of any spatial orbital motion.',
        formula: '\\hat{S}^2 |s, m_s\\rangle = \\hbar^2 s(s+1)|s, m_s\\rangle, \\qquad \\hat{S}_z |s, m_s\\rangle = \\hbar m_s |s, m_s\\rangle',
        bodyKey: 'concepts.spinBody',
        bodyDefault:
          'Proposed by Samuel Goudsmit and George Uhlenbeck (1925) and derived naturally from relativistic quantum mechanics by Paul Dirac (1928), spin does not arise from a classical rigid sphere physically rotating—a point-like electron would have to spin faster than light to produce its observed magnetic moment. For a spin-½ particle such as an electron or proton, measuring spin along any spatial axis yields only two discrete eigenvalues, +ħ/2 (|↑⟩) or −ħ/2 (|↓⟩), represented by the Pauli matrices S_i = (ħ/2)σ_i. This natural two-level space makes electron and hole spins in semiconductor quantum dots and nuclear spins in NMR prime hardware realizations of physical qubits.',
        keyPoints: [
          'Spin is an intrinsic quantum number: electrons, protons, and quarks have s = 1/2; photons have s = 1; the Higgs boson has s = 0.',
          'A spin-½ particle requires a 720° (4π) spatial rotation—not 360°—to return its state vector to its original sign.',
          'Electron and hole spin states in silicon/germanium quantum dots form compact, long-lived solid-state qubits.',
        ],
        simTab: 'sterngerlach',
        simLabel: 'Stern–Gerlach',
      },
      {
        titleKey: 'concepts.pauliExclusionTitle',
        slug: 'pauli-exclusion-principle',
        titleDefault: 'Pauli Exclusion Principle',
        definition:
          'The Pauli exclusion principle, formulated by Wolfgang Pauli in 1925, states that two or more identical fermions (particles with half-integer spin, such as electrons) cannot simultaneously occupy the same single-particle quantum state within a quantum system.',
        formula: '|\\Psi(1, 2)\\rangle = \\frac{1}{\\sqrt{2}}\\left(|\\phi_a\\rangle_1|\\phi_b\\rangle_2 - |\\phi_b\\rangle_1|\\phi_a\\rangle_2\\right) = 0 \\;\\text{if } \\phi_a = \\phi_b',
        bodyKey: 'concepts.pauliExclusionBody',
        bodyDefault:
          'The principle is a direct consequence of the spin–statistics theorem, which requires the total multi-particle wavefunction of identical fermions to be antisymmetric under exchange of any two particles. If two electrons attempt to enter the same spatial orbital with identical spin, the antisymmetric Slater determinant vanishes identically. In nature, the Pauli exclusion principle creates atomic electron shells, the periodic table of chemistry, electrical band structure in solids, and degeneracy pressure supporting white dwarf and neutron stars. In spin-qubit hardware, it powers Pauli Spin Blockade (PSB), allowing spin-triplet states to be blocked from tunneling into a doubly occupied dot orbital for high-fidelity spin-to-charge readout.',
        keyPoints: [
          'Applies strictly to identical fermions (half-integer spin); bosons obey the opposite tendency to bunch together.',
          'Two electrons can share the same spatial orbital only if their spins form an antisymmetric spin singlet (↑↓ − ↓↑)/√2.',
          'Directly enables Pauli Spin Blockade readout in silicon and germanium quantum-dot qubits.',
        ],
        simTab: 'spinblockade',
        simLabel: 'Pauli Spin Blockade',
      },
      {
        titleKey: 'concepts.identicalParticlesTitle',
        slug: 'identical-particles',
        titleDefault: 'Identical Particles',
        definition:
          'Identical particles are quantum particles of the same species that share identical intrinsic properties (mass, charge, spin) and are fundamentally indistinguishable in principle—meaning no physical measurement can track or label which particle is which after their wavefunctions overlap.',
        formula: '\\hat{P}_{12}|\\Psi(1,2)\\rangle = \\pm |\\Psi(1,2)\\rangle',
        bodyKey: 'concepts.identicalParticlesBody',
        bodyDefault:
          'Because swapping two identical particles leaves all physical observables unchanged, the exchange operator P̂₁₂ must commute with the Hamiltonian and have eigenvalues +1 (symmetric wavefunction, defining bosons) or −1 (antisymmetric wavefunction, defining fermions) in three spatial dimensions. This exchange symmetry produces effective "exchange interactions" with no classical counterpart—such as the singlet–triplet energy splitting E_ST in double quantum dots and the Hong–Ou–Mandel effect, where two identical photons entering a 50:50 beam splitter always exit together through the same port.',
        keyPoints: [
          'In 3D space, identical particles divide strictly into bosons (+1 under exchange) and fermions (−1 under exchange).',
          'In 2D systems, exotic quasiparticles called anyons can acquire arbitrary exchange phases e^(iθ) (basis of topological quantum computing).',
          'Exchange symmetry produces real energy splittings (e.g., singlet–triplet splitting) without introducing a new fundamental force.',
        ],
        simTab: 'beamsplitter',
        simLabel: 'Beam Splitter',
      },
      {
        titleKey: 'concepts.bosonsFermionsTitle',
        slug: 'bosons-and-fermions',
        titleDefault: 'Bosons & Fermions',
        definition:
          'Bosons and fermions are the two exhaustive classes of fundamental and composite particles in three-dimensional quantum physics: bosons carry integer spin (0, 1, 2, …) and obey Bose–Einstein statistics, whereas fermions carry half-integer spin (½, 3/2, …) and obey Fermi–Dirac statistics.',
        formula: '\\bar{n}_\\text{BE}(E) = \\frac{1}{e^{(E-\\mu)/k_B T} - 1}, \\qquad \\bar{n}_\\text{FD}(E) = \\frac{1}{e^{(E-\\mu)/k_B T} + 1}',
        bodyKey: 'concepts.bosonsFermionsBody',
        bodyDefault:
          'By the spin–statistics theorem of relativistic quantum field theory, spin dictates collective quantum statistics. Bosons (photons, gluons, W/Z bosons, Higgs, Cooper pairs, ⁴He atoms) have symmetric multi-particle wavefunctions and preferentially occupy the same quantum state, giving rise to laser coherence, superconductivity, superfluidity, and Bose–Einstein condensates. Fermions (electrons, quarks, neutrinos, protons, neutrons) have antisymmetric wavefunctions and obey the Pauli exclusion principle, building rigid matter, chemical bonding, and metallic Fermi surfaces.',
        keyPoints: [
          'Bosons (integer spin): force carriers and collective condensates; unlimited occupancy per quantum state.',
          'Fermions (half-integer spin): constituents of matter; at most one particle per complete quantum state.',
          'Bound pairs of fermions (like Cooper pairs of two electrons in superconductors) act as effective composite bosons.',
        ],
        simTab: 'spinblockade',
        simLabel: 'Pauli Spin Blockade',
      },
      {
        titleKey: 'concepts.densityMatrixTitle',
        slug: 'density-matrix',
        titleDefault: 'Density Matrix',
        definition:
          'A density matrix (or density operator) ρ is a positive semi-definite, Hermitian operator of unit trace (Tr(ρ) = 1) that provides the most general description of a quantum system—encompassing both pure states and classical statistical ensembles or open-system subsystems.',
        formula: '\\rho = \\sum_k p_k |\\psi_k\\rangle\\langle\\psi_k|, \\qquad \\rho = \\rho^\\dagger, \\; \\rho \\ge 0, \\; \\operatorname{Tr}(\\rho) = 1',
        bodyKey: 'concepts.densityMatrixBody',
        bodyDefault:
          'Introduced independently by John von Neumann and Lev Landau in 1927, the density matrix generalizes the ket |ψ⟩ whenever a system is entangled with an unmeasured environment or prepared with classical uncertainty p_k. For a single qubit in the {|0⟩, |1⟩} basis, ρ is a 2 × 2 matrix whose diagonal entries ρ₀₀ and ρ₁₁ represent state populations and whose off-diagonal entries ρ₀₁ = ρ₁₀* encode quantum coherence. It links directly to the Bloch vector r via ρ = ½(I + r·σ), with purity Tr(ρ²) = ½(1 + |r|²) equal to 1 for pure states and strictly less than 1 for mixed states.',
        keyPoints: [
          'Diagonal elements ρ_ii give basis populations; off-diagonal elements ρ_ij (i ≠ j) quantify phase coherence.',
          'Pure states satisfy ρ² = ρ and Tr(ρ²) = 1; mixed states satisfy Tr(ρ²) < 1.',
          'Open-system dynamics are governed by the Lindblad master equation dρ/dt = −(i/ħ)[H, ρ] + ∑ L_k ρ L_k† − ½{L_k† L_k, ρ}.',
        ],
        simTab: 'noise',
        simLabel: 'Noise & Decoherence',
      },
      {
        titleKey: 'concepts.mixedStatesTitle',
        slug: 'mixed-states',
        titleDefault: 'Mixed States',
        definition:
          'A mixed state is a quantum state that cannot be represented by a single state vector |ψ⟩, arising either from classical probabilistic uncertainty over pure states or from tracing out an environment/partner system entangled with the system of interest.',
        formula: '\\operatorname{Tr}(\\rho^2) = \\frac{1 + |\\vec{r}|^2}{2} < 1 \\iff |\\vec{r}| < 1',
        bodyKey: 'concepts.mixedStatesBody',
        bodyDefault:
          'It is critical to distinguish a coherent superposition |+⟩ = (|0⟩ + |1⟩)/√2 from an equal classical mixture ρ_mix = ½|0⟩⟨0| + ½|1⟩⟨1| = I/2. Both yield 50% |0⟩ and 50% |1⟩ when measured in the Z basis, yet |+⟩ is a pure state on the Bloch equator (|r| = 1) that gives 100% |+⟩ when measured along X, whereas ρ_mix sits at the exact center of the Bloch sphere (r = 0, maximally mixed) and gives 50/50 random outcomes along EVERY measurement axis. Decoherence continuously converts pure surface states into interior mixed states.',
        keyPoints: [
          'Geometrically, mixed single-qubit states occupy the strict interior of the Bloch ball (0 ≤ |r| < 1).',
          'A maximally mixed d-level state ρ = I/d has minimum purity 1/d and maximum von Neumann entropy log₂(d).',
          'Different statistical ensembles can share the exact same density matrix ρ and are physically indistinguishable.',
        ],
        simTab: 'noise',
        simLabel: 'Noise & Decoherence',
      },
      {
        titleKey: 'concepts.measurementBasisTitle',
        slug: 'measurement-basis',
        titleDefault: 'Measurement Basis',
        definition:
          'A measurement basis is a complete orthonormal set of eigenstates {|b_k⟩} of a Hermitian observable that defines the mutually exclusive outcomes a projective quantum measurement can distinguish.',
        formula: '\\sum_k |b_k\\rangle\\langle b_k| = \\hat{I}, \\qquad \\langle b_j | b_k \\rangle = \\delta_{jk}',
        bodyKey: 'concepts.measurementBasisBody',
        bodyDefault:
          'Quantum hardware typically performs physical readout in one fixed native basis—the computational (Z) basis {|0⟩, |1⟩}. Measuring in any other orthonormal basis—such as the Hadamard (X) basis {|+⟩, |−⟩}, circular (Y) basis {|+i⟩, |−i⟩}, or the entangled Bell basis—is achieved by applying a unitary basis-change rotation immediately prior to Z-basis readout (e.g., applying H before measuring reads out in the X basis). Choosing incompatible measurement bases is essential to BB84 quantum cryptography, CHSH Bell tests, and quantum state tomography.',
        keyPoints: [
          'A state that is a definite eigenstate in one basis (e.g., |+⟩ in X) is an equal superposition in an incompatible basis (Z).',
          'Changing measurement basis on hardware is implemented by prepending a unitary rotation before native Z readout.',
          'At least three mutually unbiased bases (X, Y, Z) are needed to reconstruct an arbitrary single-qubit density matrix.',
        ],
        simTab: 'measure',
        simLabel: 'Measure',
      },
      {
        titleKey: 'concepts.sternGerlachExpTitle',
        slug: 'stern-gerlach-experiment',
        titleDefault: 'Stern–Gerlach Experiment',
        definition:
          'The Stern–Gerlach experiment (1922), performed by Otto Stern and Walther Gerlach in Frankfurt, is a landmark physics experiment demonstrating spatial quantization of angular momentum by passing a beam of neutral silver atoms through an inhomogeneous magnetic field.',
        formula: 'F_z = \\mu_z \\frac{\\partial B_z}{\\partial z}, \\qquad S_z \\in \\left\\{+\\frac{\\hbar}{2},\\; -\\frac{\\hbar}{2}\\right\\}',
        bodyKey: 'concepts.sternGerlachExpBody',
        bodyDefault:
          'Silver atoms have 47 electrons: 46 form closed, spherically symmetric inner shells with zero net angular momentum, leaving a single outer 5s electron whose magnetic moment comes purely from its intrinsic spin-½. Classically, randomly oriented atomic dipoles entering a magnetic field gradient ∂B_z/∂z should deflect continuously, forming a smooth vertical smear on the detector plate. Instead, Stern and Gerlach observed the beam split cleanly into exactly two discrete spots corresponding to S_z = +ħ/2 and S_z = −ħ/2. Cascading sequential Stern–Gerlach analyzers along orthogonal axes (Z → X → Z) directly exhibits state preparation, basis incompatibility, and wavefunction collapse.',
        keyPoints: [
          'Provided the first direct experimental evidence of quantized spin angular momentum (two discrete spots, not a continuous band).',
          'A sequential Z → X → Z analyzer chain erases prior Z-eigenstate certainty, regenerating both +Z and −Z outcomes 50/50.',
          'Serves as the archetypal textbook model of projective single-qubit measurement along an arbitrary Bloch axis.',
        ],
        simTab: 'sterngerlach',
        simLabel: 'Stern–Gerlach',
      },
      {
        titleKey: 'concepts.eprParadoxTitle',
        slug: 'epr-paradox',
        titleDefault: 'EPR Paradox',
        definition:
          'The Einstein–Podolsky–Rosen (EPR) paradox (1935) is a foundational thought experiment arguing that if locality and realism both hold, the quantum-mechanical wavefunction cannot provide a complete description of physical reality.',
        formula: '|\\Psi^-\\rangle = \\frac{|\\uparrow\\downarrow\\rangle - |\\downarrow\\uparrow\\rangle}{\\sqrt{2}}',
        bodyKey: 'concepts.eprParadoxBody',
        bodyDefault:
          'Albert Einstein, Boris Podolsky, and Nathan Rosen considered two spatially separated particles sharing an entangled state (later recast by David Bohm in 1951 using two spin-½ particles in the singlet state |Ψ⁻⟩). Measuring particle A\'s spin along any axis lets an observer predict particle B\'s spin along that same axis with 100% certainty without physically disturbing B. Under Einstein\'s criterion of "elements of physical reality" and relativistic locality (no "spooky action at a distance"), B must already possess definite values along all axes simultaneously—contradicting Heisenberg uncertainty for non-commuting spin components. Thirty years later, John Bell proved that EPR\'s local-realist assumption yields testable inequalities that nature—and quantum mechanics—decisively violate.',
        keyPoints: [
          'Highlighted entanglement (coined by Schrödinger in response to EPR) as the defining departure from classical physics.',
          'Forced a clear dichotomy: either quantum mechanics is incomplete, or local hidden-variable realism is false.',
          'Resolved experimentally via Bell–CHSH inequality violations confirming quantum mechanics.',
        ],
        simTab: 'chsh',
        simLabel: 'Bell Inequality (CHSH)',
      },
    ],
  },
  {
    groupKey: 'concepts.computingGroupTitle',
    groupDefault: 'Quantum Computing Concepts',
    concepts: [
      {
        titleKey: 'concepts.qubitTitle',
        slug: 'qubit',
        titleDefault: 'Qubit',
        definition:
          'A qubit (quantum bit) is the fundamental unit of quantum information—a controllable two-level quantum system whose pure states form unit vectors in the two-dimensional complex Hilbert space ℂ² spanned by computational basis states |0⟩ and |1⟩.',
        formula: '|\\psi\\rangle = \\alpha|0\\rangle + \\beta|1\\rangle, \\qquad |\\alpha|^2 + |\\beta|^2 = 1',
        bodyKey: 'concepts.qubitBody',
        bodyDefault:
          'Whereas a classical bit is restricted to one of two discrete states (0 or 1), a qubit can exist in any coherent complex superposition parameterized by two real angles (θ, φ) on the Bloch sphere. Physical realizations include the lowest two anharmonic levels of a superconducting transmon circuit, the spin states of an electron or hole confined in a silicon/germanium quantum dot, internal hyperfine or optical levels of trapped ions and neutral atoms, and polarization or path modes of single photons. Although a single qubit carries continuous amplitudes (α, β), Holevo\'s bound proves that measuring one unentangled qubit can extract at most one classical bit of information.',
        keyPoints: [
          'Physical qubits must satisfy DiVincenzo\'s criteria: well-defined two-level space, initialization, long coherence, universal gates, and high-fidelity readout.',
          'Pure qubit states map bijectively onto the surface of the Bloch sphere.',
          'While a qubit holds continuous amplitudes, a single projective measurement yields only one binary bit (0 or 1).',
        ],
        simTab: 'qubit',
        simLabel: 'Bits & Qubits',
      },
      {
        titleKey: 'concepts.blochSphereTitle',
        slug: 'bloch-sphere',
        titleDefault: 'Bloch Sphere',
        definition:
          'The Bloch sphere is a three-dimensional unit-sphere geometric representation of the state space of a single two-level quantum system (qubit), in which pure states correspond to points on the surface (|r| = 1) and mixed states correspond to interior points (|r| < 1).',
        formula: '|\\psi\\rangle = \\cos\\frac{\\theta}{2}|0\\rangle + e^{i\\phi}\\sin\\frac{\\theta}{2}|1\\rangle, \\qquad \\vec{r} = (\\sin\\theta\\cos\\phi,\\; \\sin\\theta\\sin\\phi,\\; \\cos\\theta)',
        bodyKey: 'concepts.blochSphereBody',
        bodyDefault:
          'Named after physicist Felix Bloch (1946) in the context of nuclear magnetic resonance, the Bloch sphere places |0⟩ at the north pole (+Z), |1⟩ at the south pole (−Z), |+⟩ and |−⟩ along ±X, and |+i⟩ and |−i⟩ along ±Y. Note that orthogonal quantum states appear antipodal (180° apart, not 90° apart) on the sphere due to the factor of θ/2. Single-qubit unitary gates act as rigid 3D rotations (SO(3)) around axes through the origin, whereas open-system decoherence shrinks and deforms the Bloch ball inward toward its center or north pole.',
        keyPoints: [
          'Antipodal points on the Bloch sphere correspond to mutually orthogonal quantum states (e.g., |0⟩ vs. |1⟩, |+⟩ vs. |−⟩).',
          'Single-qubit unitary gates are exact 3D rigid rotations; noise and decoherence contract the vector length |r| < 1.',
          'Applies strictly to a single qubit—multi-qubit entangled states cannot be represented by independent Bloch spheres.',
        ],
        simTab: 'qubit',
        simLabel: 'Bits & Qubits',
      },
      {
        titleKey: 'concepts.gateTitle',
        slug: 'quantum-gate',
        titleDefault: 'Quantum Gate',
        definition:
          'A quantum logic gate is a basic unitary transformation U (satisfying U†U = I) acting on one or a small number of qubits, serving as the fundamental reversible building block of quantum circuits.',
        formula: '|\\psi_{\\text{out}}\\rangle = U|\\psi_{\\text{in}}\\rangle, \\qquad U^\\dagger U = U U^\\dagger = I',
        bodyKey: 'concepts.gateBody',
        bodyDefault:
          'Single-qubit gates are represented by 2 × 2 unitary matrices and geometrically rotate a qubit\'s Bloch vector: Pauli X, Y, Z perform π-rotations about the X, Y, Z axes; the Hadamard gate H swaps the Z and X axes to create equal superpositions; and the phase gates S (π/2) and T (π/4) rotate around Z. Multi-qubit gates such as CNOT (2-qubit, 4 × 4 matrix) and Toffoli (3-qubit, 8 × 8 matrix) couple qubits conditionally to generate entanglement. In physical hardware, gates are executed via precisely timed microwave, laser, or baseband voltage pulses.',
        keyPoints: [
          'Every quantum gate is linear, norm-preserving, and invertible (its inverse is its conjugate transpose U†).',
          'Single-qubit gates alone cannot create entanglement; at least one entangling two-qubit gate (e.g., CNOT or CZ) is required.',
          'Clifford gates {H, S, CNOT} are efficiently simulable classically (Gottesman–Knill theorem); adding a non-Clifford gate like T unlocks full quantum universality.',
        ],
        simTab: 'gates',
        simLabel: 'Gates',
      },
      {
        titleKey: 'concepts.unitarityTitle',
        slug: 'unitarity-and-reversibility',
        titleDefault: 'Unitarity & Reversibility',
        definition:
          'Unitarity is the algebraic requirement that a linear operator U satisfies U†U = UU† = I, ensuring that closed-system quantum evolution preserves inner products, total probability, and logical reversibility.',
        formula: 'U^\\dagger U = I \\implies \\langle U\\phi | U\\psi \\rangle = \\langle \\phi | \\psi \\rangle',
        bodyKey: 'concepts.unitarityBody',
        bodyDefault:
          'Because every closed-system transformation follows the Schrödinger equation U = exp(−iĤt/ħ) with Hermitian Ĥ, quantum gates cannot erase information—unlike classical irreversible gates such as AND or OR, where two inputs map to one output bit and the original inputs cannot be recovered. Every quantum gate U has an exact inverse U⁻¹ = U†, so any unitary circuit can be run strictly backwards ("uncomputation") to clean up ancilla registers and restore interference. Non-unitary operations enter quantum circuits only through measurement, reset, or environmental decoherence.',
        keyPoints: [
          'Preserves vector norms (∑|c_k|² = 1) and angles between distinct quantum states.',
          'Every unitary gate has an exact inverse U⁻¹ = U†, enabling uncomputation of intermediate scratch qubits.',
          'By Landauer\'s principle, reversible unitary steps avoid the minimum k_B T ln(2) heat dissipation of bit erasure.',
        ],
        simTab: 'gates',
        simLabel: 'Gates',
      },
      {
        titleKey: 'concepts.circuitTitle',
        slug: 'quantum-circuit',
        titleDefault: 'Quantum Circuit',
        definition:
          'A quantum circuit is a computational model and diagram representing a quantum algorithm as an ordered sequence of quantum gates, state initializations, and measurements applied across a register of qubit wires from left to right.',
        formula: '|\\psi_{\\text{final}}\\rangle = U_m \\cdots U_2 U_1 |0\\rangle^{\\otimes n}',
        bodyKey: 'concepts.circuitBody',
        bodyDefault:
          'In the circuit model—introduced by David Deutsch (1989) and standardized by Michael Nielsen and Isaac Chuang—each horizontal line represents a single qubit evolving through time, boxes denote unitary gates, vertical connectors denote multi-qubit controlled operations, and meter symbols denote projective readout into classical bits. Key complexity metrics of a quantum circuit are its width (number of qubits), gate count, and depth (number of sequential time layers, which determines how long qubits must remain coherent before decoherence overwhelms the result).',
        keyPoints: [
          'Read left-to-right in time, which corresponds to right-to-left matrix multiplication U_m⋯U_2U_1|ψ⟩.',
          'Circuit depth is the critical bottleneck on noisy hardware because total error scales with depth divided by coherence time.',
          'Two circuits producing the same overall unitary matrix up to global phase are functionally equivalent and can be optimized by compilers.',
        ],
        simTab: 'circuit',
        simLabel: 'Circuits',
      },
      {
        titleKey: 'concepts.bellGhzTitle',
        slug: 'bell-states-and-ghz-states',
        titleDefault: 'Bell States & GHZ States',
        definition:
          'The Bell states are four maximally entangled, mutually orthogonal two-qubit pure states that form a complete orthonormal basis for ℂ⁴, while Greenberger–Horne–Zeilinger (GHZ) states generalize maximal multipartite entanglement to three or more qubits.',
        formula: '|\\Phi^\\pm\\rangle = \\frac{|00\\rangle \\pm |11\\rangle}{\\sqrt{2}}, \\quad |\\Psi^\\pm\\rangle = \\frac{|01\\rangle \\pm |10\\rangle}{\\sqrt{2}}, \\quad |\\text{GHZ}_n\\rangle = \\frac{|0\\rangle^{\\otimes n} + |1\\rangle^{\\otimes n}}{\\sqrt{2}}',
        bodyKey: 'concepts.bellGhzBody',
        bodyDefault:
          'Every Bell state is generated by applying a Hadamard gate to the first qubit followed by a CNOT gate targeting the second qubit, starting from one of the four computational basis states |00⟩, |10⟩, |01⟩, or |11⟩. Measuring either qubit of a Bell pair yields 0 or 1 uniformly at random while perfectly correlating (or anti-correlating) the partner qubit\'s outcome. Bell states are the canonical fuel of quantum teleportation, superdense coding, entanglement swapping, and CHSH Bell tests. GHZ states—discovered by Daniel Greenberger, Michael Horne, and Anton Zeilinger (1989)—demonstrate an even sharper non-statistical ("all-versus-nothing") contradiction with local hidden-variable theories for n ≥ 3 qubits.',
        keyPoints: [
          'The four Bell states {Φ⁺, Φ⁻, Ψ⁺, Ψ⁻} form an orthonormal basis of two-qubit Hilbert space.',
          'Any Bell state is created in depth 2 using one Hadamard gate followed by one CNOT gate.',
          'GHZ states exhibit fragile global entanglement: tracing out even a single qubit destroys all remaining entanglement among the others.',
        ],
        simTab: 'bellstates',
        simLabel: 'Bell States',
      },
      {
        titleKey: 'concepts.noCloningTitle',
        slug: 'no-cloning-theorem',
        titleDefault: 'No-Cloning Theorem',
        definition:
          'The no-cloning theorem, proved independently by William Wootters & Wojciech Zurek and by Dennis Dieks in 1982, states that no unitary quantum operation can create an identical, independent copy of an arbitrary unknown quantum state.',
        formula: '\\nexists\\, U : \\; U(|\\psi\\rangle|0\\rangle) = |\\psi\\rangle|\\psi\\rangle \\quad \\forall |\\psi\\rangle \\in \\mathcal{H}',
        bodyKey: 'concepts.noCloningBody',
        bodyDefault:
          'The proof takes two lines from linearity and inner-product preservation: if a unitary U could clone both |ψ⟩ and |φ⟩, taking inner products requires ⟨ψ|φ⟩ = (⟨ψ|φ⟩)², which holds only if ⟨ψ|φ⟩ = 0 (orthogonal states, like classical |0⟩ and |1⟩) or ⟨ψ|φ⟩ = 1 (identical states). Thus, known orthogonal basis states CAN be copied (e.g., CNOT copies |0⟩ and |1⟩), whereas unknown superpositions cannot. The no-cloning theorem forbids naive repetition-code copying in quantum error correction (requiring entanglement-based encoding instead), protects Quantum Key Distribution (BB84) against passive eavesdropping, and prevents faster-than-light signaling via entanglement.',
        keyPoints: [
          'Direct mathematical consequence of the linearity (unitarity) of quantum evolution.',
          'Classical orthogonal states (|0⟩, |1⟩) can be copied; arbitrary unknown superpositions α|0⟩ + β|1⟩ cannot.',
          'Underpins the security of quantum cryptography and forces quantum error correction to encode information via entanglement.',
        ],
        simTab: 'bb84',
        simLabel: 'Quantum Crypto (BB84)',
      },
      {
        titleKey: 'concepts.algorithmsTitle',
        slug: 'quantum-algorithms',
        titleDefault: 'Quantum Algorithms',
        definition:
          'A quantum algorithm is a step-by-step computational procedure executed on a quantum model of computation that exploits superposition, entanglement, and constructive/destructive interference to solve specific mathematical or physical problems with lower asymptotic complexity than the best known classical algorithms.',
        formula: '\\mathcal{O}(\\sqrt{N}) \\;\\text{(Grover search)} \\quad\\text{vs.}\\quad \\mathcal{O}(N) \\;\\text{(classical)}',
        bodyKey: 'concepts.algorithmsBody',
        bodyDefault:
          'Quantum algorithms do not speed up all problems uniformly by "trying every answer in parallel"; rather, they carefully structure interference so incorrect solution paths cancel while correct answers accumulate high measurement probability. Major algorithmic families include: (1) Quantum Fourier Transform algorithms—Shor\'s integer factoring and discrete logarithm algorithms (superpolynomial speedup); (2) Amplitude amplification—Grover\'s unstructured search (provable quadratic speedup, O(√N) queries); (3) Quantum simulation—estimating ground-state energies and real-time dynamics of quantum many-body Hamiltonians; and (4) Linear-algebra / variational methods such as HHL, QSVT, VQE, and QAOA.',
        keyPoints: [
          'Speedups require engineered interference—not mere parallelism—to extract a high-probability answer upon measurement.',
          'Grover\'s algorithm achieves a provably optimal quadratic speedup O(√N) for unstructured black-box search.',
          'Shor\'s algorithm factors n-bit integers in polynomial time O(n³), threatening RSA and elliptic-curve cryptography.',
        ],
        simTab: 'grover',
        simLabel: "Grover's Search",
      },
      {
        titleKey: 'concepts.errorCorrectionTitle',
        slug: 'quantum-error-correction',
        titleDefault: 'Quantum Error Correction',
        definition:
          'Quantum error correction (QEC) is a family of encoding, syndrome-measurement, and recovery protocols that protect logical quantum information against decoherence and gate errors by distributing it across an entangled subspace of multiple physical qubits without measuring the encoded logical state.',
        formula: '|\\psi_L\\rangle = \\alpha|0_L\\rangle + \\beta|1_L\\rangle \\in \\mathcal{C} \\subset (\\mathbb{C}^2)^{\\otimes n}',
        bodyKey: 'concepts.errorCorrectionBody',
        bodyDefault:
          'At first glance, QEC seems impossible due to three obstacles: the no-cloning theorem forbids copying qubits, quantum errors are continuous (arbitrary small Bloch rotations), and direct measurement collapses superposition. Pioneering codes by Peter Shor (1995, 9-qubit code) and Andrew Steane (1996, 7-qubit code) overcame all three: (1) redundancy is achieved via multi-qubit entanglement rather than cloning; (2) measuring multi-qubit parity stabilizers (such as Z₀Z₁ and Z₁Z₂) projects continuous noise into discrete Pauli X, Y, or Z errors; and (3) syndrome outcomes reveal which error occurred without revealing α or β. The threshold theorem proves that once physical error rates fall below a critical threshold p_th, logical error rates can be suppressed exponentially by scaling code distance.',
        keyPoints: [
          'Stabilizer parity checks diagnose errors without collapsing the encoded logical superposition α|0_L⟩ + β|1_L⟩.',
          'Digitizes continuous physical noise into discrete correctable Pauli bit-flip (X) and phase-flip (Z) errors.',
          'Standard Pauli codes must be paired with Leakage Reduction Units (LRUs) when hardware qubits can escape into |2⟩.',
        ],
        simTab: 'qec',
        simLabel: 'Error Correction',
      },
      {
        titleKey: 'concepts.supremacyTitle',
        slug: 'quantum-supremacy-advantage',
        titleDefault: 'Quantum Supremacy / Advantage',
        definition:
          'Quantum supremacy (or quantum computational advantage) is the experimental milestone at which a programmable quantum device executes a well-defined computational task significantly faster than the most powerful classical supercomputers using the best known classical algorithms.',
        formula: 'T_{\\text{quantum}} \\ll T_{\\text{classical, best}}',
        bodyKey: 'concepts.supremacyBody',
        bodyDefault:
          'Coined by John Preskill in 2012, "quantum supremacy" originally denoted demonstrating a clear complexity separation on ANY well-defined problem—typically sampling from random quantum circuits or Gaussian boson sampling (as demonstrated by Google Sycamore in 2019, USTC Jiuzhang/Zuchongzhi in 2020–2021, and Google Willow in 2024). Because classical tensor-network and spoofing algorithms continue to improve, supremacy is a moving frontier. "Quantum utility" or "practical quantum advantage" sets a higher bar: outperforming all classical methods on a commercially or scientifically valuable problem such as materials simulation, chemistry, or optimization.',
        keyPoints: [
          'Random circuit sampling demonstrates Hilbert-space complexity beyond brute-force classical simulation.',
          'Practical quantum advantage requires outperforming classical heuristics on an industrially or scientifically useful task.',
          'Sustained, scalable advantage for algorithms like Shor or QPE is widely expected to require fault-tolerant error correction.',
        ],
        simTab: 'grover',
        simLabel: "Grover's Search",
      },
      {
        titleKey: 'concepts.teleportationTitle',
        slug: 'quantum-teleportation',
        titleDefault: 'Quantum Teleportation',
        definition:
          'Quantum teleportation is a quantum communication protocol, discovered by Charles Bennett et al. in 1993, that faithfully transfers an unknown single-qubit quantum state from a sender (Alice) to a distant receiver (Bob) using one pre-shared entangled Bell pair and two classical bits of communication.',
        formula: '|\\psi\\rangle_A \\otimes |\\Phi^+\\rangle_{BC} \\xrightarrow{\\text{Bell meas. + 2 cbits}} |\\psi\\rangle_C',
        bodyKey: 'concepts.teleportationBody',
        bodyDefault:
          'Alice performs a joint Bell-basis measurement on her unknown state |ψ⟩ and her half of the shared Bell pair |Φ⁺⟩, obtaining two classical bits (m₁, m₂) and destroying her original copy of |ψ⟩—preserving the no-cloning theorem. Bob\'s distant qubit instantly collapses into one of four Pauli-rotated versions of |ψ⟩ (I, X, Z, or XZ applied to |ψ⟩), which appears completely random to Bob until Alice transmits (m₁, m₂) over an ordinary classical channel (bounded by the speed of light). Applying the conditional Pauli correction X^(m₂) Z^(m₁) restores |ψ⟩ exactly. Teleportation is also a core primitive of fault-tolerant gate injection and long-distance quantum repeaters.',
        keyPoints: [
          'Transfers quantum information—not physical matter—and strictly obeys the speed of light via 2 classical bits.',
          'The sender\'s original state is destroyed during Bell measurement, upholding the no-cloning theorem.',
          'Experimentally demonstrated over optical fibers, free-space links, satellite-to-ground channels (Micius), and inside superconducting/trapped-ion processors.',
        ],
        simTab: 'teleport',
        simLabel: 'Teleport',
      },
      {
        titleKey: 'concepts.qkdTitle',
        slug: 'quantum-cryptography-qkd',
        titleDefault: 'Quantum Cryptography (QKD)',
        definition:
          'Quantum Key Distribution (QKD) is a cryptographic method that enables two remote parties (Alice and Bob) to establish a shared, information-theoretically secret random key whose security is guaranteed by the laws of quantum mechanics rather than unproven computational hardness assumptions.',
        formula: '\\text{QBER} = \\frac{N_{\\text{mismatch}}}{N_{\\text{sifted}}} > \\text{QBER}_{\\text{th}} \\implies \\text{eavesdropper detected}',
        bodyKey: 'concepts.qkdBody',
        bodyDefault:
          'In the foundational BB84 protocol (Charles Bennett and Gilles Brassard, 1984), Alice encodes each random key bit in a single photon prepared randomly in either the rectilinear Z basis {|0⟩, |1⟩} or the diagonal X basis {|+⟩, |−⟩}, and Bob measures each photon in a randomly chosen basis. After public basis reconciliation (sifting), they retain bits where their bases matched. By the no-cloning theorem and measurement disturbance, any eavesdropper (Eve) intercepting and re-sending photons must guess the basis and inevitably introduces a detectable Quantum Bit Error Rate (QBER ≈ 25% for full intercept-resend). Entanglement-based QKD (Ekert E91) links security directly to Bell-inequality violation.',
        keyPoints: [
          'Relies on no-cloning and non-orthogonal state disturbance rather than factoring/discrete-log hardness.',
          'QKD distributes symmetric secret keys (used e.g. with AES or one-time pads); it still requires an authenticated classical channel to prevent man-in-the-middle attacks.',
          'A full intercept-resend attack on BB84 leaves a 25% error signature on the sifted key.',
        ],
        simTab: 'bb84',
        simLabel: 'Quantum Crypto (BB84)',
      },
      {
        titleKey: 'concepts.qftTitle',
        slug: 'quantum-fourier-transform',
        titleDefault: 'Quantum Fourier Transform (QFT)',
        definition:
          'The Quantum Fourier Transform (QFT) is the unitary linear transformation implementing the discrete Fourier transform on the 2ⁿ complex amplitudes of an n-qubit quantum state using only O(n²) elementary Hadamard and controlled-phase gates.',
        formula: '\\text{QFT}|x\\rangle = \\frac{1}{\\sqrt{2^n}} \\sum_{y=0}^{2^n-1} e^{2\\pi i x y / 2^n} |y\\rangle',
        bodyKey: 'concepts.qftBody',
        bodyDefault:
          'Classically, the Fast Fourier Transform (FFT) on N = 2ⁿ data points requires O(N log N) = O(n 2ⁿ) operations. The QFT accomplishes the analogous amplitude transformation in just O(n²) gates—an exponential gate reduction—by factoring the output into a product state of single-qubit phase superpositions generated via Hadamards and progressively finer controlled-R_k rotations (followed by qubit-order SWAPs). Because one cannot directly read out all 2ⁿ output amplitudes at once, the QFT does not replace classical FFT for general signal processing; instead, it is an extraordinary subroutine inside Quantum Phase Estimation, Shor\'s period-finding algorithm, and quantum arithmetic.',
        keyPoints: [
          'Requires O(n²) gates (or O(n log n) with approximate truncation) versus O(n 2ⁿ) for the classical FFT.',
          'Maps periodic structures in computational-basis amplitudes into sharp peaks in frequency space.',
          'Core engine of Quantum Phase Estimation (QPE) and Shor\'s factoring algorithm.',
        ],
        simTab: 'circuit',
        simLabel: 'Circuits',
      },
      {
        titleKey: 'concepts.tensorProductTitle',
        slug: 'tensor-product',
        titleDefault: 'Tensor Product',
        definition:
          'The tensor product (⊗) is the bilinear algebraic operation that combines the Hilbert spaces, state vectors, and linear operators of separate quantum subsystems into the joint description of the composite quantum system.',
        formula: '|\\psi\\rangle_A \\otimes |\\phi\\rangle_B = \\begin{pmatrix} \\alpha_0 \\\\ \\alpha_1 \\end{pmatrix} \\otimes \\begin{pmatrix} \\beta_0 \\\\ \\beta_1 \\end{pmatrix} = \\begin{pmatrix} \\alpha_0\\beta_0 \\\\ \\alpha_0\\beta_1 \\\\ \\alpha_1\\beta_0 \\\\ \\alpha_1\\beta_1 \\end{pmatrix}',
        bodyKey: 'concepts.tensorProductBody',
        bodyDefault:
          'In classical mechanics, the state space of composite systems combines via the Cartesian product, so dimensions add (n classical bits need n numbers). In quantum mechanics, composite Hilbert spaces combine via the tensor product ℋ_AB = ℋ_A ⊗ ℋ_B, so dimensions multiply: dim(ℋ_A ⊗ ℋ_B) = dim(ℋ_A)·dim(ℋ_B). Consequently, n qubits span a 2ⁿ-dimensional complex state space—just 50 qubits already require 2⁵⁰ ≈ 10¹⁵ complex amplitudes. Operators acting independently on subsystems likewise combine via the Kronecker (tensor) product A ⊗ B.',
        keyPoints: [
          'Multiplies subsystem dimensions: n qubits live in a 2ⁿ-dimensional complex space.',
          'Product states |ψ⟩ ⊗ |φ⟩ form only a tiny zero-measure subset of the full tensor-product space; generic vectors are entangled.',
          'Matrix representation of A ⊗ B is the Kronecker block product of matrices A and B.',
        ],
        simTab: 'mathsconcept',
        simLabel: 'Maths Concept',
      },
      {
        titleKey: 'concepts.multiQubitStatesTitle',
        slug: 'multi-qubit-states',
        titleDefault: 'Multi-Qubit States',
        definition:
          'A multi-qubit state is a normalized vector (or density operator) in the 2ⁿ-dimensional tensor-product Hilbert space of n qubits, parameterized by 2ⁿ complex amplitudes corresponding to all n-bit binary strings |00…0⟩ through |11…1⟩.',
        formula: '|\\Psi\\rangle = \\sum_{x \\in \\{0,1\\}^n} c_x |x\\rangle, \\qquad \\sum_{x \\in \\{0,1\\}^n} |c_x|^2 = 1',
        bodyKey: 'concepts.multiQubitStatesBody',
        bodyDefault:
          'Multi-qubit states divide sharply into two classes: separable (product) states, which factor into independent single-qubit kets |ψ₁⟩ ⊗ |ψ₂⟩ ⊗ ⋯ ⊗ |ψ_n⟩ (requiring only 2n real parameters), and entangled states, which cannot be factored and encode genuinely nonlocal correlations across the register. Measuring a subset of qubits projects the remaining unmeasured qubits into a renormalized conditional state determined by the observed bitstring—enabling teleportation, syndrome extraction, and measurement-based computation.',
        keyPoints: [
          'Exponential state-space growth (2ⁿ amplitudes) makes classical exact simulation intractable beyond ~50 qubits.',
          'Most states in multi-qubit Hilbert space are highly entangled rather than factorizable.',
          'Partial measurement collapses only the measured qubits while conditioning the remaining register.',
        ],
        simTab: 'qubit',
        simLabel: 'Bits & Qubits',
      },
      {
        titleKey: 'concepts.controlledGatesTitle',
        slug: 'controlled-gates',
        titleDefault: 'Controlled Gates',
        definition:
          'A controlled quantum gate is a multi-qubit unitary operation that applies a specified target unitary U to one or more target qubits conditioned on one or more control qubits being in the |1⟩ state (and acts as the identity when the control is |0⟩).',
        formula: 'CU = |0\\rangle\\langle 0| \\otimes I + |1\\rangle\\langle 1| \\otimes U',
        bodyKey: 'concepts.controlledGatesBody',
        bodyDefault:
          'The simplest controlled gate is the Controlled-NOT (CNOT or CX) gate, which flips the target qubit if and only if the control qubit is |1⟩. Because the control qubit can itself be in a superposition α|0⟩ + β|1⟩, applying CNOT to (|+⟩ ⊗ |0⟩) produces the maximally entangled Bell state (|00⟩ + |11⟩)/√2—showing that controlled gates are the primary engine of entanglement. Other essential controlled gates include Controlled-Z (CZ, symmetric between both qubits), Controlled-Phase (CP, used in QFT), and the doubly controlled Toffoli (CCX) gate, which is universal for reversible classical logic.',
        keyPoints: [
          'CNOT maps |c, t⟩ → |c, t ⊕ c⟩ and converts control superposition into two-qubit entanglement.',
          'If the target is an eigenstate U|u⟩ = e^(iφ)|u⟩, the eigenvalue phase e^(iφ) kicks back onto the control qubit\'s |1⟩ component.',
          'Any single-qubit gate plus CNOT is universal for all quantum computation.',
        ],
        simTab: 'circuit',
        simLabel: 'Circuits',
      },
      {
        titleKey: 'concepts.swapGateTitle',
        slug: 'swap-gate',
        titleDefault: 'SWAP Gate',
        definition:
          'The SWAP gate is a two-qubit unitary operation that exchanges the quantum states of two qubits without measuring or disturbing their coherence or entanglement with the rest of the system.',
        formula: '\\text{SWAP}|a, b\\rangle = |b, a\\rangle, \\qquad \\text{SWAP} = \\text{CNOT}_{12}\\,\\text{CNOT}_{21}\\,\\text{CNOT}_{12}',
        bodyKey: 'concepts.swapGateBody',
        bodyDefault:
          'Written as a 4 × 4 permutation matrix, SWAP leaves |00⟩ and |11⟩ unchanged while interchanging |01⟩ and |10⟩. On planar quantum processors with limited nearest-neighbor qubit connectivity (such as superconducting heavy-hex or square grids), executing a two-qubit gate between distant qubits requires routing their quantum states across the chip via chains of SWAP gates—each typically decomposed into three alternating CNOTs. Minimizing SWAP overhead ("qubit routing") is a major optimization stage in every quantum compiler.',
        keyPoints: [
          'Decomposes cleanly into three alternating CNOT gates (and is its own inverse: SWAP² = I).',
          'The √SWAP gate (the square root of SWAP) is native to exchange-coupled spin qubits and is entangling.',
          'SWAP routing overhead is a primary contributor to circuit depth on limited-connectivity hardware.',
        ],
        simTab: 'circuit',
        simLabel: 'Circuits',
      },
      {
        titleKey: 'concepts.universalGateSetsTitle',
        slug: 'universal-gate-sets',
        titleDefault: 'Universal Gate Sets',
        definition:
          'A universal gate set is a finite (or continuous parametric) collection of elementary quantum gates from which any arbitrary n-qubit unitary transformation can be constructed either exactly or approximated to any desired precision ε > 0.',
        formula: '\\|U - U_{g_k}\\cdots U_{g_1}\\| < \\varepsilon, \\qquad \\text{e.g. } \\{H, T, \\text{CNOT}\\}',
        bodyKey: 'concepts.universalGateSetsBody',
        bodyDefault:
          'By the Solovay–Kitaev theorem, any single-qubit unitary can be approximated to error ε using only O(log^c(1/ε)) gates from a finite universal set such as Clifford + T = {H, S, T, CNOT} (note S = T²). Hardware platforms implement native continuous universal sets tailored to their physics—for example {R_z(θ), √X, CZ} on superconducting transmons or {R_x(θ), R_y(θ), Mølmer–Sørensen XX} on trapped ions. Importantly, the Clifford group {H, S, CNOT} alone is NOT universal and can be simulated efficiently on classical computers; adding any single non-Clifford gate such as T (π/8 gate) or Toffoli completes universality.',
        keyPoints: [
          'Clifford + T ({H, T, CNOT}) is the standard discrete universal gate set for fault-tolerant architectures.',
          'The Solovay–Kitaev theorem guarantees polylogarithmic gate-count overhead in 1/ε for single-qubit synthesis.',
          'At least one entangling multi-qubit gate and one non-Clifford gate are strictly required for universality.',
        ],
        simTab: 'gates',
        simLabel: 'Gates',
      },
      {
        titleKey: 'concepts.quantumParallelismTitle',
        slug: 'quantum-parallelism',
        titleDefault: 'Quantum Parallelism',
        definition:
          'Quantum parallelism is the capability of a unitary quantum circuit U_f to evaluate a function f(x) simultaneously across an exponential superposition of all 2ⁿ input bitstrings in a single query of the circuit.',
        formula: 'U_f\\!\\left(\\frac{1}{\\sqrt{2^n}}\\sum_{x=0}^{2^n-1}|x\\rangle|0\\rangle\\right) = \\frac{1}{\\sqrt{2^n}}\\sum_{x=0}^{2^n-1}|x\\rangle|f(x)\\rangle',
        bodyKey: 'concepts.quantumParallelismBody',
        bodyDefault:
          'A widespread misconception is that quantum computers achieve speedups simply by computing every f(x) in parallel and reading out the best answer. In reality, directly measuring the output register immediately collapses the superposition to ONE random pair (x, f(x))—yielding no more information than a single classical evaluation! Extracting a computational advantage from quantum parallelism always requires a second ingredient: global interference (such as the QFT in Shor\'s algorithm or the diffusion operator in Grover\'s search) that distills a global property of f—like its period or marked index—into a high-probability measurement outcome.',
        keyPoints: [
          'Evaluates f(x) across 2ⁿ inputs in one unitary query, producing an entangled input–output superposition.',
          'Alone, parallelism gives zero speedup because measurement extracts only one random (x, f(x)) pair.',
          'Must be combined with interference (phase kickback, QFT, or amplitude amplification) to yield a quantum advantage.',
        ],
        simTab: 'grover',
        simLabel: "Grover's Search",
      },
      {
        titleKey: 'concepts.oracleTitle',
        slug: 'oracle',
        titleDefault: 'Oracle',
        definition:
          'A quantum oracle is a reversible unitary "black-box" subroutine U_f that encodes a problem-specific classical function f(x) into a quantum circuit so algorithms can query f in superposition and benchmark query complexity.',
        formula: 'U_f|x\\rangle|y\\rangle = |x\\rangle|y \\oplus f(x)\\rangle \\quad\\text{or}\\quad O_f|x\\rangle = (-1)^{f(x)}|x\\rangle',
        bodyKey: 'concepts.oracleBody',
        bodyDefault:
          'Oracles appear in two standard, interconvertible forms: a bit-flip oracle U_f|x⟩|y⟩ = |x⟩|y ⊕ f(x)⟩ and a phase oracle O_f|x⟩ = (−1)^(f(x))|x⟩ (obtained automatically by initializing the ancilla qubit |y⟩ in |−⟩ = (|0⟩ − |1⟩)/√2, a trick called phase kickback). In query-complexity algorithms such as Deutsch–Jozsa, Bernstein–Vazirani, Simon\'s algorithm, and Grover\'s search, performance is measured by the minimum number of oracle calls needed. For real-world applications, the abstract oracle must be compiled explicitly into an efficient reversible gate circuit that checks whether a candidate solution x satisfies the problem constraints.',
        keyPoints: [
          'Phase oracles mark target states by flipping their sign (−1), leaving computational-basis probabilities unchanged until interference acts.',
          'Query complexity separates quantum from classical computers cleanly (e.g., O(√N) vs. O(N) in Grover search).',
          'Practical quantum speedups require the oracle itself to be efficiently implementable as a low-depth reversible circuit.',
        ],
        simTab: 'grover',
        simLabel: "Grover's Search",
      },
      {
        titleKey: 'concepts.ancillaQubitsTitle',
        slug: 'ancilla-qubits',
        titleDefault: 'Ancilla Qubits',
        definition:
          'An ancilla qubit (from Latin ancilla, "helper") is an auxiliary qubit added to a quantum register to mediate reversible arithmetic, extract error-correction syndromes, implement multi-controlled gates, or enable generalized (POVM) measurements.',
        formula: '|\\psi\\rangle_{\\text{data}} \\otimes |0\\rangle_{\\text{anc}} \\xrightarrow{U} |\\psi\'\\rangle_{\\text{data}} \\otimes |s\\rangle_{\\text{anc}}',
        bodyKey: 'concepts.ancillaQubitsBody',
        bodyDefault:
          'Because quantum gates must be reversible, non-bijective classical computations and multi-qubit parity checks routinely rely on ancilla qubits initialized in |0⟩. In quantum error correction (such as repetition codes and surface codes), dedicated syndrome ancillas are entangled with neighboring data qubits and measured mid-circuit to diagnose errors without collapsing the logical data state. In algorithmic subroutines, dirty or clean ancillas used for intermediate scratch values must be "uncomputed" back to |0⟩ before being discarded—otherwise lingering entanglement with the ancilla causes decoherence on the main data register.',
        keyPoints: [
          'Syndrome ancillas allow non-destructive parity readout in quantum error-correcting codes.',
          'Scratch ancillas in coherent algorithms must be uncomputed back to |0⟩ to prevent unwanted entanglement and decoherence.',
          'Often recycled across multiple rounds via fast mid-circuit measurement and active reset.',
        ],
        simTab: 'qec',
        simLabel: 'Error Correction',
      },
      {
        titleKey: 'concepts.quantumMeasurementTitle',
        slug: 'quantum-measurement',
        titleDefault: 'Quantum Measurement',
        definition:
          'Quantum measurement is the physical interaction between a quantum system and a macroscopic classical apparatus that extracts a classical outcome according to the Born rule while irreversibly updating (collapsing) the post-measurement quantum state.',
        formula: 'P(m) = \\langle\\psi|M_m^\\dagger M_m|\\psi\\rangle, \\qquad |\\psi_m\\rangle = \\frac{M_m|\\psi\\rangle}{\\sqrt{P(m)}}',
        bodyKey: 'concepts.quantumMeasurementBody',
        bodyDefault:
          'In the general operational formalism, a measurement is described by a collection of Kraus measurement operators {M_m} satisfying the completeness relation ∑_m M_m† M_m = I. Special cases include ideal projective (von Neumann) measurements (where M_m = Π̂_m are orthogonal projectors) and Positive Operator-Valued Measures (POVMs, defined by E_m = M_m† M_m), which can be physically realized via a unitary interaction with an ancilla followed by projective readout. In physical qubits, measurement is implemented via dispersive microwave readout (superconducting qubits), state-dependent fluorescence (trapped ions/atoms), or Pauli Spin Blockade charge sensing (spin qubits).',
        keyPoints: [
          'Converts fragile quantum amplitudes into durable classical bits, terminating coherent evolution in the measured subsystem.',
          'POVM measurements can have more outcomes than the Hilbert-space dimension (useful in unambiguous state discrimination).',
          'Readout fidelity and readout duration are key hardware metrics alongside gate fidelity and coherence times.',
        ],
        simTab: 'measure',
        simLabel: 'Measure',
      },
      {
        titleKey: 'concepts.midCircuitMeasurementTitle',
        slug: 'mid-circuit-measurement',
        titleDefault: 'Mid-Circuit Measurement',
        definition:
          'Mid-circuit measurement (MCM) is the capability of a quantum processor to projectively measure a subset of qubits during the execution of a quantum circuit while preserving the quantum coherence of the remaining unmeasured qubits.',
        formula: '\\rho \\xrightarrow{\\text{measure } A} p_m\\,|m\\rangle\\langle m|_A \\otimes \\rho_{B|m}',
        bodyKey: 'concepts.midCircuitMeasurementBody',
        bodyDefault:
          'Early quantum devices could only measure all qubits simultaneously at the end of a circuit. Modern fault-tolerant architectures strictly require mid-circuit measurement (paired with active reset) so syndrome ancilla qubits can be read out and reused across thousands of error-correction cycles without disturbing neighboring logical data qubits. MCM also unlocks qubit reuse (reducing required qubit count in deep circuits), quantum teleportation, repeat-until-success gate synthesis, and dynamic circuits—provided measurement-induced crosstalk (such as stray readout photons or heating) on spectator qubits is tightly suppressed.',
        keyPoints: [
          'Indispensable for repetitive stabilizer syndrome extraction in fault-tolerant quantum error correction.',
          'Must avoid measurement crosstalk and dephasing on neighboring unmeasured spectator qubits.',
          'Enables qubit recycling, dynamic circuits, and constant-depth preparation of long-range entangled states.',
        ],
        simTab: 'qec',
        simLabel: 'Error Correction',
      },
      {
        titleKey: 'concepts.classicalFeedforwardTitle',
        slug: 'classical-feedforward',
        titleDefault: 'Classical Feedforward',
        definition:
          'Classical feedforward is a real-time hybrid control loop in which classical bit outcomes obtained from mid-circuit measurements are processed by fast classical electronics to conditionally select and apply subsequent quantum gates within the qubits\' coherence time.',
        formula: '|\\psi\\rangle \\xrightarrow{\\text{MCM } \\to\\, m} U_m |\\psi_m\\rangle',
        bodyKey: 'concepts.classicalFeedforwardBody',
        bodyDefault:
          'Feedforward turns static quantum circuits into adaptive "dynamic circuits." Classic examples include quantum teleportation—where Bob applies conditional Pauli X and Z corrections based on Alice\'s two classical Bell-measurement bits—active qubit reset (flipping |1⟩ → |0⟩ if readout returns 1), magic-state injection, Measurement-Based Quantum Computing (MBQC), and real-time syndrome decoding in fault-tolerant error correction. Engineering low-latency classical decoders (often on FPGAs or cryogenic CMOS running in hundreds of nanoseconds) is a major hardware challenge so corrections arrive before qubits decohere.',
        keyPoints: [
          'Required by quantum teleportation, active reset, magic-state injection, and real-time QEC recovery.',
          'Control latency (readout + classical decoding + pulse trigger) must be far shorter than qubit coherence time T₂.',
          'Can dramatically reduce circuit depth for preparing long-range entangled states such as GHZ and topological codes.',
        ],
        simTab: 'teleport',
        simLabel: 'Teleport',
      },
    ],
  },
  {
    groupKey: 'concepts.quantumInfoGroupTitle',
    groupDefault: 'Quantum Information Theory',
    concepts: [
      {
        titleKey: 'concepts.quantumInformationTitle',
        slug: 'quantum-information',
        titleDefault: 'Quantum Information',
        definition:
          'Quantum information is the physical information encoded in the state of a quantum-mechanical system, governed by the postulates of quantum theory and quantified by measures such as von Neumann entropy and coherent information.',
        formula: 'S(\\rho) = -\\operatorname{Tr}(\\rho \\log_2 \\rho)',
        bodyKey: 'concepts.quantumInformationBody',
        bodyDefault:
          'While Claude Shannon\'s classical information theory (1948) analyzes bits that can be freely copied, broadcast, and read without disturbance, quantum information obeys fundamentally different conservation and capacity laws: it cannot be cloned (no-cloning) or deleted (no-deleting), can be locked into nonlocal entanglement, and exhibits phenomena impossible classically—such as superdense coding (sending 2 classical bits per qubit using pre-shared entanglement) and Schumacher compression (compressing pure quantum sources to their von Neumann entropy S(ρ) qubits per symbol).',
        keyPoints: [
          'Generalizes Shannon entropy H(X) to the von Neumann entropy S(ρ) = −Tr(ρ log₂ ρ).',
          'Holevo\'s bound limits classical information extractable from n unentangled qubits to at most n classical bits.',
          'Enables superdense coding, quantum teleportation, and provably secure key distribution.',
        ],
        simTab: 'superdense',
        simLabel: 'Superdense Coding',
      },
      {
        titleKey: 'concepts.quantumChannelTitle',
        slug: 'quantum-channel',
        titleDefault: 'Quantum Channel',
        definition:
          'A quantum channel ℰ is a completely positive, trace-preserving (CPTP) linear map on density matrices that provides the most general mathematical description of how a quantum state evolves through noisy communication links, imperfect gates, or open-system environmental coupling.',
        formula: '\\mathcal{E}(\\rho) = \\sum_k K_k \\rho K_k^\\dagger, \\qquad \\sum_k K_k^\\dagger K_k = I',
        bodyKey: 'concepts.quantumChannelBody',
        bodyDefault:
          'By Choi\'s and Kraus\'s representation theorems, every physically realizable quantum channel can be expressed in operator-sum (Kraus) form ℰ(ρ) = ∑_k K_k ρ K_k†, and equivalently via Stinespring dilation as a joint unitary interaction with an environment followed by a partial trace. Canonical single-qubit noise channels include the depolarizing channel (uniform Bloch-ball contraction), the dephasing (phase-flip) channel (equatorial contraction toward the Z-axis), and the amplitude-damping channel (energy relaxation toward |0⟩). Unlike a classical channel, a quantum channel possesses distinct capacities: classical capacity C, entanglement-assisted capacity C_E, and quantum capacity Q.',
        keyPoints: [
          'Complete positivity ensures ℰ ⊗ I preserves valid density matrices even when acting on half of an entangled state.',
          'Every open-system noise model—T₁ relaxation, T₂ dephasing, depolarization—is a CPTP quantum channel.',
          'Represented equivalently via Kraus operators, Choi matrices, Pauli transfer matrices, or Stinespring dilations.',
        ],
        simTab: 'noise',
        simLabel: 'Noise & Decoherence',
      },
      {
        titleKey: 'concepts.fidelityTitle',
        slug: 'fidelity',
        titleDefault: 'Fidelity',
        definition:
          'Quantum state fidelity F(ρ, σ) is a dimensionless similarity measure in [0, 1] quantifying how close two quantum states ρ and σ are, reaching F = 1 if and only if the two states are identical and F = 0 when they have orthogonal supports.',
        formula: 'F(\\rho, \\sigma) = \\left(\\operatorname{Tr}\\sqrt{\\sqrt{\\rho}\\,\\sigma\\,\\sqrt{\\rho}}\\right)^2, \\qquad F(|\\psi\\rangle, \\rho) = \\langle\\psi|\\rho|\\psi\\rangle',
        bodyKey: 'concepts.fidelityBody',
        bodyDefault:
          'Defined for general mixed states by Armin Uhlmann (1976) and Richard Jozsa (1994), fidelity simplifies dramatically when comparing an experimental state ρ against an ideal pure target state |ψ⟩: F(|ψ⟩, ρ) = ⟨ψ|ρ|ψ⟩, which is simply the probability that ρ passes a test for being in |ψ⟩. For two pure states, it reduces to the squared overlap |⟨ψ|φ⟩|². In quantum hardware benchmarking, average gate fidelity—typically measured via randomized benchmarking (RB) or cross-entropy benchmarking (XEB)—tracks how close physical gates are to ideal target unitaries, with fault-tolerant surface codes generally requiring two-qubit gate fidelities above ~99% (error < 1%).',
        keyPoints: [
          'Symmetric, invariant under shared unitaries, and equals 1 if and only if ρ = σ.',
          'For pure target state |ψ⟩ and noisy state ρ, F = ⟨ψ|ρ|ψ⟩ directly gives the target-state overlap.',
          'Infidelity (1 − F) is the headline error metric for qubits, gates, and state preparation.',
        ],
        simTab: 'noise',
        simLabel: 'Noise & Decoherence',
      },
      {
        titleKey: 'concepts.traceDistanceTitle',
        slug: 'trace-distance',
        titleDefault: 'Trace Distance',
        definition:
          'The trace distance T(ρ, σ) is a metric on the space of density matrices defined as half the trace norm of (ρ − σ), operationally determining the maximum possible probability of distinguishing two quantum states ρ and σ in a single measurement.',
        formula: 'T(\\rho, \\sigma) = \\frac{1}{2}\\|\\rho - \\sigma\\|_1 = \\frac{1}{2}\\operatorname{Tr}\\sqrt{(\\rho - \\sigma)^\\dagger(\\rho - \\sigma)}',
        bodyKey: 'concepts.traceDistanceBody',
        bodyDefault:
          'By the Helstrom bound, if a system is prepared with equal probability in either ρ or σ, the highest achievable success probability of guessing which state was sent using any allowed quantum measurement is P_succ = ½(1 + T(ρ, σ)). For single-qubit states with Bloch vectors r and s, the trace distance has a remarkably simple geometric meaning: T(ρ, σ) = ½|r − s|, half the ordinary Euclidean distance between the two points inside the Bloch ball. Trace distance satisfies the triangle inequality, contracts under every quantum channel (data-processing inequality), and bounds fidelity via the Fuchs–van de Graaf inequalities: 1 − √F ≤ T ≤ √(1 − F).',
        keyPoints: [
          'True metric satisfying the triangle inequality and contractivity T(ℰ(ρ), ℰ(σ)) ≤ T(ρ, σ) under all noise channels.',
          'For single qubits, T(ρ, σ) equals half the Euclidean distance between their Bloch vectors.',
          'Sets the exact Helstrom limit P_succ = ½(1 + T(ρ, σ)) on single-shot state discrimination.',
        ],
        simTab: 'noise',
        simLabel: 'Noise & Decoherence',
      },
      {
        titleKey: 'concepts.entanglementEntropyTitle',
        slug: 'entanglement-entropy',
        titleDefault: 'Entanglement Entropy',
        definition:
          'Entanglement entropy is the von Neumann entropy S(ρ_A) of the reduced density matrix ρ_A = Tr_B(|Ψ⟩⟨Ψ|_AB) of one subsystem of a bipartite pure quantum state, providing the canonical quantitative measure of bipartite entanglement.',
        formula: 'S(\\rho_A) = -\\operatorname{Tr}(\\rho_A \\log_2 \\rho_A) = -\\sum_i \\lambda_i^2 \\log_2 \\lambda_i^2',
        bodyKey: 'concepts.entanglementEntropyBody',
        bodyDefault:
          'Given a pure state |Ψ⟩_AB with Schmidt decomposition ∑_i λ_i |u_i⟩_A |v_i⟩_B, both subsystems share the exact same entropy S(ρ_A) = S(ρ_B). If |Ψ⟩_AB is unentangled (a product state), ρ_A is pure and S(ρ_A) = 0; if |Ψ⟩_AB is a maximally entangled Bell pair, ρ_A = I/2 and S(ρ_A) = 1 ebit (the maximum for two qubits). Beyond quantum information theory, entanglement entropy obeys "area laws" in gapped ground states of local many-body Hamiltonians (enabling tensor-network/DMRG simulation) and plays a pivotal role in topological order and black-hole holography (the Ryu–Takayanagi formula).',
        keyPoints: [
          'Equals 0 for separable pure states and log₂(d) for maximally entangled d × d pure states.',
          'Strictly invariant under local unitary operations U_A ⊗ U_B and non-increasing on average under LOCC.',
          'Low entanglement entropy ("area law") explains why many physical ground states can be simulated classically via tensor networks.',
        ],
        simTab: 'entangle',
        simLabel: 'Entangle',
      },
      {
        titleKey: 'concepts.stateTomographyTitle',
        slug: 'quantum-state-tomography',
        titleDefault: 'Quantum State Tomography',
        definition:
          'Quantum state tomography (QST) is an experimental reconstruction procedure that estimates the complete density matrix ρ of an unknown quantum state by preparing many identical copies and measuring them across an informationally complete set of bases.',
        formula: '\\rho = \\frac{1}{2}\\left(I + \\langle X\\rangle X + \\langle Y\\rangle Y + \\langle Z\\rangle Z\\right) \\quad (n=1)',
        bodyKey: 'concepts.stateTomographyBody',
        bodyDefault:
          'Because a single projective measurement collapses the state and reveals only one bit, reconstructing an unknown single-qubit density matrix requires measuring three independent observables (⟨X⟩, ⟨Y⟩, ⟨Z⟩) over many repeated shots to determine the full Bloch vector. For an n-qubit system, ρ contains 4ⁿ − 1 independent real parameters, so full brute-force tomography requires exponentially many measurement settings (3ⁿ Pauli bases) and shots—usually fitted via maximum-likelihood estimation (MLE) to guarantee physical positivity (ρ ≥ 0). For larger devices, scalable alternatives such as classical shadows, compressed sensing, and neural-network tomography are used to estimate targeted properties efficiently.',
        keyPoints: [
          'Single-qubit tomography requires estimating ⟨X⟩, ⟨Y⟩, and ⟨Z⟩ over repeated state preparations.',
          'Full n-qubit tomography scales exponentially as O(4ⁿ) parameters, becoming infeasible beyond ~10 qubits.',
          'Modern techniques like classical shadows predict many linear observables with only logarithmic sample overhead.',
        ],
        simTab: 'measure',
        simLabel: 'Measure',
      },
      {
        titleKey: 'concepts.processTomographyTitle',
        slug: 'process-tomography',
        titleDefault: 'Process Tomography',
        definition:
          'Quantum process tomography (QPT) is a diagnostic technique that completely characterizes an unknown quantum channel or gate ℰ by preparing a tomographically complete set of known input states, applying ℰ, and performing state tomography on each output.',
        formula: '\\mathcal{E}(\\rho) = \\sum_{m,n} \\chi_{mn}\\, E_m \\rho E_n^\\dagger',
        bodyKey: 'concepts.processTomographyBody',
        bodyDefault:
          'By linearity, knowing how a channel transforms a basis of d² input density matrices (for one qubit, e.g., |0⟩, |1⟩, |+⟩, |+i⟩) uniquely determines the entire process matrix χ (or equivalently the Pauli transfer matrix or Choi matrix) for all possible inputs. QPT exposes exact coherent over-rotations, crosstalk, amplitude damping, and dephasing mechanisms in a hardware gate. Because standard QPT is vulnerable to State Preparation and Measurement (SPAM) errors and scales as 16ⁿ parameters, experimentalists often pair it with Gate Set Tomography (GST) for SPAM-free characterization or Randomized Benchmarking (RB) for scalable average fidelity estimation.',
        keyPoints: [
          'Reconstructs the complete process matrix χ (12 independent parameters for a single-qubit CPTP map; 16ⁿ − 4ⁿ for n qubits).',
          'Standard QPT is sensitive to SPAM errors; Gate Set Tomography (GST) characterizes gates, state prep, and readout self-consistently.',
          'Essential for debugging coherent control errors vs. incoherent decoherence in physical qubit gates.',
        ],
        simTab: 'noise',
        simLabel: 'Noise & Decoherence',
      },
    ],
  },
  {
    groupKey: 'concepts.advancedGroupTitle',
    groupDefault: 'Advanced Quantum Computing',
    concepts: [
      {
        titleKey: 'concepts.vqeQaoaTitle',
        slug: 'variational-quantum-algorithms-vqe-qaoa',
        titleDefault: 'Variational Quantum Algorithms (VQE & QAOA)',
        definition:
          'Variational Quantum Algorithms (VQAs) are hybrid quantum–classical algorithms in which a shallow parameterized quantum circuit (ansatz) prepares trial states |ψ(θ)⟩ while a classical optimizer iteratively updates parameters θ to minimize a measured cost function C(θ) = ⟨ψ(θ)|Ĥ|ψ(θ)⟩.',
        formula: 'E_0 \\le E(\\boldsymbol{\\theta}) = \\langle\\psi(\\boldsymbol{\\theta})|\\hat{H}|\\psi(\\boldsymbol{\\theta})\\rangle',
        bodyKey: 'concepts.vqeQaoaBody',
        bodyDefault:
          'By offloading optimization loops to a classical processor and keeping quantum circuit depth short, VQAs are tailored for noisy intermediate-scale quantum (NISQ) hardware. The Variational Quantum Eigensolver (VQE, Peruzzo et al., 2014) exploits the Rayleigh–Ritz variational principle to upper-bound the ground-state energy E₀ of molecular or condensed-matter Hamiltonians in quantum chemistry. The Quantum Approximate Optimization Algorithm (QAOA, Farhi et al., 2014) targets combinatorial optimization problems (such as Max-Cut, routing, and scheduling) by alternating p layers of a problem cost unitary e^(−iγĤ_C) and a mixer unitary e^(−iβĤ_M). Major open challenges include barren plateaus (exponentially vanishing gradients in deep random ansätze), shot noise, and hardware errors.',
        keyPoints: [
          'VQE targets ground-state energies of chemical and physical Hamiltonians via the Rayleigh–Ritz variational principle.',
          'QAOA targets combinatorial optimization using alternating problem-cost and transverse-mixer layers.',
          'Key scaling hurdles include barren plateaus, measurement shot overhead, and non-convex classical optimization landscapes.',
        ],
        simTab: 'circuit',
        simLabel: 'Circuits',
      },
      {
        titleKey: 'concepts.nisqTitle',
        slug: 'nisq-computing',
        titleDefault: 'NISQ Computing',
        definition:
          'Noisy Intermediate-Scale Quantum (NISQ) computing—a term coined by John Preskill in 2018—refers to the current technological era of quantum processors containing roughly 50 to 1,000+ physical qubits that operate without full fault-tolerant error correction.',
        formula: 'N_{\\text{ops}} \\lesssim \\frac{1}{\\epsilon_{\\text{gate}}} \\quad (\\text{effective depth limit without QEC})',
        bodyKey: 'concepts.nisqBody',
        bodyDefault:
          'NISQ processors are too large to simulate exhaustively by brute force on classical supercomputers, yet their physical gate errors (~10⁻³–10⁻²) and finite coherence times restrict circuits to modest depths before noise drives the state toward a featureless maximally mixed state. Rather than waiting for millions of error-corrected qubits, NISQ research combines shallow variational algorithms, analog/digital Hamiltonian simulation, error-suppression techniques (dynamical decoupling, DRAG pulses), and classical error mitigation (zero-noise extrapolation, probabilistic error cancellation) to probe quantum utility while serving as the proving ground for early logical-qubit experiments.',
        keyPoints: [
          'Intermediate scale (tens to ~1,000 physical qubits) with gate fidelities high enough for shallow circuits, but lacking full QEC.',
          'Relies on error suppression (DRAG, CPMG) and error mitigation rather than full active error correction.',
          'Acts as the essential hardware bridge toward fault-tolerant logical-qubit architectures.',
        ],
        simTab: 'noise',
        simLabel: 'Noise & Decoherence',
      },
      {
        titleKey: 'concepts.faultTolerantTitle',
        slug: 'fault-tolerant-quantum-computing',
        titleDefault: 'Fault-Tolerant Quantum Computing',
        definition:
          'Fault-tolerant quantum computing (FTQC) is an architectural paradigm that enables arbitrarily long, reliable quantum computations using imperfect physical hardware by designing encoded logical gates, state preparation, and syndrome-extraction circuits so single physical faults cannot cascade uncontrollably.',
        formula: 'p_L \\approx C\\left(\\frac{p}{p_{\\text{th}}}\\right)^{(d+1)/2} \\xrightarrow{d \\to \\infty} 0 \\quad (p < p_{\\text{th}})',
        bodyKey: 'concepts.faultTolerantBody',
        bodyDefault:
          'Quantum error correction alone is insufficient if the encoding and decoding circuits themselves are noisy and propagate one physical error onto multiple qubits of the same code block. Fault-tolerant protocols solve this via transversal gates, lattice surgery, flag-qubit syndrome extraction, and magic-state distillation. The landmark Quantum Threshold Theorem (Aharonov & Ben-Or; Kitaev; Knill, Laflamme & Zurek, late 1990s) proves that once physical error rates p drop below a code-dependent threshold p_th (around ~0.5%–1% for the surface code), increasing the code distance d suppresses the logical error rate p_L exponentially—enabling deep algorithms such as Shor\'s factoring and precision quantum chemistry.',
        keyPoints: [
          'Threshold theorem: when p < p_th, logical error rates decrease exponentially with code distance d.',
          'Requires every component—gates, syndrome checks, readout, and classical decoders—to prevent uncontrolled error propagation.',
          'Necessary for running deep algorithms requiring millions to billions of logical gates.',
        ],
        simTab: 'qec',
        simLabel: 'Error Correction',
      },
      {
        titleKey: 'concepts.surfaceCodeTitle',
        slug: 'surface-code',
        titleDefault: 'Surface Code',
        definition:
          'The surface code is a topological stabilizer quantum error-correcting code—derived from Alexei Kitaev\'s toric code—that encodes logical qubits across a two-dimensional planar grid of physical qubits using strictly local nearest-neighbor parity checks.',
        formula: '[[n, k, d]] = [[2d^2 - 1,\\; 1,\\; d]] \\;\\text{(unrotated)} \\quad\\text{or}\\quad [[d^2,\\; 1,\\; d]] \\;\\text{(rotated)}',
        bodyKey: 'concepts.surfaceCodeBody',
        bodyDefault:
          'Data qubits sit on a 2D lattice interspersed with X-type (phase-error) and Z-type (bit-error) stabilizer ancilla qubits, each interacting only with its four immediate neighbors. This planar nearest-neighbor geometry matches superconducting transmon chips and 2D quantum-dot arrays, while delivering one of the highest known fault-tolerant error thresholds (p_th ≈ 0.5%–1%). Logical errors occur only when an undetected chain of physical errors spans completely across the lattice of distance d, so growing d suppresses logical error exponentially once below threshold—recently demonstrated experimentally in distance-3, 5, and 7 superconducting processors. Logical gates are executed via lattice surgery and magic-state injection.',
        keyPoints: [
          'Requires only 2D nearest-neighbor interactions and achieves a remarkably high threshold (~1% circuit-level).',
          'A rotated distance-d surface code uses d² data qubits and d² − 1 syndrome ancillas per logical qubit.',
          'High physical-to-logical qubit overhead (~100–1,000 physical qubits per logical qubit) motivates ongoing research into qLDPC codes.',
        ],
        simTab: 'qec',
        simLabel: 'Error Correction',
      },
      {
        titleKey: 'concepts.logicalPhysicalQubitsTitle',
        slug: 'logical-vs-physical-qubits',
        titleDefault: 'Logical vs. Physical Qubits',
        definition:
          'A physical qubit is a single underlying hardware two-level quantum system directly exposed to environmental noise, whereas a logical qubit is a protected, error-corrected virtual qubit encoded collectively across a redundant block of entangled physical qubits.',
        formula: 'p_{\\text{logical}} \\ll p_{\\text{physical}} \\quad \\text{(below-threshold regime)}',
        bodyKey: 'concepts.logicalPhysicalQubitsBody',
        bodyDefault:
          'Raw qubit counts on quantum processors almost always quote physical qubits, whose coherence times (microseconds to milliseconds) and gate error rates (~10⁻³) limit algorithm depth. A logical qubit combines tens to thousands of physical data and syndrome ancilla qubits under continuous error-correction cycles so that logical error rates can reach 10⁻⁶, 10⁻¹⁰, or lower. The key experimental milestone ("break-even" and "below-threshold scaling") is proving that a logical qubit lives longer and operates with lower error than the best single physical qubit on the same chip.',
        keyPoints: [
          'Physical qubits are hardware elements (transmons, trapped ions, quantum-dot spins); logical qubits are encoded subspaces.',
          'Fault-tolerant algorithms are benchmarked by logical qubit count and logical error rate, not raw physical qubit count.',
          'Scaling from NISQ to FTQC requires hundreds of physical qubits per logical qubit in surface codes (fewer in high-rate qLDPC codes).',
        ],
        simTab: 'qec',
        simLabel: 'Error Correction',
      },
      {
        titleKey: 'concepts.magicStatesTitle',
        slug: 'magic-states',
        titleDefault: 'Magic States',
        definition:
          'A magic state is a specially prepared non-stabilizer ancilla quantum state (such as |T⟩ = (|0⟩ + e^(iπ/4)|1⟩)/√2) consumed via gate teleportation to execute non-Clifford logical gates in fault-tolerant quantum computers.',
        formula: '|T\\rangle = T|+\\rangle = \\frac{|0\\rangle + e^{i\\pi/4}|1\\rangle}{\\sqrt{2}}',
        bodyKey: 'concepts.magicStatesBody',
        bodyDefault:
          'By the Eastin–Knill theorem, no quantum error-correcting code can implement a universal set of logical gates purely via simple transversal (bitwise) operations. In leading 2D codes like the surface code, Clifford gates {H, S, CNOT} are cheap, whereas the non-Clifford T gate cannot be applied transversally. Sergey Bravyi and Alexei Kitaev (2005) solved this via magic-state distillation: noisy copies of |T⟩ are prepared non-fault-tolerantly, distilled using Clifford-only error-detecting circuits (such as the 15-to-1 Reed–Muller factory) into ultra-pure |T⟩ states, and then injected into data qubits via CNOT, measurement, and conditional S feedforward.',
        keyPoints: [
          'Circumvents the Eastin–Knill no-go theorem forbidding universal transversal gate sets.',
          'Magic-state distillation factories convert many noisy |T⟩ states into fewer high-fidelity |T⟩ states using only Clifford operations.',
          'Historically dominates the physical-qubit footprint of fault-tolerant resource estimates, driving modern "magic-state cultivation" research.',
        ],
        simTab: 'gates',
        simLabel: 'Gates',
      },
      {
        titleKey: 'concepts.hamiltonianSimulationTitle',
        slug: 'hamiltonian-simulation',
        titleDefault: 'Hamiltonian Simulation',
        definition:
          'Hamiltonian simulation is the computational task of approximating the unitary time-evolution operator U(t) = exp(−iĤt/ħ) (or computing static energy spectra) of a target many-body quantum Hamiltonian Ĥ on a programmable quantum computer.',
        formula: 'e^{-i(\\hat{H}_1 + \\hat{H}_2)t} \\approx \\left(e^{-i\\hat{H}_1 t/r}\\, e^{-i\\hat{H}_2 t/r}\\right)^r \\quad \\text{(Trotter–Suzuki)}',
        bodyKey: 'concepts.hamiltonianSimulationBody',
        bodyDefault:
          'Proposed by Richard Feynman in 1982 ("nature isn\'t classical, dammit, and if you want to make a simulation of nature, you\'d better make it quantum mechanical") and proved efficient for local Hamiltonians by Seth Lloyd (1996), Hamiltonian simulation is widely regarded as the most natural high-impact application of quantum computing. Digital algorithms decompose exp(−iĤt) into elementary gates via Trotter–Suzuki product formulas, Linear Combination of Unitaries (LCU), Quantum Walk/Qubitization, or Quantum Singular Value Transformation (QSVT). Target domains include strongly correlated materials (high-T_c superconductors), nitrogen fixation catalysis (FeMoco), battery chemistry, and lattice gauge theories in high-energy physics.',
        keyPoints: [
          'Directly avoids the exponential 2ⁿ classical memory bottleneck of exact many-body wavefunction storage.',
          'Trotterization splits non-commuting Hamiltonian terms into small time slices Δt = t/r; qubitization achieves optimal query scaling.',
          'Central application across quantum chemistry, condensed-matter physics, and lattice field theory.',
        ],
        simTab: 'sweetspot',
        simLabel: 'Rabi & Sweet Spots',
      },
      {
        titleKey: 'concepts.qpeTitle',
        slug: 'quantum-phase-estimation',
        titleDefault: 'Quantum Phase Estimation (QPE)',
        definition:
          'Quantum Phase Estimation (QPE), introduced by Alexei Kitaev (1995), is a fundamental quantum algorithm that estimates the eigenphase φ ∈ [0, 1) of a unitary operator U acting on an eigenstate |u⟩ satisfying U|u⟩ = e^(2πiφ)|u⟩ to m bits of binary precision.',
        formula: 'U|u\\rangle = e^{2\\pi i\\varphi}|u\\rangle \\xrightarrow{\\text{Controlled-}U^{2^k} + \\text{QFT}^\\dagger} |\\tilde{\\varphi}\\rangle|u\\rangle',
        bodyKey: 'concepts.qpeBody',
        bodyDefault:
          'QPE prepares an m-qubit precision register in equal superposition |+⟩^⊗m, applies successively higher powers of controlled-U^(2^k) onto the target eigenstate |u⟩—encoding binary multiples of 2πφ into the relative phases of the counting register via phase kickback—and then applies the inverse Quantum Fourier Transform (QFT†) to read out φ in binary with O(1/ε) Heisenberg-limited scaling. Applying QPE to U = exp(−iĤt/ħ) directly extracts molecular and many-body energy eigenvalues E_n, and applying it to modular multiplication gives the period-finding core of Shor\'s factoring algorithm.',
        keyPoints: [
          'Combines phase kickback from controlled-U^(2^k) powers with an inverse Quantum Fourier Transform (QFT†).',
          'Reaches Heisenberg-limited precision scaling O(1/ε) (quadratic improvement over classical O(1/ε²) sampling).',
          'Underpins Shor\'s algorithm, fault-tolerant quantum chemistry, and quantum linear-system solvers (HHL).',
        ],
        simTab: 'circuit',
        simLabel: 'Circuits',
      },
      {
        titleKey: 'concepts.adiabaticQCTitle',
        slug: 'adiabatic-quantum-computing',
        titleDefault: 'Adiabatic Quantum Computing',
        definition:
          'Adiabatic Quantum Computing (AQC) is a continuous-time model of quantum computation in which a system is initialized in the easily prepared ground state of a simple initial Hamiltonian Ĥ₀ and slowly interpolated to a problem Hamiltonian Ĥ_P whose ground state encodes the solution.',
        formula: '\\hat{H}(s) = (1 - s)\\hat{H}_0 + s\\hat{H}_P, \\qquad T \\gg \\frac{\\max_s \\|\\partial_s \\hat{H}(s)\\|}{\\Delta_{\\min}^2}',
        bodyKey: 'concepts.adiabaticQCBody',
        bodyDefault:
          'By the quantum adiabatic theorem (Max Born and Vladimir Fock, 1928), if the interpolation time T is sufficiently large compared to the inverse square of the minimum energy gap Δ_min between the ground state and the first excited state along the path s ∈ [0, 1], the system stays in the instantaneous ground state throughout and finishes in the exact solution state. Aharonov et al. (2004) proved that general (non-stoquastic) AQC is polynomially equivalent to the universal gate-based quantum circuit model. A restricted, finite-temperature variant called quantum annealing is implemented on large Ising-spin superconducting arrays for heuristic combinatorial optimization.',
        keyPoints: [
          'Runtime is governed by the minimum spectral gap Δ_min along the interpolation path (scaling typically as O(1/Δ_min²)).',
          'General AQC is computationally equivalent to universal gate-model quantum computing.',
          'Quantum annealing is a heuristic, noisy/thermal specialization of AQC targeting QUBO/Ising optimization.',
        ],
        simTab: 'tunnel',
        simLabel: 'Tunnel',
      },
      {
        titleKey: 'concepts.mbqcTitle',
        slug: 'measurement-based-quantum-computing',
        titleDefault: 'Measurement-Based Quantum Computing',
        definition:
          'Measurement-Based Quantum Computing (MBQC)—or one-way quantum computing, invented by Robert Raussendorf and Hans Briegel in 2001—is a universal model of quantum computation in which all logic operations are executed solely by adaptive single-qubit measurements on a pre-prepared, highly entangled resource state (cluster state).',
        formula: '|G\\rangle = \\prod_{(i,j)\\in E} \\text{CZ}_{ij}\\, |+\\rangle^{\\otimes n}',
        bodyKey: 'concepts.mbqcBody',
        bodyDefault:
          'Unlike the standard circuit model where entanglement is built dynamically gate by gate, MBQC separates entanglement generation from computation: first a universal 2D grid graph state (cluster state) is created via CZ gates on |+⟩ qubits; then computation flows across the lattice through sequential single-qubit measurements whose measurement angles θ_i are adapted via classical feedforward based on earlier random measurement outcomes. Because each measurement consumes its qubit irreversibly, the model is called "one-way." MBQC is especially natural for photonic quantum computing (fusion-based architectures), where deterministic two-qubit gates on flying photons are difficult but photonic cluster states and fast single-photon detectors excel.',
        keyPoints: [
          'Strictly universal and polynomially equivalent to the standard gate-based quantum circuit model.',
          'All entanglement is created upfront in the cluster/graph state; logic is driven purely by adaptive single-qubit measurements.',
          'Forms the architectural foundation for photonic fusion-based quantum computing.',
        ],
        simTab: 'teleport',
        simLabel: 'Teleport',
      },
    ],
  },
  {
    groupKey: 'concepts.hardwareGroupTitle',
    groupDefault: 'Open Quantum Systems & Physical Qubit Hardware',
    concepts: [
      {
        titleKey: 'concepts.amplitudeDampingTitle',
        slug: 'amplitude-damping-t1',
        titleDefault: 'Energy Relaxation / Amplitude Damping (T₁)',
        definition:
          'Energy relaxation (also called longitudinal relaxation or amplitude damping) is the irreversible dissipative decay of a qubit from its excited state |1⟩ to its ground state |0⟩ via spontaneous energy emission into its electromagnetic or phonon environment, characterized by the relaxation time constant T₁.',
        formula: '\\rho_{11}(t) = \\rho_{11}(0)\\,e^{-t/T_1}, \\qquad T_2 \\le 2T_1',
        bodyKey: 'concepts.amplitudeDampingBody',
        bodyDefault:
          'Microscopically, T₁ decay arises from transverse noise coupling at the qubit transition frequency ω_q (Fermi\'s golden rule: Γ₁ = 1/T₁ ∝ S_⊥(ω_q)), such as dielectric two-level-system (TLS) defects and Purcell radiation in superconducting qubits or spin–orbit-mediated phonon emission in semiconductor spin qubits. Geometrically on the Bloch sphere, amplitude damping pulls every state upward toward the north pole |0⟩ while simultaneously shrinking the equatorial coherence radius as e^(−t/2T₁). Because energy decay necessarily destroys phase coherence at half the population decay rate, T₁ imposes the universal upper bound T₂ ≤ 2T₁.',
        keyPoints: [
          'Governed by environment noise spectral density evaluated right at the qubit frequency ω_q.',
          'Pulls the Bloch vector asymmetrically toward the north pole |0⟩ (at zero bath temperature).',
          'Sets the fundamental coherence ceiling T₂ ≤ 2T₁ even in the complete absence of pure dephasing.',
        ],
        simTab: 'noise',
        simLabel: 'Noise & Decoherence',
      },
      {
        titleKey: 'concepts.thermalExcitationTitle',
        slug: 'thermal-excitation',
        titleDefault: 'Thermal Excitation (p_th)',
        definition:
          'Thermal excitation is the incoherent upward transition of a qubit from its ground state |0⟩ to its excited state |1⟩ driven by absorbing thermal photons, phonons, or quasiparticles from a finite-temperature environment.',
        formula: '\\frac{p_{\\text{th}}}{1 - p_{\\text{th}}} = \\exp\\!\\left(-\\frac{\\hbar\\omega_q}{k_B T}\\right), \\qquad z_{\\text{eq}} = 1 - 2p_{\\text{th}}',
        bodyKey: 'concepts.thermalExcitationBody',
        bodyDefault:
          'In thermal equilibrium with a bath at temperature T, detailed balance fixes the ratio of upward (Γ_↑) to downward (Γ_↓) transition rates to exp(−ħω_q / k_B T), yielding a steady-state excited population p_th = 1/(1 + exp(ħω_q/k_B T)) and shifting the Bloch-sphere fixed point down from the north pole z = +1 to z_eq = 1 − 2p_th (a mixed thermal state). For a typical 5 GHz superconducting transmon, ħω_q/k_B ≈ 240 mK, which explains why superconducting quantum processors must be cooled to 10–20 mK inside dilution refrigerators to suppress thermal excitation below ~1%—whereas higher-energy optical transitions or spin qubits with larger Zeeman/singlet–triplet splittings can operate at higher temperatures (1–4 K).',
        keyPoints: [
          'Controlled by the dimensionless ratio ħω_q / (k_B T) via Boltzmann detailed balance.',
          'Drags the steady-state Bloch vector inside the sphere to z_eq = 1 − 2p_th, degrading initialization fidelity.',
          'Explains why 5 GHz microwave qubits require 10–20 mK cryogenics unless active reset or optical pumping is used.',
        ],
        simTab: 'noise',
        simLabel: 'Noise & Decoherence',
      },
      {
        titleKey: 'concepts.pureDephasingTitle',
        slug: 'pure-dephasing-t2',
        titleDefault: 'Pure Dephasing (T_φ) & Coherence Time (T₂)',
        definition:
          'Pure dephasing is an elastic, energy-conserving decoherence mechanism in which random fluctuations in the qubit transition frequency ω_q(t) scramble the relative phase φ of a superposition without altering the populations ρ₀₀ and ρ₁₁, characterized by pure dephasing time T_φ and total transverse coherence time T₂.',
        formula: '\\frac{1}{T_2} = \\frac{1}{2T_1} + \\frac{1}{T_\\varphi}, \\qquad \\rho_{01}(t) = \\rho_{01}(0)\\,e^{-t/T_2}',
        bodyKey: 'concepts.pureDephasingBody',
        bodyDefault:
          'Pure dephasing couples longitudinally along the qubit\'s Z quantization axis (δĤ = ½ħ δω_q(t) Z), preserving energy eigenstates |0⟩ and |1⟩ while accumulating a random phase Δφ(t) = ∫₀ᵗ δω_q(t′) dt′. Averaging over stochastic realizations attenuates the off-diagonal density-matrix coherence |ρ₀₁(t)| and shrinks the Bloch sphere horizontally into a prolate ellipsoid collapsing toward the Z-axis. Total transverse coherence time T₂ combines longitudinal energy relaxation (1/2T₁) and pure dephasing (1/T_φ), measured experimentally via Ramsey or Hahn-echo sequences.',
        keyPoints: [
          'Leaves computational populations ρ₀₀, ρ₁₁ untouched while erasing equatorial coherence (x, y → 0).',
          'Total dephasing rate adds linearly: Γ₂ = Γ₁/2 + Γ_φ, guaranteeing T₂ ≤ 2T₁.',
          'Dominated by low-frequency 1/f flux noise, charge noise, or residual thermal photons in readout resonators.',
        ],
        simTab: 'noise',
        simLabel: 'Noise & Decoherence',
      },
      {
        titleKey: 'concepts.inhomogeneousDephasingTitle',
        slug: 'inhomogeneous-dephasing-t2-star',
        titleDefault: 'Inhomogeneous Dephasing (T₂*)',
        definition:
          'Inhomogeneous dephasing (quantified by the free-induction decay time T₂*) is the rapid loss of ensemble-averaged phase coherence caused by quasi-static or slowly drifting shot-to-shot variations in qubit transition frequency across repeated measurement runs or across a spatial ensemble.',
        formula: 'C_{\\text{Ramsey}}(t) = \\exp\\!\\left(-\\frac{t}{T_2} - \\left(\\frac{t}{T_2^*}\\right)^2\\right)',
        bodyKey: 'concepts.inhomogeneousDephasingBody',
        bodyDefault:
          'Measured via a Ramsey interferometry sequence (π/2 – wait t – π/2), a qubit subjected to slow Gaussian detuning offsets δ with standard deviation σ_δ (such as 1/f charge noise, flux drift, or slowly fluctuating nuclear-spin Overhauser fields in III–V or natural-silicon semiconductors) precesses at a slightly different speed on each experimental shot. Even though each individual shot remains coherent during time t, averaging over the Gaussian distribution of detunings produces a fast Gaussian decay envelope exp(−(t/T₂*)²) with T₂* = √2/σ_δ. Because quasi-static noise is correlated across the wait window, much of T₂* dephasing is reversible via spin-echo refocusing.',
        keyPoints: [
          'Gaussian decay exp(−(t/T₂*)²) is the classic signature of slow quasi-static (non-Markovian) frequency noise.',
          'Always satisfies T₂* ≤ T₂,echo ≤ 2T₁; comparing T₂* to T₂,echo diagnoses slow vs. fast noise spectra.',
          'Improved dramatically in silicon/germanium spin qubits via isotopic purification (²⁸Si, ⁷⁰Ge) to remove nuclear spins.',
        ],
        simTab: 'ramsey',
        simLabel: 'Ramsey & CPMG Echo',
      },
      {
        titleKey: 'concepts.hahnEchoCpmgTitle',
        slug: 'hahn-spin-echo-cpmg',
        titleDefault: 'Hahn Spin Echo & Dynamical Decoupling (CPMG)',
        definition:
          'The Hahn spin echo (Erwin Hahn, 1950) and its multi-pulse Carr–Purcell–Meiboom–Gill (CPMG) extension are dynamical decoupling pulse sequences that insert precisely timed refocusing π-pulses during free evolution to cancel phase errors accumulated from slow quasi-static and 1/f environmental noise.',
        formula: '\\Phi_{\\text{net}} = (+\\delta\\cdot\\tau) + (-\\delta\\cdot\\tau) = 0 \\implies T_{2,\\text{echo}} \\ge T_2^*',
        bodyKey: 'concepts.hahnEchoCpmgBody',
        bodyDefault:
          'In a Hahn echo sequence (π/2 – τ – π – τ – π/2), slow detuning offsets δ cause Bloch vectors across shots to fan out around the equator during the first half-interval τ. Applying a midpoint π-rotation flips the accumulated phase sign (effectively reversing who is "ahead" and who is "behind"), so during the second interval τ all static offsets refocus cleanly at t = 2τ—forming an echo that recovers coherence lost to T₂*. Applying N periodic π-pulses in a CPMG train acts as a narrowband high-pass noise filter centered at frequency f_filter = N/(2t), suppressing low-frequency 1/f noise and extending coherence times by orders of magnitude while simultaneously enabling quantum noise spectroscopy.',
        keyPoints: [
          'Cancels static and slowly varying detuning errors completely, lifting coherence from T₂* up toward T₂,echo.',
          'An N-pulse CPMG sequence filters out noise below frequency ~N/(2t), extending coherence as N^α in 1/f^β noise environments.',
          'Cannot undo irreversible Markovian energy relaxation (T₁) or noise faster than the inter-pulse spacing.',
        ],
        simTab: 'ramsey',
        simLabel: 'Ramsey & CPMG Echo',
      },
      {
        titleKey: 'concepts.rabiOscillationsTitle',
        slug: 'rabi-oscillations-and-hamiltonian-control',
        titleDefault: 'Rabi Oscillations & Hamiltonian Control',
        definition:
          'Rabi oscillations (discovered by Isidor Isaac Rabi in 1937) are the coherent, periodic cyclic transitions of a two-level quantum system between |0⟩ and |1⟩ when driven by a near-resonant oscillating electromagnetic or electrical control field.',
        formula: '\\hat{H}_{\\text{rot}} = \\frac{\\hbar}{2}(\\Delta Z + \\Omega X), \\qquad P_1(t) = \\frac{\\Omega^2}{\\Omega^2 + \\Delta^2}\\sin^2\\!\\left(\\frac{\\sqrt{\\Omega^2 + \\Delta^2}\\,t}{2}\\right)',
        bodyKey: 'concepts.rabiOscillationsBody',
        bodyDefault:
          'In the frame rotating at the drive frequency ω_d, a driven qubit obeys the effective time-independent Hamiltonian Ĥ_rot = (ħ/2)(ΔZ + ΩX), where Δ = ω_q − ω_d is the detuning and Ω is the Rabi frequency proportional to the drive amplitude. On resonance (Δ = 0), the Bloch vector rotates continuously around the X-axis at angular speed Ω, achieving 100% population inversion at pulse duration t_π = π/Ω (an X gate) and an equal superposition at t_(π/2) = π/(2Ω). Shifting the carrier phase of the drive pulse by 90° rotates around Y instead of X, enabling arbitrary single-qubit SU(2) gate synthesis.',
        keyPoints: [
          'On resonance (Δ = 0), population oscillates with full 100% contrast at frequency Ω; detuning reduces contrast to Ω²/(Ω² + Δ²).',
          'Pulse area θ = ∫ Ω(t) dt sets the Bloch rotation angle; drive carrier phase sets the equatorial rotation axis.',
          'Forms the physical basis of single-qubit gates across superconducting, trapped-ion, neutral-atom, and spin-qubit platforms.',
        ],
        simTab: 'sweetspot',
        simLabel: 'Rabi & Sweet Spots',
      },
      {
        titleKey: 'concepts.sweetSpotsTitle',
        slug: 'sweet-spots',
        titleDefault: 'Sweet Spots (∂ω_q / ∂δ = 0)',
        definition:
          'A sweet spot (or clock transition) is an optimal bias point δ₀ of a physical qubit where the first derivative of the qubit transition frequency ω_q(δ) with respect to a dominant noisy control parameter δ vanishes identically, eliminating first-order pure dephasing.',
        formula: '\\omega_q(\\delta_0 + \\Delta\\delta) = \\omega_q(\\delta_0) + \\underbrace{\\left.\\frac{\\partial\\omega_q}{\\partial\\delta}\\right|_{\\delta_0}}_{=\\,0}\\Delta\\delta + \\frac{1}{2}\\left.\\frac{\\partial^2\\omega_q}{\\partial\\delta^2}\\right|_{\\delta_0}(\\Delta\\delta)^2 + \\cdots',
        bodyKey: 'concepts.sweetSpotsBody',
        bodyDefault:
          'Physical qubits face a fundamental control–coherence trade-off: strong sensitivity to electric or magnetic fields enables fast gates, but also exposes the qubit to environmental fluctuations Δδ that cause rapid dephasing. Operating at an extremum ∂ω_q/∂δ = 0 suppresses longitudinal frequency jitter from O(Δδ) down to tiny second-order O(Δδ²), boosting T₂* by one to two orders of magnitude while preserving fast transverse driving. Iconic realizations include the flux sweet spot (Φ = 0 or Φ₀/2) of fluxonium and tunable transmons, symmetric-detuning charge sweet spots in exchange-only/singlet–triplet quantum dots, and magnetic-field orientation sweet spots in anisotropic germanium heavy-hole spin qubits.',
        keyPoints: [
          'Eliminates linear O(Δδ) longitudinal dephasing sensitivity, leaving only weak quadratic O(Δδ²) fluctuations.',
          'Decouples longitudinal noise protection from transverse Rabi driving speed (resolving the control–coherence trade-off).',
          'Universal engineering principle across superconducting flux qubits, trapped-ion clock transitions, and semiconductor spin qubits.',
        ],
        simTab: 'sweetspot',
        simLabel: 'Rabi & Sweet Spots',
      },
      {
        titleKey: 'concepts.subspaceLeakageTitle',
        slug: 'subspace-leakage',
        titleDefault: 'Computational Subspace Leakage (p_leak)',
        definition:
          'Computational subspace leakage is an error mechanism in which a physical qubit\'s quantum state escapes outside the two-dimensional computational manifold {|0⟩, |1⟩} into higher excited physical energy levels |2⟩, |3⟩, … (or unencoded charge/valley/Zeeman states).',
        formula: '|\\psi\\rangle = \\alpha|0\\rangle + \\beta|1\\rangle + \\gamma|2\\rangle, \\qquad p_{\\text{leak}} = |\\gamma|^2 = 1 - (|\\alpha|^2 + |\\beta|^2)',
        bodyKey: 'concepts.subspaceLeakageBody',
        bodyDefault:
          'Real physical hardware rarely consists of an isolated two-level system: superconducting transmons are weakly anharmonic oscillators with a full ladder |0⟩, |1⟩, |2⟩, …; trapped ions have additional Zeeman/hyperfine levels; and quantum dots possess excited valley and orbital states. Fast, high-bandwidth gate pulses, stray two-qubit resonances, or thermal/measurement-induced excitation can populate |2⟩, dropping the computational-subspace norm below 1. Unlike Pauli bit-flip or phase-flip errors, leakage is especially dangerous for fault tolerance because leaked qubits fail to respond properly to standard CNOT/CZ gates and can persist across many error-correction rounds—spreading correlated faults unless removed by Leakage Reduction Units.',
        keyPoints: [
          'Violates the two-level qubit abstraction: computational probability |α|² + |β|² drops below 100%.',
          'Induced by spectrally broad fast pulses overlapping ω₁₂, unwanted multi-qubit resonances, or measurement-induced state transitions.',
          'Uncorrectable by standard Pauli stabilizer checks alone—requires DRAG pulse shaping and Leakage Reduction Units.',
        ],
        simTab: 'transmon',
        simLabel: 'Transmon & DRAG',
      },
      {
        titleKey: 'concepts.dragShapingTitle',
        slug: 'anharmonicity-and-drag',
        titleDefault: 'Anharmonicity (α) & DRAG Pulse Shaping',
        definition:
          'Anharmonicity α = ω₁₂ − ω₀₁ is the frequency difference between a physical qubit\'s |1⟩ → |2⟩ and |0⟩ → |1⟩ transitions, while DRAG (Derivative Removal by Adiabatic Gate) is a pulse-shaping technique that adds a scaled quadrature time-derivative envelope to suppress |1⟩ → |2⟩ leakage during fast gates.',
        formula: '\\alpha = \\omega_{12} - \\omega_{01}, \\qquad \\Omega_Q(t) = -\\frac{\\lambda}{\\alpha}\\,\\frac{d\\Omega_I(t)}{dt}',
        bodyKey: 'concepts.dragShapingBody',
        bodyDefault:
          'A purely linear LC harmonic oscillator has equally spaced energy levels (α = 0), making it impossible to drive |0⟩ ↔ |1⟩ without climbing the ladder into |2⟩, |3⟩, …. Substituting a nonlinear Josephson junction creates a superconducting transmon with negative anharmonicity α/2π ≈ −200 to −300 MHz. However, short nanosecond pulses have broad Fourier spectra (~1/t_g) whose tails still overlap ω₁₂ = ω₀₁ + α, causing leakage and AC Stark phase errors. Invented by Motzoi, Gambetta, Rebentrost, and Wilhelm (2009), DRAG adds an out-of-phase Y-quadrature pulse proportional to −(λ/α) dΩ_I/dt, carving a destructive-interference spectral notch right at ω₁₂ and enabling 10–20 ns single-qubit gates with >99.95% fidelity.',
        keyPoints: [
          'Without anharmonicity (α ≠ 0), a physical oscillator cannot selectively address a two-level qubit subspace.',
          'Short Gaussian pulses broaden in frequency space (~1/t_g), spilling energy onto the |1⟩ → |2⟩ leakage transition.',
          'DRAG carves a Fourier zero directly at ω₁₂ = ω₀₁ + α, suppressing leakage by orders of magnitude without slowing the gate.',
        ],
        simTab: 'transmon',
        simLabel: 'Transmon & DRAG',
      },
      {
        titleKey: 'concepts.pauliSpinBlockadeTitle',
        slug: 'pauli-spin-blockade',
        titleDefault: 'Coulomb Blockade & Pauli Spin Blockade (PSB)',
        definition:
          'Coulomb blockade is the quantization of electron or hole tunneling into a nanoscale quantum dot due to electrostatic charging energy E_C = e²/(2C), while Pauli Spin Blockade (PSB) is the spin-selective suppression of inter-dot tunneling from a (1,1) to a (0,2) charge configuration enforced by the Pauli exclusion principle.',
        formula: '(1,1)\\,S \\longrightarrow (0,2)\\,S \\;\\text{(allowed)}, \\qquad (1,1)\\,T \\not\\longrightarrow (0,2)\\,S \\;\\text{(blocked up to } E_{\\text{ST}}\\text{)}',
        bodyKey: 'concepts.pauliSpinBlockadeBody',
        bodyDefault:
          'In a semiconductor double quantum dot, sweeping two plunger gate voltages maps out a honeycomb charge stability diagram of stable electron/hole occupations (N₁, N₂). Because the magnetic moment of a single electron spin is far too tiny to measure directly, spin qubits rely on spin-to-charge conversion via PSB: pulsing detuning across the (1,1) → (0,2) boundary allows a spin-singlet state S = (|↑↓⟩ − |↓↑⟩)/√2 to tunnel freely into the lowest orbital of the right dot, whereas any spin-triplet state T₀, T₊, T₋ is strictly forbidden by the Pauli exclusion principle unless the detuning exceeds the large orbital singlet–triplet splitting E_ST. A nearby single-electron transistor (SET) or RF reflectometer then reads the resulting charge difference—enabling high-fidelity readout even at elevated "hot-qubit" temperatures of 1–5 K where k_B T < E_ST.',
        keyPoints: [
          'Coulomb blockade isolates single electrons or holes deterministically into discrete (N₁, N₂) charge islands.',
          'PSB converts fragile two-spin parity (Singlet vs. Triplet) into a robust, easily detected single-charge displacement.',
          'Because orbital singlet–triplet splitting E_ST (~0.3–2 meV) greatly exceeds Zeeman energy, PSB supports operation at 1–4 K.',
        ],
        simTab: 'spinblockade',
        simLabel: 'Pauli Spin Blockade',
      },
      {
        titleKey: 'concepts.lruTitle',
        slug: 'leakage-reduction-units',
        titleDefault: 'Leakage Reduction Units (LRUs)',
        definition:
          'A Leakage Reduction Unit (LRU) is a specialized hardware or circuit operation inserted periodically into a fault-tolerant quantum error-correcting architecture to return leaked physical qubits from non-computational levels (|2⟩, |3⟩, …) back into the computational subspace {|0⟩, |1⟩}.',
        formula: '|2\\rangle \\xrightarrow{\\text{LRU}} \\rho_{\\text{comp}} \\in \\operatorname{span}\\{|0\\rangle, |1\\rangle\\}',
        bodyKey: 'concepts.lruBody',
        bodyDefault:
          'Because standard stabilizer parity checks (such as Z₀Z₁ and Z₁Z₂) are calibrated strictly on {|0⟩, |1⟩}, a physical qubit stuck in |2⟩ produces erratic, persistent syndrome defects that can corrupt neighboring ancillas and quickly break a surface code\'s error threshold. An LRU—implemented either via dedicated microwave/optical reset transitions (e.g., |2, 0_r⟩ → |1, 1_r⟩ → |1, 0_r⟩ through a lossy resonator) or via SWAP-based teleportation gadgets—actively evacuates |2⟩ population back into {|0⟩, |1⟩} without disturbing un-leaked computational states. This converts uncorrectable, long-lived leakage faults into ordinary localized Pauli errors that the surrounding stabilizer code detects and corrects on the very next cycle.',
        keyPoints: [
          'Prevents leaked |2⟩ states from lingering across error-correction rounds and seeding space-time error chains.',
          'Leaves valid computational states in span{|0⟩, |1⟩} untouched while resetting |2⟩ back into the code subspace.',
          'Converts uncorrectable leakage into standard Pauli errors handled cleanly by the surface code or repetition code.',
        ],
        simTab: 'qec',
        simLabel: 'Error Correction',
      },
    ],
  },
  {
    groupKey: 'concepts.qecGroupTitle',
    groupDefault: 'Quantum Error Correction & Fault Tolerance',
    concepts: [
      {
        titleKey: 'concepts.krausOperatorsTitle',
        slug: 'kraus-operators',
        titleDefault: 'Kraus Operators (Operator-Sum Representation)',
        definition:
          'Kraus operators {E_a} are linear operators providing the canonical operator-sum representation of any physically valid open-system quantum channel (completely positive, trace-preserving map) acting on a density matrix ρ.',
        formula: '\\mathcal{E}(\\rho) = \\sum_{a} E_a \\rho E_a^{\\dagger}, \\qquad \\sum_{a} E_a^{\\dagger} E_a = I',
        bodyKey: 'concepts.krausOperatorsBody',
        bodyDefault:
          'When a qubit interacts unitarily with an uncontrolled environment and the environment is traced out, the resulting non-unitary evolution of the system density matrix ρ is always expressible as a sum over Kraus operators E_a = ⟨e_a|U|e_0⟩. Each E_a corresponds to a distinct environmental trajectory or noise event—for instance, the single-qubit bit-flip channel uses E_0 = √(1 − p) I and E_1 = √p X, giving ℰ(ρ) = (1 − p)ρ + p XρX. The completeness relation Σ_a E_a† E_a = I guarantees conservation of total probability Tr(ℰ(ρ)) = 1. Crucially, Kraus decompositions are not unique (any unitary remixing of the E_a yields the same channel), which is the mathematical foundation for error discretization and the Knill–Laflamme conditions.',
        keyPoints: [
          'Every completely positive, trace-preserving (CPTP) noise channel admits an operator-sum Kraus representation ℰ(ρ) = Σ_a E_a ρ E_a†.',
          'The completeness condition Σ_a E_a† E_a = I enforces probability conservation Tr(ℰ(ρ)) = 1 across all physical states.',
          'Directly models bit-flip, phase-flip, depolarizing, amplitude-damping (T₁), and dephasing (T_φ) hardware channels.',
        ],
        simTab: 'noise',
        simLabel: 'Noise & Decoherence',
      },
      {
        titleKey: 'concepts.errorDiscretizationTitle',
        slug: 'error-discretization',
        titleDefault: 'Discretization of Quantum Errors',
        definition:
          'Error discretization is the fundamental quantum phenomenon whereby projective syndrome measurement collapses any continuous, arbitrary single-qubit coherent or incoherent error into a discrete set of correctable Pauli errors {I, X, Y, Z}.',
        formula: 'E = c_I I + c_X X + c_Y Y + c_Z Z \\xrightarrow{\\text{syndrome measurement}} \\text{discrete } P \\in \\{I, X, Y, Z\\}',
        bodyKey: 'concepts.errorDiscretizationBody',
        bodyDefault:
          'At first glance, quantum errors appear impossible to correct because a qubit state can drift by any continuous angle δθ on the Bloch sphere rather than flipping cleanly from 0 to 1. However, the four Pauli matrices {I, X, Y, Z} span the complete space of 2×2 operators, so any arbitrary single-qubit error operator E (including tiny coherent over-rotations like exp(−iεX)) expands linearly as c_I I + c_X X + c_Y Y + c_Z Z. By linearity of quantum mechanics, applying E to an encoded codeword produces a coherent superposition of the no-error state and discrete Pauli-error states. Measuring the stabilizer syndrome projects the system cleanly into a single definite syndrome eigenspace—turning a continuous analog drift into a discrete, digitally correctable Pauli fault.',
        keyPoints: [
          'Any single-qubit error operator is a linear combination of the four Pauli operators {I, X, Y, Z}.',
          'Because the error-correction recovery map is linear, correcting a basis of discrete Pauli errors automatically corrects arbitrary continuous combinations of them.',
          'Syndrome measurement digitizes continuous analog noise into discrete syndrome outcomes without measuring the logical state.',
        ],
        simTab: 'qec',
        simLabel: 'Error Correction',
      },
      {
        titleKey: 'concepts.knillLaflammeTitle',
        slug: 'knill-laflamme-conditions',
        titleDefault: 'Knill–Laflamme Conditions',
        definition:
          'The Knill–Laflamme conditions give the exact necessary and sufficient algebraic criterion for a quantum code with code-space projector P to permit exact recovery from a set of Kraus error operators {E_a}.',
        formula: 'P E_a^{\\dagger} E_b P = C_{ab} P \\quad \\Longleftrightarrow \\quad \\langle i_L | E_a^{\\dagger} E_b | j_L \\rangle = C_{ab}\\,\\delta_{ij}',
        bodyKey: 'concepts.knillLaflammeBody',
        bodyDefault:
          'Formulated by Emanuel Knill and Raymond Laflamme (1997), the condition ⟨i_L|E_a† E_b|j_L⟩ = C_ab δ_ij (where C_ab is a Hermitian matrix completely independent of the logical basis indices i, j) captures the two physical requirements of exact quantum error correction. First, the Kronecker delta δ_ij ensures that distinct logical codewords remain orthogonal after errors—preventing the environment from distinguishing |0_L⟩ from |1_L⟩. Second, the state-independence of C_ab guarantees that the error probabilities and overlaps do not depend on the unknown logical amplitudes α and β, so syndrome measurements extract information strictly about which error occurred while leaking zero information about the encoded quantum state. When C_ab is full-rank the code is non-degenerate; when C_ab is rank-deficient (as in the surface code), distinct errors act identically on the code space (degenerate QEC).',
        keyPoints: [
          'Necessary and sufficient criterion for exact recovery from Kraus error operators {E_a}: P E_a† E_b P = C_ab P.',
          'The δ_ij factor forbids errors from mixing orthogonal logical codewords; state-independence of C_ab forbids leaking logical information to the environment.',
          'Diagonalizing the Hermitian matrix C_ab constructs an explicit orthogonal set of error subspaces and the exact recovery channel.',
        ],
        simTab: 'qec',
        simLabel: 'Error Correction',
      },
      {
        titleKey: 'concepts.stabilizerFormalismTitle',
        slug: 'stabilizer-formalism',
        titleDefault: 'Stabilizer Formalism & Pauli Group',
        definition:
          'The stabilizer formalism defines a quantum error-correcting code as the simultaneous +1 eigenspace of an abelian subgroup S of the n-qubit Pauli group G_n that does not contain −I.',
        formula: '\\mathcal{C} = \\big\\{ |\\psi_L\\rangle : S_i |\\psi_L\\rangle = +|\\psi_L\\rangle \\;\\; \\forall\\, S_i \\in \\mathcal{S} \\big\\}, \\qquad [[n, k, d]]',
        bodyKey: 'concepts.stabilizerFormalismBody',
        bodyDefault:
          'Introduced by Daniel Gottesman (1997), the stabilizer framework describes most practical quantum codes—including the 3-qubit repetition code, Shor code, Steane code, surface code, and qLDPC codes—compactly using algebra on the n-qubit Pauli group G_n rather than exponentially large 2ⁿ state vectors. Choosing n − k independent, mutually commuting Pauli generators S_1, …, S_{n−k} pins down a 2ᵏ-dimensional code subspace encoding k logical qubits into n physical qubits. Because any two Pauli strings either commute or anticommute, a Pauli error E that anticommutes with generator S_i flips its measurement outcome from +1 to −1, yielding an error syndrome. Logical operators live in the normalizer N(S) \\ S: they commute with all stabilizers (producing a trivial syndrome) yet act nontrivially within the encoded logical subspace.',
        keyPoints: [
          'An [[n, k, d]] stabilizer code uses n − k independent commuting Pauli generators on n physical qubits to encode k logical qubits at distance d.',
          'Detectable Pauli errors anticommute with one or more stabilizer generators, flipping their eigenvalues from +1 to −1.',
          'Nontrivial logical Pauli operators belong to N(S) \\ S—commuting with every stabilizer while transforming encoded logical states.',
        ],
        simTab: 'qec',
        simLabel: 'Error Correction',
      },
      {
        titleKey: 'concepts.syndromeDecodingTitle',
        slug: 'syndrome-extraction-and-decoding',
        titleDefault: 'Syndrome Extraction & Decoding (MWPM)',
        definition:
          'Syndrome extraction is the non-destructive measurement of stabilizer parity checks via ancilla qubits to locate errors without collapsing the logical state, while decoding is the classical inference algorithm—such as Minimum-Weight Perfect Matching (MWPM)—that maps syndrome defects to a recovery operation.',
        formula: 's_i \\in \\{+1, -1\\} \\xleftrightarrow{\\text{ancilla } a_i} m_i \\in \\{0, 1\\}, \\qquad R(s_1, \\dots, s_{n-k})',
        bodyKey: 'concepts.syndromeDecodingBody',
        bodyDefault:
          'In stabilizer quantum error correction, multi-qubit parity operators such as S_1 = Z_1 Z_2 and S_2 = Z_2 Z_3 are measured indirectly by coupling data qubits to initialized ancilla qubits via CNOT gates and performing mid-circuit projective readout on the ancillas alone. During the CNOTs, each ancilla momentarily entangles with the data register before disentangling cleanly into |0⟩ (+1 parity) or |1⟩ (−1 parity), leaving the logical superposition amplitudes α and β untouched. In multi-round topological codes like the surface code, measurement errors themselves occur, so changes in stabilizer outcomes across consecutive rounds form space-time detection events. A classical decoder—such as Minimum-Weight Perfect Matching (MWPM), Union-Find, belief propagation, or neural decoders—pairs defects in real time to infer a correction in the right homological equivalence class, often tracked purely in software via a Pauli frame update.',
        keyPoints: [
          'Ancilla CNOT circuits extract multi-qubit parity eigenvalues without ever measuring individual data qubits or collapsing α and β.',
          'In realistic noisy hardware, repeated syndrome rounds create a (2+1)-dimensional space-time graph of detection events.',
          'Decoders such as MWPM need not guess the exact microscopic error—only an equivalent recovery chain leaving zero net logical error.',
        ],
        simTab: 'qec',
        simLabel: 'Error Correction',
      },
      {
        titleKey: 'concepts.cssCodesTitle',
        slug: 'css-codes',
        titleDefault: 'CSS Codes (Calderbank–Shor–Steane)',
        definition:
          'Calderbank–Shor–Steane (CSS) codes are a foundational class of stabilizer codes constructed from two classical linear codes C_1 and C_2 (with C_2 ⊆ C_1) that separate X-type and Z-type parity checks to correct bit-flip and phase-flip errors simultaneously.',
        formula: 'H_X H_Z^{T} = 0 \\pmod{2}, \\qquad [[n,\\, k_1 - k_2,\\, d]]',
        bodyKey: 'concepts.cssCodesBody',
        bodyDefault:
          'Because a 3-qubit bit-flip code corrects only X errors and a 3-qubit phase-flip code corrects only Z errors, general quantum error correction requires protecting both bases at once. Robert Calderbank, Peter Shor, and Andrew Steane independently showed that any pair of classical linear codes satisfying the orthogonality condition H_X H_Zᵀ = 0 (mod 2) yields a valid quantum stabilizer code whose Z-stabilizers detect X (bit-flip) errors and whose X-stabilizers detect Z (phase-flip) errors—while Y = iXZ errors trigger both syndromes simultaneously. Landmark examples include the 7-qubit Steane code [[7, 1, 3]], the 9-qubit Shor code [[9, 1, 3]], planar surface codes, and modern quantum LDPC codes. CSS structure also simplifies decoding (allowing separate X and Z decoders) and guarantees transversal CNOT gates between code blocks.',
        keyPoints: [
          'Every stabilizer generator in a CSS code is either purely X-type or purely Z-type, commuting via H_X H_Zᵀ = 0 (mod 2).',
          'Decouples bit-flip and phase-flip error diagnosis so classical coding theory can directly generate powerful quantum codes.',
          'Includes the [[7, 1, 3]] Steane code, the [[9, 1, 3]] Shor code, surface codes, and most high-rate qLDPC codes.',
        ],
        simTab: 'qec',
        simLabel: 'Error Correction',
      },
      {
        titleKey: 'concepts.codeDistanceTitle',
        slug: 'code-distance',
        titleDefault: 'Code Distance (d)',
        definition:
          'The code distance d of a quantum error-correcting code is the minimum Pauli weight (number of physical qubits acted on nontrivially) of any logical operator in N(S) \\ S that maps one valid logical state to another without triggering a syndrome.',
        formula: 'd = \\min_{L \\in N(\\mathcal{S}) \\setminus \\mathcal{S}} \\operatorname{wt}(L), \\qquad t = \\left\\lfloor \\frac{d - 1}{2} \\right\\rfloor',
        bodyKey: 'concepts.codeDistanceBody',
        bodyDefault:
          'Code distance quantifies the structural fault resilience of a quantum code. A distance-d code is guaranteed to detect any error of weight up to d − 1 and to uniquely correct any arbitrary error affecting up to t = ⌊(d − 1)/2⌋ physical qubits. For example, the 3-qubit repetition code and 7-qubit Steane code have d = 3 (correcting t = 1 error), while a distance-5 surface code corrects t = 2 arbitrary errors and a distance-7 code corrects t = 3. Geometrically, in a 2D planar surface code, d equals the lattice width (the shortest chain of physical errors spanning between opposite boundaries), so the physical-qubit footprint per logical qubit scales as O(d²)—creating a direct engineering trade-off between hardware overhead and exponential logical-error suppression.',
        keyPoints: [
          'A distance-d code corrects up to t = ⌊(d − 1)/2⌋ arbitrary single-qubit errors (e.g., d = 3 → t = 1, d = 5 → t = 2, d = 7 → t = 3).',
          'Errors of weight ≥ (d + 1)/2 can fool the decoder into applying a complementary chain that completes a weight-d logical error.',
          'In 2D planar surface codes, physical qubit count per logical patch scales as O(d²) (~2d² − 1 data plus ancilla qubits).',
        ],
        simTab: 'qec',
        simLabel: 'Error Correction',
      },
      {
        titleKey: 'concepts.transversalGatesTitle',
        slug: 'transversal-gates',
        titleDefault: 'Transversal Gates',
        definition:
          'A transversal logical gate is a fault-tolerant operation implemented by applying independent physical gates bitwise across corresponding physical qubits of one or more code blocks, preventing a single physical fault from spreading to multiple qubits inside the same block.',
        formula: '\\overline{U} = U_1 \\otimes U_2 \\otimes \\cdots \\otimes U_n \\quad (\\text{bitwise across code blocks})',
        bodyKey: 'concepts.transversalGatesBody',
        bodyDefault:
          'In fault-tolerant quantum computing, applying an arbitrary multi-qubit gate directly inside a single code block is dangerous because a single physical error on one wire can propagate through entangling gates into a high-weight correlated error exceeding the code distance d. Transversal gates eliminate within-block error proliferation by construction: each physical qubit in block A interacts with at most one physical qubit in block B (for example, bitwise CNOTs across two CSS code blocks implement a logical CNOT). Consequently, a single physical gate failure causes at most one error per code block—well within the code\'s error-correcting capacity. However, by the Eastin–Knill theorem, transversal gates alone can never form a universal gate set.',
        keyPoints: [
          'Prevents a single physical fault from cascading into a multi-qubit uncorrectable error within any single code block.',
          'All CSS codes natively support transversal logical CNOT, and the Steane [[7, 1, 3]] code supports the entire Clifford group transversally.',
          'Must be supplemented by magic-state distillation, lattice surgery, or code switching to achieve universal quantum computation.',
        ],
        simTab: 'qec',
        simLabel: 'Error Correction',
      },
      {
        titleKey: 'concepts.eastinKnillTitle',
        slug: 'eastin-knill-theorem',
        titleDefault: 'Eastin–Knill Theorem',
        definition:
          'The Eastin–Knill theorem is a fundamental no-go theorem proving that no quantum error-correcting code capable of detecting arbitrary single-qubit errors can implement a universal set of quantum gates using transversal operations alone.',
        formula: '\\mathcal{G}_{\\text{transversal}} \\text{ is discrete (finite)} \\;\\Longrightarrow\\; \\mathcal{G}_{\\text{transversal}} \\neq \\text{universal } SU(2^k)',
        bodyKey: 'concepts.eastinKnillBody',
        bodyDefault:
          'Proved by Bryan Eastin and Emanuel Knill (2009), the theorem shows that the group of local transversal unitaries preserving a non-trivial error-detecting code subspace must be a finite (discrete) subgroup of logical operations—such as the Clifford group—and therefore cannot densely generate all continuous rotations in SU(2ᵏ). For example, the 2D surface code supports fault-tolerant Clifford gates (via lattice surgery and transversal Paulis) but cannot perform a transversal non-Clifford T gate. Overcoming the Eastin–Knill barrier is one of the largest resource drivers in fault-tolerant quantum computing, requiring techniques such as magic-state distillation and injection (which consume noisy T states to synthesize high-fidelity logical T gates) or 3D code switching between complementary codes.',
        keyPoints: [
          'Proves no single QEC code can have a universal transversal gate set—there is always at least one missing non-Clifford gate (such as T).',
          'Explains why Clifford gates are relatively cheap in fault-tolerant architectures while non-Clifford T gates dominate resource budgets.',
          'Circumvented in practice via magic-state distillation, code switching, or gauge fixing in subsystem codes.',
        ],
        simTab: 'qec',
        simLabel: 'Error Correction',
      },
      {
        titleKey: 'concepts.thresholdTheoremTitle',
        slug: 'threshold-theorem',
        titleDefault: 'The Threshold Theorem & Exponential Below-Threshold Suppression',
        definition:
          'The Threshold Theorem guarantees that if the physical error rate p of noisy quantum gates, measurements, and memory falls below a nonzero critical threshold p_th, then arbitrarily long fault-tolerant quantum computations can be executed with exponentially suppressed logical error rate p_L(d) as code distance d grows.',
        formula: 'p < p_{\\text{th}} \\;\\Longrightarrow\\; p_L(d) \\approx A \\left(\\frac{p}{p_{\\text{th}}}\\right)^{\\frac{d+1}{2}} = \\frac{A}{\\Lambda^{(d+1)/2}}',
        bodyKey: 'concepts.thresholdTheoremBody',
        bodyDefault:
          'Established in the late 1990s (Aharonov & Ben-Or; Kitaev; Knill, Laflamme & Zurek), the Threshold Theorem answers the deepest foundational question in quantum computing: can noisy physical hardware ever scale to arbitrary algorithmic depth? Below threshold (p < p_th), the suppression factor Λ = p_th / p exceeds 1, so each step up in code distance d → d + 2 cuts the logical error rate by a factor of Λ—producing exponential error suppression at only polylogarithmic (or O(d²) per surface-code patch) physical-qubit overhead. Importantly, p_th is not a single universal constant: it depends on the code family (~0.5%–1% circuit-level threshold for the 2D surface code), gate schedule, connectivity, leakage rate, and decoder quality. In 2025, Google Quantum AI demonstrated below-threshold exponential suppression on its 105-qubit Willow processor, achieving Λ = 2.14 ± 0.02 from d = 3 to d = 5 and d = 7.',
        keyPoints: [
          'Below threshold (p < p_th), increasing code distance d suppresses logical errors exponentially: p_L(d) ≈ A (p / p_th)<sup>(d+1)/2</sup>.',
          'Above threshold (p > p_th), adding more noisy physical qubits introduces faults faster than QEC removes them, making the logical qubit worse.',
          'Demonstrated experimentally below threshold on superconducting surface-code memories (e.g., Google Willow, Λ = 2.14 ± 0.02 per Δd = 2).',
        ],
        simTab: 'qec',
        simLabel: 'Error Correction',
      },
      {
        titleKey: 'concepts.qldpcCodesTitle',
        slug: 'quantum-ldpc-codes',
        titleDefault: 'Quantum LDPC (qLDPC) Codes',
        definition:
          'Quantum Low-Density Parity-Check (qLDPC) codes are sparse stabilizer codes where every stabilizer check touches only a bounded constant number of qubits and every qubit participates in only a bounded number of checks, enabling constant encoding rate k/n and drastically lower qubit overhead than the 2D surface code.',
        formula: '[[n, k, d]] \\quad \\text{with } \\operatorname{wt}(S_i) = \\mathcal{O}(1), \\quad k = \\Theta(n), \\; d = \\Theta(n)\\text{ (asymptotically good)}',
        bodyKey: 'concepts.qldpcCodesBody',
        bodyDefault:
          'While the 2D planar surface code offers strictly nearest-neighbor local checks and a high ~1% threshold, it encodes only k = 1 logical qubit per O(d²) physical qubits—meaning a million-qubit machine may be needed for large-scale algorithms. Quantum LDPC codes—such as hypergraph product codes, lifted product codes, and IBM\'s bivariate bicycle codes (e.g., [[144, 12, 12]])—break the 2D Bravyi–Poulin–Terhal locality bound by introducing a small number of non-local (long-range) couplers. By keeping check weights sparse (typically weight 6–8), qLDPC codes achieve 5× to 10× fewer physical qubits per logical qubit at comparable logical error rates, making them a leading frontier in both superconducting modular architectures and reconfigurable neutral-atom / trapped-ion hardware.',
        keyPoints: [
          'Every stabilizer generator acts on O(1) qubits, keeping syndrome extraction circuits shallow and manageable.',
          'Overcomes the 2D surface code\'s vanishing rate (k/n → 0) by encoding many logical qubits per code block (e.g., [[144, 12, 12]]).',
          'Requires limited non-local connectivity (such as multi-layer routing, optical shuttling, or photonic interconnects) and advanced BP+OSD decoders.',
        ],
        simTab: 'qec',
        simLabel: 'Error Correction',
      },
    ],
  },
];

export const ALL_CONCEPTS: ConceptEntry[] = CONCEPT_GROUPS.flatMap((group) =>
  group.concepts.map((c) => ({
    ...c,
    groupKey: group.groupKey,
    groupDefault: group.groupDefault,
    index: 0,
  }))
).map((c, index) => ({ ...c, index }));

const CONCEPT_BY_SLUG = new Map(ALL_CONCEPTS.map((c) => [c.slug, c]));

export function getConceptBySlug(slug: string): ConceptEntry | undefined {
  return CONCEPT_BY_SLUG.get(slug.toLowerCase());
}

export function conceptPath(slug: string): string {
  return `/concepts/${slug}`;
}

export function stripHtmlTags(html: string): string {
  return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}
