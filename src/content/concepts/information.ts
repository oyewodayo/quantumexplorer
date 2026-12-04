import type { ConceptGroup } from './types.ts';

export const INFORMATION_GROUP: ConceptGroup = {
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
      references: [
        'B. Schumacher, "Quantum coding," Phys. Rev. A 51, 2738–2747 (1995), doi:10.1103/PhysRevA.51.2738.',
        'M. M. Wilde, Quantum Information Theory (2nd Ed., Cambridge University Press, 2017), doi:10.1017/9781316809976.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'K. Kraus, States, Effects, and Operations: Fundamental Notions of Quantum Theory, Lecture Notes in Physics 190 (Springer, 1983), doi:10.1007/3-540-12732-1.',
        'M. M. Wilde, Quantum Information Theory (2nd Ed., Cambridge University Press, 2017), doi:10.1017/9781316809976.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'A. Uhlmann, "The \'transition probability\' in the state space of a *-algebra," Rep. Math. Phys. 9, 273–279 (1976), doi:10.1016/0034-4877(76)90060-4.',
        'R. Jozsa, "Fidelity for Mixed Quantum States," J. Mod. Opt. 41, 2315–2323 (1994), doi:10.1080/09500349414552171.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'C. A. Fuchs & J. van de Graaf, "Cryptographic distinguishability measures for quantum-mechanical states," IEEE Trans. Inf. Theory 45, 1216–1227 (1999), doi:10.1109/18.761271.',
        'M. A. Nielsen & I. L. Chuang, Quantum Computation and Quantum Information (10th Anniversary Ed., Cambridge University Press, 2010), doi:10.1017/CBO9780511976667.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'C. H. Bennett, H. J. Bernstein, S. Popescu & B. Schumacher, "Concentrating partial entanglement by local operations," Phys. Rev. A 53, 2046–2052 (1996), doi:10.1103/PhysRevA.53.2046.',
        'M. M. Wilde, Quantum Information Theory (2nd Ed., Cambridge University Press, 2017), doi:10.1017/9781316809976.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'D. F. V. James, P. G. Kwiat, W. J. Munro & A. G. White, "Measurement of qubits," Phys. Rev. A 64, 052312 (2001), doi:10.1103/PhysRevA.64.052312.',
        'M. A. Nielsen & I. L. Chuang, Quantum Computation and Quantum Information (10th Anniversary Ed., Cambridge University Press, 2010), doi:10.1017/CBO9780511976667.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'I. L. Chuang & M. A. Nielsen, "Prescription for experimental determination of the dynamics of a quantum black box," J. Mod. Opt. 44, 2455–2467 (1997), doi:10.1080/09500349708231894.',
        'J. F. Poyatos, J. I. Cirac & P. Zoller, "Complete Characterization of a Quantum Process: The Two-Bit Quantum Gate," Phys. Rev. Lett. 78, 390–393 (1997), doi:10.1103/PhysRevLett.78.390.',
      ],
      lastReviewed: '2026-12-03',
      simTab: 'noise',
      simLabel: 'Noise & Decoherence',
    },
  ],
};
