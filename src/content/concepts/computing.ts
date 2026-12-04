import type { ConceptGroup } from './types.ts';

export const COMPUTING_GROUP: ConceptGroup = {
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
      references: [
        'B. Schumacher, "Quantum coding," Phys. Rev. A 51, 2738–2747 (1995), doi:10.1103/PhysRevA.51.2738.',
        'M. A. Nielsen & I. L. Chuang, Quantum Computation and Quantum Information (10th Anniversary Ed., Cambridge University Press, 2010), doi:10.1017/CBO9780511976667.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'F. Bloch, "Nuclear Induction," Phys. Rev. 70, 460–474 (1946), doi:10.1103/PhysRev.70.460.',
        'M. A. Nielsen & I. L. Chuang, Quantum Computation and Quantum Information (10th Anniversary Ed., Cambridge University Press, 2010), doi:10.1017/CBO9780511976667.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'D. Deutsch, "Quantum computational networks," Proc. R. Soc. Lond. A 425, 73–90 (1989), doi:10.1098/rspa.1989.0099.',
        'A. Barenco, C. H. Bennett, R. Cleve et al., "Elementary gates for quantum computation," Phys. Rev. A 52, 3457–3467 (1995), doi:10.1103/PhysRevA.52.3457.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'D. Deutsch, "Quantum theory, the Church–Turing principle and the universal quantum computer," Proc. R. Soc. Lond. A 400, 97–117 (1985), doi:10.1098/rspa.1985.0070.',
        'M. A. Nielsen & I. L. Chuang, Quantum Computation and Quantum Information (10th Anniversary Ed., Cambridge University Press, 2010), doi:10.1017/CBO9780511976667.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'D. Deutsch, "Quantum computational networks," Proc. R. Soc. Lond. A 425, 73–90 (1989), doi:10.1098/rspa.1989.0099.',
        'M. A. Nielsen & I. L. Chuang, Quantum Computation and Quantum Information (10th Anniversary Ed., Cambridge University Press, 2010), doi:10.1017/CBO9780511976667.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'D. M. Greenberger, M. A. Horne, A. Shimony & A. Zeilinger, "Bell\'s theorem without inequalities," Am. J. Phys. 58, 1131–1143 (1990), doi:10.1119/1.16243.',
        'C. H. Bennett & S. J. Wiesner, "Communication via one- and two-particle operators on Einstein-Podolsky-Rosen states," Phys. Rev. Lett. 69, 2881–2884 (1992), doi:10.1103/PhysRevLett.69.2881.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'W. K. Wootters & W. H. Zurek, "A single quantum cannot be cloned," Nature 299, 802–803 (1982), doi:10.1038/299802a0.',
        'M. A. Nielsen & I. L. Chuang, Quantum Computation and Quantum Information (10th Anniversary Ed., Cambridge University Press, 2010), doi:10.1017/CBO9780511976667.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'P. W. Shor, "Polynomial-Time Algorithms for Prime Factorization and Discrete Logarithms on a Quantum Computer," SIAM J. Comput. 26, 1484–1509 (1997), doi:10.1137/S0097539795293172.',
        'L. K. Grover, "A fast quantum mechanical algorithm for database search," Proc. 28th ACM STOC, 212–219 (1996), doi:10.1145/237814.237866.',
        'R. Cleve, A. Ekert, C. Macchiavello & M. Mosca, "Quantum algorithms revisited," Proc. R. Soc. Lond. A 454, 339–354 (1998), doi:10.1098/rspa.1998.0164.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'P. W. Shor, "Scheme for reducing decoherence in quantum computer memory," Phys. Rev. A 52, R2493–R2496 (1995), doi:10.1103/PhysRevA.52.R2493.',
        'A. M. Steane, "Error Correcting Codes in Quantum Theory," Phys. Rev. Lett. 77, 793–797 (1996), doi:10.1103/PhysRevLett.77.793.',
        'B. M. Terhal, "Quantum error correction for quantum memories," Rev. Mod. Phys. 87, 307–346 (2015), doi:10.1103/RevModPhys.87.307.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'F. Arute, K. Arya, R. Babbush et al., "Quantum supremacy using a programmable superconducting processor," Nature 574, 505–510 (2019), doi:10.1038/s41586-019-1666-5.',
        'J. Preskill, "Quantum Computing in the NISQ era and beyond," Quantum 2, 79 (2018), doi:10.22331/q-2018-08-06-79.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'C. H. Bennett, G. Brassard, C. Crépeau, R. Jozsa, A. Peres & W. K. Wootters, "Teleporting an unknown quantum state via dual classical and Einstein-Podolsky-Rosen channels," Phys. Rev. Lett. 70, 1895–1899 (1993), doi:10.1103/PhysRevLett.70.1895.',
        'M. A. Nielsen & I. L. Chuang, Quantum Computation and Quantum Information (10th Anniversary Ed., Cambridge University Press, 2010), doi:10.1017/CBO9780511976667.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'C. H. Bennett & G. Brassard, "Quantum cryptography: Public key distribution and coin tossing," Theor. Comput. Sci. 560, 7–11 (2014; orig. 1984), doi:10.1016/j.tcs.2014.05.025.',
        'A. K. Ekert, "Quantum cryptography based on Bell\'s theorem," Phys. Rev. Lett. 67, 661–663 (1991), doi:10.1103/PhysRevLett.67.661.',
        'V. Scarani, H. Bechmann-Pasquinucci, N. J. Cerf et al., "The security of practical quantum key distribution," Rev. Mod. Phys. 81, 1301–1350 (2009), doi:10.1103/RevModPhys.81.1301.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'D. Coppersmith, "An approximate Fourier transform useful in quantum factoring," IBM Research Report RC19642 (1994), arXiv:quant-ph/0201067.',
        'P. W. Shor, "Polynomial-Time Algorithms for Prime Factorization and Discrete Logarithms on a Quantum Computer," SIAM J. Comput. 26, 1484–1509 (1997), doi:10.1137/S0097539795293172.',
      ],
      lastReviewed: '2026-12-03',
      simTab: 'algorithms',
      simLabel: 'QFT, QPE & VQE',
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
      references: [
        'M. A. Nielsen & I. L. Chuang, Quantum Computation and Quantum Information (10th Anniversary Ed., Cambridge University Press, 2010), doi:10.1017/CBO9780511976667.',
        'J. J. Sakurai & J. Napolitano, Modern Quantum Mechanics (3rd Ed., Cambridge University Press, 2020), doi:10.1017/9781108587280.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'M. A. Nielsen & I. L. Chuang, Quantum Computation and Quantum Information (10th Anniversary Ed., Cambridge University Press, 2010), doi:10.1017/CBO9780511976667.',
        'D. M. Greenberger, M. A. Horne, A. Shimony & A. Zeilinger, "Bell\'s theorem without inequalities," Am. J. Phys. 58, 1131–1143 (1990), doi:10.1119/1.16243.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'A. Barenco, C. H. Bennett, R. Cleve et al., "Elementary gates for quantum computation," Phys. Rev. A 52, 3457–3467 (1995), doi:10.1103/PhysRevA.52.3457.',
        'M. A. Nielsen & I. L. Chuang, Quantum Computation and Quantum Information (10th Anniversary Ed., Cambridge University Press, 2010), doi:10.1017/CBO9780511976667.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'A. Barenco, C. H. Bennett, R. Cleve et al., "Elementary gates for quantum computation," Phys. Rev. A 52, 3457–3467 (1995), doi:10.1103/PhysRevA.52.3457.',
        'M. A. Nielsen & I. L. Chuang, Quantum Computation and Quantum Information (10th Anniversary Ed., Cambridge University Press, 2010), doi:10.1017/CBO9780511976667.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'A. Barenco, C. H. Bennett, R. Cleve et al., "Elementary gates for quantum computation," Phys. Rev. A 52, 3457–3467 (1995), doi:10.1103/PhysRevA.52.3457.',
        'A. Yu. Kitaev, "Quantum computations: algorithms and error correction," Russ. Math. Surv. 52, 1191–1249 (1997), doi:10.1070/RM1997v052n06ABEH002155.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'D. Deutsch, "Quantum theory, the Church–Turing principle and the universal quantum computer," Proc. R. Soc. Lond. A 400, 97–117 (1985), doi:10.1098/rspa.1985.0070.',
        'D. Deutsch & R. Jozsa, "Rapid solution of problems by quantum computation," Proc. R. Soc. Lond. A 439, 553–558 (1992), doi:10.1098/rspa.1992.0167.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'D. Deutsch & R. Jozsa, "Rapid solution of problems by quantum computation," Proc. R. Soc. Lond. A 439, 553–558 (1992), doi:10.1098/rspa.1992.0167.',
        'L. K. Grover, "A fast quantum mechanical algorithm for database search," Proc. 28th ACM STOC, 212–219 (1996), doi:10.1145/237814.237866.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'M. A. Nielsen & I. L. Chuang, Quantum Computation and Quantum Information (10th Anniversary Ed., Cambridge University Press, 2010), doi:10.1017/CBO9780511976667.',
        'A. G. Fowler, M. Mariantoni, J. M. Martinis & A. N. Cleland, "Surface codes: Towards practical large-scale quantum computation," Phys. Rev. A 86, 032324 (2012), doi:10.1103/PhysRevA.86.032324.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'J. von Neumann, Mathematical Foundations of Quantum Mechanics (Princeton University Press, 1955/2018), doi:10.1515/9781400889921.',
        'M. A. Nielsen & I. L. Chuang, Quantum Computation and Quantum Information (10th Anniversary Ed., Cambridge University Press, 2010), doi:10.1017/CBO9780511976667.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'A. D. Córcoles, M. Takita, K. Inoue et al., "Exploiting Dynamic Quantum Circuits in a Quantum Algorithm with Superconducting Qubits," Phys. Rev. Lett. 127, 100501 (2021), doi:10.1103/PhysRevLett.127.100501.',
        'A. G. Fowler, M. Mariantoni, J. M. Martinis & A. N. Cleland, "Surface codes: Towards practical large-scale quantum computation," Phys. Rev. A 86, 032324 (2012), doi:10.1103/PhysRevA.86.032324.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'A. D. Córcoles, M. Takita, K. Inoue et al., "Exploiting Dynamic Quantum Circuits in a Quantum Algorithm with Superconducting Qubits," Phys. Rev. Lett. 127, 100501 (2021), doi:10.1103/PhysRevLett.127.100501.',
        'C. H. Bennett, G. Brassard, C. Crépeau, R. Jozsa, A. Peres & W. K. Wootters, "Teleporting an unknown quantum state via dual classical and Einstein-Podolsky-Rosen channels," Phys. Rev. Lett. 70, 1895–1899 (1993), doi:10.1103/PhysRevLett.70.1895.',
      ],
      lastReviewed: '2026-12-03',
      simTab: 'teleport',
      simLabel: 'Teleport',
    },
  ],
};
