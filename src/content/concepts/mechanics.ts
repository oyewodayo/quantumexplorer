import type { ConceptGroup } from './types.ts';

export const MECHANICS_GROUP: ConceptGroup = {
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
      references: [
        'J. J. Sakurai & J. Napolitano, Modern Quantum Mechanics (3rd Ed., Cambridge University Press, 2020), doi:10.1017/9781108587280.',
        'P. A. M. Dirac, "A new notation for quantum mechanics," Math. Proc. Cambridge Philos. Soc. 35, 416–418 (1939), doi:10.1017/S0305004100021162.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'C. Davisson & L. H. Germer, "Diffraction of Electrons by a Crystal of Nickel," Phys. Rev. 30, 705–740 (1927), doi:10.1103/PhysRev.30.705.',
        'A. Tonomura, J. Endo, T. Matsuda, T. Kawasaki & H. Ezawa, "Demonstration of single-electron buildup of an interference pattern," Am. J. Phys. 57, 117–120 (1989), doi:10.1119/1.16104.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'E. Schrödinger, "An Undulatory Theory of the Mechanics of Atoms and Molecules," Phys. Rev. 28, 1049–1070 (1926), doi:10.1103/PhysRev.28.1049.',
        'P. A. M. Dirac, "A new notation for quantum mechanics," Math. Proc. Cambridge Philos. Soc. 35, 416–418 (1939), doi:10.1017/S0305004100021162.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'M. Born, "Zur Quantenmechanik der Stoßvorgänge," Z. Physik 37, 863–867 (1926), doi:10.1007/BF01397477.',
        'J. J. Sakurai & J. Napolitano, Modern Quantum Mechanics (3rd Ed., Cambridge University Press, 2020), doi:10.1017/9781108587280.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'J. von Neumann, Mathematical Foundations of Quantum Mechanics (Princeton University Press, 1955/2018), doi:10.1515/9781400889921.',
        'W. H. Zurek, "Decoherence, einselection, and the quantum origins of the classical," Rev. Mod. Phys. 75, 715–775 (2003), doi:10.1103/RevModPhys.75.715.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'W. Heisenberg, "Über den anschaulichen Inhalt der quantentheoretischen Kinematik und Mechanik," Z. Physik 43, 172–198 (1927), doi:10.1007/BF01397280.',
        'H. P. Robertson, "The Uncertainty Principle," Phys. Rev. 34, 163–164 (1929), doi:10.1103/PhysRev.34.163.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'A. Einstein, B. Podolsky & N. Rosen, "Can Quantum-Mechanical Description of Physical Reality Be Considered Complete?," Phys. Rev. 47, 777–780 (1935), doi:10.1103/PhysRev.47.777.',
        'E. Schrödinger, "Discussion of Probability Relations between Separated Systems," Math. Proc. Cambridge Philos. Soc. 31, 555–563 (1935), doi:10.1017/S0305004100013554.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'A. Tonomura, J. Endo, T. Matsuda, T. Kawasaki & H. Ezawa, "Demonstration of single-electron buildup of an interference pattern," Am. J. Phys. 57, 117–120 (1989), doi:10.1119/1.16104.',
        'C. K. Hong, Z. Y. Ou & L. Mandel, "Measurement of subpicosecond time intervals between two photons by interference," Phys. Rev. Lett. 59, 2044–2046 (1987), doi:10.1103/PhysRevLett.59.2044.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'G. Gamow, "Zur Quantentheorie des Atomkernes," Z. Physik 51, 204–212 (1928), doi:10.1007/BF01343196.',
        'J. J. Sakurai & J. Napolitano, Modern Quantum Mechanics (3rd Ed., Cambridge University Press, 2020), doi:10.1017/9781108587280.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'W. H. Zurek, "Decoherence, einselection, and the quantum origins of the classical," Rev. Mod. Phys. 75, 715–775 (2003), doi:10.1103/RevModPhys.75.715.',
        'H.-P. Breuer & F. Petruccione, The Theory of Open Quantum Systems (Oxford University Press, 2002), doi:10.1093/acprof:oso/9780199213900.001.0001.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'E. Schrödinger, "An Undulatory Theory of the Mechanics of Atoms and Molecules," Phys. Rev. 28, 1049–1070 (1926), doi:10.1103/PhysRev.28.1049.',
        'J. J. Sakurai & J. Napolitano, Modern Quantum Mechanics (3rd Ed., Cambridge University Press, 2020), doi:10.1017/9781108587280.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'J. S. Bell, "On the Einstein Podolsky Rosen paradox," Physics Physique Fizika 1, 195–200 (1964), doi:10.1103/PhysicsPhysiqueFizika.1.195.',
        'J. F. Clauser, M. A. Horne, A. Shimony & R. A. Holt, "Proposed Experiment to Test Local Hidden-Variable Theories," Phys. Rev. Lett. 23, 880–884 (1969), doi:10.1103/PhysRevLett.23.880.',
        'A. Aspect, J. Dalibard & G. Roger, "Experimental Test of Bell\'s Inequalities Using Time-Varying Analyzers," Phys. Rev. Lett. 49, 1804–1807 (1982), doi:10.1103/PhysRevLett.49.1804.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'B. Misra & E. C. G. Sudarshan, "The Zeno\'s paradox in quantum theory," J. Math. Phys. 18, 756–763 (1977), doi:10.1063/1.523304.',
        'W. M. Itano, D. J. Heinzen, J. J. Bollinger & D. J. Wineland, "Quantum Zeno effect," Phys. Rev. A 41, 2295–2300 (1990), doi:10.1103/PhysRevA.41.2295.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'J. von Neumann, Mathematical Foundations of Quantum Mechanics (Princeton University Press, 1955/2018), doi:10.1515/9781400889921.',
        'P. A. M. Dirac, "A new notation for quantum mechanics," Math. Proc. Cambridge Philos. Soc. 35, 416–418 (1939), doi:10.1017/S0305004100021162.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'J. von Neumann, Mathematical Foundations of Quantum Mechanics (Princeton University Press, 1955/2018), doi:10.1515/9781400889921.',
        'J. J. Sakurai & J. Napolitano, Modern Quantum Mechanics (3rd Ed., Cambridge University Press, 2020), doi:10.1017/9781108587280.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'J. von Neumann, Mathematical Foundations of Quantum Mechanics (Princeton University Press, 1955/2018), doi:10.1515/9781400889921.',
        'J. J. Sakurai & J. Napolitano, Modern Quantum Mechanics (3rd Ed., Cambridge University Press, 2020), doi:10.1017/9781108587280.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'J. J. Sakurai & J. Napolitano, Modern Quantum Mechanics (3rd Ed., Cambridge University Press, 2020), doi:10.1017/9781108587280.',
        'P. A. M. Dirac, "A new notation for quantum mechanics," Math. Proc. Cambridge Philos. Soc. 35, 416–418 (1939), doi:10.1017/S0305004100021162.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'M. Born, "Zur Quantenmechanik der Stoßvorgänge," Z. Physik 37, 863–867 (1926), doi:10.1007/BF01397477.',
        'J. J. Sakurai & J. Napolitano, Modern Quantum Mechanics (3rd Ed., Cambridge University Press, 2020), doi:10.1017/9781108587280.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'M. Born, "Zur Quantenmechanik der Stoßvorgänge," Z. Physik 37, 863–867 (1926), doi:10.1007/BF01397477.',
        'M. A. Nielsen & I. L. Chuang, Quantum Computation and Quantum Information (10th Anniversary Ed., Cambridge University Press, 2010), doi:10.1017/CBO9780511976667.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'Y. Aharonov & D. Bohm, "Significance of Electromagnetic Potentials in the Quantum Theory," Phys. Rev. 115, 485–491 (1959), doi:10.1103/PhysRev.115.485.',
        'M. V. Berry, "Quantal phase factors accompanying adiabatic changes," Proc. R. Soc. Lond. A 392, 45–57 (1984), doi:10.1098/rspa.1984.0023.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'J. J. Sakurai & J. Napolitano, Modern Quantum Mechanics (3rd Ed., Cambridge University Press, 2020), doi:10.1017/9781108587280.',
        'M. A. Nielsen & I. L. Chuang, Quantum Computation and Quantum Information (10th Anniversary Ed., Cambridge University Press, 2010), doi:10.1017/CBO9780511976667.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'G. E. Uhlenbeck & S. Goudsmit, "Ersetzung der Hypothese vom unmechanischen Zwang durch eine Forderung bezüglich des inneren Verhaltens jedes einzelnen Elektrons," Naturwissenschaften 13, 953–954 (1925), doi:10.1007/BF01558878.',
        'W. Gerlach & O. Stern, "Der experimentelle Nachweis der Richtungsquantelung im Magnetfeld," Z. Physik 9, 349–352 (1922), doi:10.1007/BF01326983.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'W. Pauli, "Über den Zusammenhang des Abschlusses der Elektronengruppen im Atom mit der Komplexstruktur der Spektren," Z. Physik 31, 765–783 (1925), doi:10.1007/BF02980631.',
        'W. Pauli, "The Connection Between Spin and Statistics," Phys. Rev. 58, 716–722 (1940), doi:10.1103/PhysRev.58.716.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'W. Pauli, "The Connection Between Spin and Statistics," Phys. Rev. 58, 716–722 (1940), doi:10.1103/PhysRev.58.716.',
        'C. K. Hong, Z. Y. Ou & L. Mandel, "Measurement of subpicosecond time intervals between two photons by interference," Phys. Rev. Lett. 59, 2044–2046 (1987), doi:10.1103/PhysRevLett.59.2044.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'S. N. Bose, "Plancks Gesetz und Lichtquantenhypothese," Z. Physik 26, 178–181 (1924), doi:10.1007/BF01327326.',
        'W. Pauli, "The Connection Between Spin and Statistics," Phys. Rev. 58, 716–722 (1940), doi:10.1103/PhysRev.58.716.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'J. von Neumann, Mathematical Foundations of Quantum Mechanics (Princeton University Press, 1955/2018), doi:10.1515/9781400889921.',
        'U. Fano, "Description of States in Quantum Mechanics by Density Matrix and Operator Techniques," Rev. Mod. Phys. 29, 74–93 (1957), doi:10.1103/RevModPhys.29.74.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'U. Fano, "Description of States in Quantum Mechanics by Density Matrix and Operator Techniques," Rev. Mod. Phys. 29, 74–93 (1957), doi:10.1103/RevModPhys.29.74.',
        'M. A. Nielsen & I. L. Chuang, Quantum Computation and Quantum Information (10th Anniversary Ed., Cambridge University Press, 2010), doi:10.1017/CBO9780511976667.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'J. J. Sakurai & J. Napolitano, Modern Quantum Mechanics (3rd Ed., Cambridge University Press, 2020), doi:10.1017/9781108587280.',
        'M. A. Nielsen & I. L. Chuang, Quantum Computation and Quantum Information (10th Anniversary Ed., Cambridge University Press, 2010), doi:10.1017/CBO9780511976667.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'W. Gerlach & O. Stern, "Der experimentelle Nachweis der Richtungsquantelung im Magnetfeld," Z. Physik 9, 349–352 (1922), doi:10.1007/BF01326983.',
        'J. J. Sakurai & J. Napolitano, Modern Quantum Mechanics (3rd Ed., Cambridge University Press, 2020), doi:10.1017/9781108587280.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'A. Einstein, B. Podolsky & N. Rosen, "Can Quantum-Mechanical Description of Physical Reality Be Considered Complete?," Phys. Rev. 47, 777–780 (1935), doi:10.1103/PhysRev.47.777.',
        'J. S. Bell, "On the Einstein Podolsky Rosen paradox," Physics Physique Fizika 1, 195–200 (1964), doi:10.1103/PhysicsPhysiqueFizika.1.195.',
      ],
      lastReviewed: '2026-12-03',
      simTab: 'chsh',
      simLabel: 'Bell Inequality (CHSH)',
    },
  ],
};
