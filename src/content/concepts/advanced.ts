import type { ConceptGroup } from './types.ts';

export const ADVANCED_GROUP: ConceptGroup = {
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
      references: [
        'A. Peruzzo, J. McClean, P. Shadbolt et al., "A variational eigenvalue solver on a photonic quantum processor," Nat. Commun. 5, 4213 (2014), doi:10.1038/ncomms5213.',
        'E. Farhi, J. Goldstone & S. Gutmann, "A Quantum Approximate Optimization Algorithm," arXiv:1411.4028 (2014).',
      ],
      lastReviewed: '2026-12-03',
      simTab: 'algorithms',
      simLabel: 'QFT, QPE & VQE',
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
      references: [
        'J. Preskill, "Quantum Computing in the NISQ era and beyond," Quantum 2, 79 (2018), doi:10.22331/q-2018-08-06-79.',
        'F. Arute, K. Arya, R. Babbush et al., "Quantum supremacy using a programmable superconducting processor," Nature 574, 505–510 (2019), doi:10.1038/s41586-019-1666-5.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'D. Aharonov & M. Ben-Or, "Fault-tolerant quantum computation with constant error," Proc. 29th ACM STOC, 176–188 (1997), doi:10.1145/258533.258579.',
        'B. M. Terhal, "Quantum error correction for quantum memories," Rev. Mod. Phys. 87, 307–346 (2015), doi:10.1103/RevModPhys.87.307.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'A. Yu. Kitaev, "Fault-tolerant quantum computation by anyons," Ann. Phys. 303, 2–30 (2003), doi:10.1016/S0003-4916(02)00018-0.',
        'A. G. Fowler, M. Mariantoni, J. M. Martinis & A. N. Cleland, "Surface codes: Towards practical large-scale quantum computation," Phys. Rev. A 86, 032324 (2012), doi:10.1103/PhysRevA.86.032324.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'A. G. Fowler, M. Mariantoni, J. M. Martinis & A. N. Cleland, "Surface codes: Towards practical large-scale quantum computation," Phys. Rev. A 86, 032324 (2012), doi:10.1103/PhysRevA.86.032324.',
        'Google Quantum AI (R. Acharya et al.), "Quantum error correction below the surface code threshold," Nature 638, 920–926 (2025), doi:10.1038/s41586-024-08449-y.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'S. Bravyi & A. Kitaev, "Universal quantum computation with ideal Clifford gates and noisy ancillas," Phys. Rev. A 71, 022316 (2005), doi:10.1103/PhysRevA.71.022316.',
        'B. Eastin & E. Knill, "Restrictions on Transversal Encoded Quantum Gate Sets," Phys. Rev. Lett. 102, 110502 (2009), doi:10.1103/PhysRevLett.102.110502.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'R. P. Feynman, "Simulating physics with computers," Int. J. Theor. Phys. 21, 467–488 (1982), doi:10.1007/BF02650179.',
        'S. Lloyd, "Universal Quantum Simulators," Science 273, 1073–1078 (1996), doi:10.1126/science.273.5278.1073.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'A. Yu. Kitaev, "Quantum measurements and the Abelian Stabilizer Problem," arXiv:quant-ph/9511026 (1995).',
        'R. Cleve, A. Ekert, C. Macchiavello & M. Mosca, "Quantum algorithms revisited," Proc. R. Soc. Lond. A 454, 339–354 (1998), doi:10.1098/rspa.1998.0164.',
      ],
      lastReviewed: '2026-12-03',
      simTab: 'algorithms',
      simLabel: 'QFT, QPE & VQE',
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
      references: [
        'E. Farhi, J. Goldstone, S. Gutmann & M. Sipser, "Quantum Computation by Adiabatic Evolution," arXiv:quant-ph/0001106 (2000).',
        'T. Albash & D. A. Lidar, "Adiabatic quantum computation," Rev. Mod. Phys. 90, 015002 (2018), doi:10.1103/RevModPhys.90.015002.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'R. Raussendorf & H. J. Briegel, "A One-Way Quantum Computer," Phys. Rev. Lett. 86, 5188–5191 (2001), doi:10.1103/PhysRevLett.86.5188.',
        'M. A. Nielsen & I. L. Chuang, Quantum Computation and Quantum Information (10th Anniversary Ed., Cambridge University Press, 2010), doi:10.1017/CBO9780511976667.',
      ],
      lastReviewed: '2026-12-03',
      simTab: 'teleport',
      simLabel: 'Teleport',
    },
  ],
};
