import type { ConceptGroup } from './types.ts';

export const QEC_GROUP: ConceptGroup = {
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
      references: [
        'K. Kraus, States, Effects, and Operations: Fundamental Notions of Quantum Theory, Lecture Notes in Physics 190 (Springer, 1983), doi:10.1007/3-540-12732-1.',
        'M. A. Nielsen & I. L. Chuang, Quantum Computation and Quantum Information (10th Anniversary Ed., Cambridge University Press, 2010), doi:10.1017/CBO9780511976667.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'P. W. Shor, "Scheme for reducing decoherence in quantum computer memory," Phys. Rev. A 52, R2493–R2496 (1995), doi:10.1103/PhysRevA.52.R2493.',
        'E. Knill & R. Laflamme, "Theory of quantum error-correcting codes," Phys. Rev. A 55, 900–911 (1997), doi:10.1103/PhysRevA.55.900.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'E. Knill & R. Laflamme, "Theory of quantum error-correcting codes," Phys. Rev. A 55, 900–911 (1997), doi:10.1103/PhysRevA.55.900.',
        'E. Knill, R. Laflamme & L. Viola, "Theory of Quantum Error Correction for General Noise," Phys. Rev. Lett. 84, 2525–2528 (2000), doi:10.1103/PhysRevLett.84.2525.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'D. Gottesman, "Stabilizer Codes and Quantum Error Correction," Ph.D. Thesis, Caltech (1997), arXiv:quant-ph/9705052.',
        'M. A. Nielsen & I. L. Chuang, Quantum Computation and Quantum Information (10th Anniversary Ed., Cambridge University Press, 2010), doi:10.1017/CBO9780511976667.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'E. Dennis, A. Kitaev, A. Landahl & J. Preskill, "Topological quantum memory," J. Math. Phys. 43, 4452–4505 (2002), doi:10.1063/1.1499754.',
        'A. G. Fowler, M. Mariantoni, J. M. Martinis & A. N. Cleland, "Surface codes: Towards practical large-scale quantum computation," Phys. Rev. A 86, 032324 (2012), doi:10.1103/PhysRevA.86.032324.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'A. R. Calderbank & P. W. Shor, "Good quantum error-correcting codes exist," Phys. Rev. A 54, 1098–1105 (1996), doi:10.1103/PhysRevA.54.1098.',
        'A. M. Steane, "Error Correcting Codes in Quantum Theory," Phys. Rev. Lett. 77, 793–797 (1996), doi:10.1103/PhysRevLett.77.793.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'D. Gottesman, "Stabilizer Codes and Quantum Error Correction," Ph.D. Thesis, Caltech (1997), arXiv:quant-ph/9705052.',
        'A. G. Fowler, M. Mariantoni, J. M. Martinis & A. N. Cleland, "Surface codes: Towards practical large-scale quantum computation," Phys. Rev. A 86, 032324 (2012), doi:10.1103/PhysRevA.86.032324.',
      ],
      lastReviewed: '2026-12-03',
      simTab: 'qec',
      simLabel: 'Error Correction',
    },
    {
      titleKey: 'concepts.transversalGatesTitle',
      slug: 'transversal-gates',
      titleDefault: 'Transversal Gates (Bitwise Fault-Tolerant Gates)',
      definition:
        'A transversal logical gate is a fault-tolerant operation implemented by applying independent physical gates bitwise across corresponding physical qubits of one or more code blocks, preventing a single physical fault from spreading to multiple qubits inside the same block.',
      formula: '\\overline{U} = U_1 \\otimes U_2 \\otimes \\cdots \\otimes U_n \\quad (\\text{bitwise across code blocks})',
      bodyKey: 'concepts.transversalGatesBody',
      bodyDefault:
        'In fault-tolerant quantum computing, applying an arbitrary multi-qubit gate directly inside a single code block is dangerous because a single physical error on one wire can propagate through entangling gates into a high-weight correlated error exceeding the code distance d. Transversal (bitwise) gates eliminate within-block error proliferation by construction: a single-qubit logical gate acts bitwise as U_1 ⊗ U_2 ⊗ ⋯ ⊗ U_n on each physical qubit independently, while a two-qubit logical gate (such as bitwise CNOT between corresponding qubit indices i of block A and block B in any CSS code) couples each physical qubit in block A to at most one physical qubit in block B. Consequently, any single physical gate fault produces at most one error per code block—well within the code\'s error-correcting capacity. However, by the Eastin–Knill theorem, transversal bitwise gates alone can never form a universal gate set.',
      keyPoints: [
        'Bitwise execution across corresponding qubits guarantees a single physical fault causes at most one error per code block.',
        'All CSS codes natively support transversal bitwise CNOT, and the Steane [[7, 1, 3]] code supports the entire Clifford group transversally.',
        'By the Eastin–Knill theorem, transversal gates must be paired with magic-state distillation, lattice surgery, or code switching for universality.',
      ],
      aliases: ['transversal gates', 'transversal gate', 'bitwise gates', 'bitwise gate', 'bitwise CNOT'],
      references: [
        'B. Eastin & E. Knill, "Restrictions on Transversal Encoded Quantum Gate Sets," Phys. Rev. Lett. 102, 110502 (2009), doi:10.1103/PhysRevLett.102.110502.',
        'D. Bluvstein, S. J. Evered, A. A. Geim et al., "Logical quantum processor based on reconfigurable atom arrays," Nature 626, 58–65 (2024), doi:10.1038/s41586-023-06927-3.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'B. Eastin & E. Knill, "Restrictions on Transversal Encoded Quantum Gate Sets," Phys. Rev. Lett. 102, 110502 (2009), doi:10.1103/PhysRevLett.102.110502.',
        'S. Bravyi & A. Kitaev, "Universal quantum computation with ideal Clifford gates and noisy ancillas," Phys. Rev. A 71, 022316 (2005), doi:10.1103/PhysRevA.71.022316.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'D. Aharonov & M. Ben-Or, "Fault-tolerant quantum computation with constant error," Proc. 29th ACM STOC, 176–188 (1997), doi:10.1145/258533.258579.',
        'Google Quantum AI (R. Acharya et al.), "Quantum error correction below the surface code threshold," Nature 638, 920–926 (2025), doi:10.1038/s41586-024-08449-y.',
      ],
      lastReviewed: '2026-12-03',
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
      references: [
        'S. Bravyi, A. W. Cross, J. M. Gambetta, D. Maslov, P. Rall & T. J. Yoder, "High-threshold and low-overhead fault-tolerant quantum memory," Nature 627, 778–782 (2024), doi:10.1038/s41586-024-07107-7.',
        'B. M. Terhal, "Quantum error correction for quantum memories," Rev. Mod. Phys. 87, 307–346 (2015), doi:10.1103/RevModPhys.87.307.',
      ],
      lastReviewed: '2026-12-03',
      simTab: 'qec',
      simLabel: 'Error Correction',
    },
    {
      titleKey: 'concepts.repetitionCodeTitle',
      slug: 'quantum-repetition-code',
      titleDefault: 'Quantum Repetition Code (3-Qubit Bit-Flip & Phase-Flip Codes)',
      definition:
        'The quantum repetition code is the simplest stabilizer code, encoding a single logical qubit into an entangled multi-qubit subspace (such as α|000⟩ + β|111⟩ for bit flips or α|+++⟩ + β|−−−⟩ for phase flips) to detect and correct single-axis Pauli errors without cloning the unknown state.',
      formula: 'P_L(p) = 3p^2(1 - p) + p^3 = 3p^2 - 2p^3, \\qquad P_L(p) < p \\iff p < \\tfrac{1}{2}',
      bodyKey: 'concepts.repetitionCodeBody',
      bodyDefault:
        'Unlike classical repetition coding, a quantum repetition code does not clone |ψ⟩ into |ψ⟩⊗³; instead, two CNOT gates entangle the data qubit with two |0⟩ ancillas to produce |ψ_L⟩ = α|000⟩ + β|111⟩, the +1 eigenspace of commuting parity stabilizers S_1 = Z_1 Z_2 and S_2 = Z_2 Z_3. Single bit flips X_1, X_2, X_3 map the 2D code space into three mutually orthogonal 2D error subspaces with distinct syndromes (−,+), (−,−), and (+,−), allowing exact recovery while learning nothing about α and β. Under independent single-qubit bit-flip noise with probability p (and ideal circuits), majority recovery fails only on 2 or 3 flips, suppressing error quadratically to P_L(p) = 3p² − 2p³ below the idealized break-even point p = 1/2. However, because any single Z_i commutes with Z_1 Z_2 and Z_2 Z_3 yet flips the logical phase (d_X = 3, d_Z = 1), the bit-flip code actually amplifies phase errors (~3p_Z); applying transversal Hadamards (HXH = Z, HZH = X) yields the dual phase-flip code with checks X_1 X_2 and X_2 X_3, and concatenating both yields Shor\'s [[9, 1, 3]] code.',
      keyPoints: [
        'Splits the 8D Hilbert space of 3 qubits into four orthogonal 2D subspaces: the code space 𝒞 and three single-flip error spaces X_i 𝒞.',
        'Suppresses independent single-axis noise from O(p) to O(3p²) for p < 1/2, but protects only one Pauli basis ([[3, 1, 1]]* with d_X = 3, d_Z = 1).',
        'Hadamard duality (HXH = Z, HZH = X) maps the bit-flip code directly into the phase-flip code; concatenating both builds Shor\'s 9-qubit code.',
      ],
      references: [
        'P. W. Shor, "Scheme for reducing decoherence in quantum computer memory," Phys. Rev. A 52, R2493–R2496 (1995), doi:10.1103/PhysRevA.52.R2493.',
        'M. A. Nielsen & I. L. Chuang, Quantum Computation and Quantum Information (10th Anniversary Ed., Cambridge University Press, 2010), doi:10.1017/CBO9780511976667.',
      ],
      lastReviewed: '2026-12-03',
      simTab: 'qec',
      simLabel: 'Error Correction',
    },
    {
      titleKey: 'concepts.fiveQubitCodeTitle',
      slug: 'five-qubit-code-and-hamming-bound',
      titleDefault: 'The 5-Qubit Perfect Code ([[5, 1, 3]]) & Quantum Hamming Bound',
      definition:
        'The 5-qubit code [[5, 1, 3]] is the smallest possible quantum error-correcting code capable of correcting any arbitrary single-qubit error, saturating the non-degenerate Quantum Hamming Bound with exact equality.',
      formula: '2^k \\sum_{j=0}^{t} 3^j \\binom{n}{j} \\le 2^n \\;\\xrightarrow{k=1,\\,t=1}\\; 2(1 + 3n) \\le 2^n \\;\\Longrightarrow\\; n \\ge 5',
      bodyKey: 'concepts.fiveQubitCodeBody',
      bodyDefault:
        'To correct any single-qubit Pauli error (X, Y, or Z on any of n qubits) plus the no-error identity I in a non-degenerate code encoding k = 1 logical qubit, the 2ⁿ-dimensional Hilbert space must accommodate 1 + 3n mutually orthogonal 2-dimensional subspaces—giving the Quantum Hamming Bound 2(1 + 3n) ≤ 2ⁿ. At n = 4 this fails (26 > 16), whereas at n = 5 it holds with exact equality (32 = 2⁵), making the [[5, 1, 3]] code (discovered independently in 1996 by Laflamme, Miquel, Paz, and Zurek and by Bennett, DiVincenzo, Smolin, and Wootters) a "perfect" quantum code. It is a non-CSS stabilizer code defined by four cyclic permutations of XZZXI (XZZXI, IXZZX, XIXZZ, ZXIXZ), so every one of the 15 non-trivial 4-bit syndromes uniquely identifies one of the 15 single-qubit Pauli errors (3 per qubit × 5 qubits).',
      keyPoints: [
        'The non-degenerate Quantum Hamming Bound proves no 4-qubit code can correct arbitrary single-qubit errors; n = 5 is the strict minimum.',
        'Every single 4-bit syndrome (2⁴ = 16 outcomes) is utilized: 1 for no error and 15 for all single-qubit X, Y, Z faults across 5 qubits.',
        'Unlike Shor\'s [[9, 1, 3]] and Steane\'s [[7, 1, 3]] codes, the [[5, 1, 3]] code is non-CSS—each stabilizer mixes X and Z operators.',
      ],
      references: [
        'R. Laflamme, C. Miquel, J. P. Paz & W. H. Zurek, "Perfect Quantum Error Correcting Code," Phys. Rev. Lett. 77, 198–201 (1996), doi:10.1103/PhysRevLett.77.198.',
        'C. H. Bennett, D. P. DiVincenzo, J. A. Smolin & W. K. Wootters, "Mixed-state entanglement and quantum error correction," Phys. Rev. A 54, 3824–3851 (1996), doi:10.1103/PhysRevA.54.3824.',
      ],
      lastReviewed: '2026-12-03',
      simTab: 'qec',
      simLabel: 'Error Correction',
    },
    {
      titleKey: 'concepts.degenerateCodesTitle',
      slug: 'degenerate-quantum-codes',
      titleDefault: 'Degenerate vs. Non-Degenerate Quantum Codes',
      definition:
        'A quantum error-correcting code is degenerate when two or more distinct physical errors act identically on the logical code subspace (differing only by a stabilizer operator), yielding a rank-deficient Knill–Laflamme matrix C_ab—a uniquely quantum phenomenon with no classical coding-theory analogue.',
      formula: 'P E_a^{\\dagger} E_b P = C_{ab} P, \\qquad E_a^{\\dagger} E_b \\in \\mathcal{S} \\implies \\operatorname{rank}(C) < |\\{E_a\\}|',
      bodyKey: 'concepts.degenerateCodesBody',
      bodyDefault:
        'In classical error correction, distinct correctable bit-flip patterns must produce distinct syndromes so the decoder knows exactly which bits to flip back. In quantum error correction, however, stabilizers act as the identity on every logical codeword (S|ψ_L⟩ = +|ψ_L⟩). Consequently, if two distinct errors E_a and E_b satisfy E_a† E_b ∈ S, they map the code space into the exact same error subspace and are corrected by the exact same recovery operator—even though the syndrome cannot distinguish between them. In Shor\'s [[9, 1, 3]] code, for example, Z_1, Z_2, and Z_3 within the same 3-qubit block differ by Z_1 Z_2, Z_2 Z_3 ∈ S and are all fixed by applying Z_1. Degeneracy is also central to topological surface codes and qLDPC codes (where stabilizer-equivalent error chains belong to the same homology class) and enables degenerate codes to bypass the non-degenerate Quantum Hamming Bound.',
      keyPoints: [
        'Non-degenerate codes (full-rank C_ab, e.g., [[5, 1, 3]], Steane [[7, 1, 3]]) map distinct correctable errors to distinct orthogonal subspaces.',
        'Degenerate codes (rank-deficient C_ab, e.g., Shor [[9, 1, 3]], surface codes) share syndromes among stabilizer-equivalent errors without hurting recovery.',
        'Because degeneracy has no classical counterpart, quantum decoders can sum over equivalent coset errors rather than locating a unique microscopic fault.',
      ],
      references: [
        'E. Knill & R. Laflamme, "Theory of quantum error-correcting codes," Phys. Rev. A 55, 900–911 (1997), doi:10.1103/PhysRevA.55.900.',
        'P. W. Shor, "Scheme for reducing decoherence in quantum computer memory," Phys. Rev. A 52, R2493–R2496 (1995), doi:10.1103/PhysRevA.52.R2493.',
      ],
      lastReviewed: '2026-12-03',
      simTab: 'qec',
      simLabel: 'Error Correction',
    },
    {
      titleKey: 'concepts.cliffordGottesmanKnillTitle',
      slug: 'clifford-group-and-gottesman-knill',
      titleDefault: 'Clifford Group & Gottesman–Knill Theorem',
      definition:
        'The n-qubit Clifford group is the group of unitary operators that map Pauli operators to Pauli operators under conjugation (generated by H, S, and CNOT), and the Gottesman–Knill theorem proves that any circuit restricted to stabilizer preparations, Clifford gates, and Pauli measurements can be simulated efficiently on a classical computer.',
      formula: '\\mathcal{C}_n = \\{ U \\in U(2^n) : U \\mathcal{P}_n U^{\\dagger} = \\mathcal{P}_n \\} = \\langle H, S, \\text{CNOT} \\rangle',
      bodyKey: 'concepts.cliffordGottesmanKnillBody',
      bodyDefault:
        'Because Clifford unitaries preserve the n-qubit Pauli group under conjugation (for example, HXH = Z, SXS† = Y, and CNOT(X⊗I)CNOT = X⊗X), an n-qubit stabilizer state evolving under Clifford gates is completely tracked by updating only n Pauli stabilizer generators—requiring O(n²) classical bits rather than 2ⁿ complex amplitudes. Daniel Gottesman and Emanuel Knill (1998) proved that stabilizer-state initialization, Clifford gates, Pauli measurements, and classical feedforward conditioned on measurement outcomes are all classically simulable in polynomial time (formalized in O(n²) symplectic tableau algorithms such as Stim). This reveals a profound fact about quantum computing: entanglement alone (even massive multipartite GHZ or cluster-state entanglement) does not guarantee quantum speedup. Universal quantum computation requires adding at least one non-Clifford gate such as T = diag(1, e^(iπ/4)) or Toffoli—precisely the resource forbidden from being transversal alongside Cliffords by the Eastin–Knill theorem.',
      keyPoints: [
        'Generated by {H, S, CNOT}, the Clifford group normalizes the Pauli group and underpins stabilizer QEC circuits and fast QEC simulators (e.g., Stim).',
        'Gottesman–Knill proves stabilizer circuits—despite generating massive entanglement—offer no exponential computational speedup over classical machines.',
        'Adding a single non-Clifford gate (such as T = diag(1, e^(iπ/4))) upgrades the Clifford group to a universal quantum gate set.',
      ],
      references: [
        'D. Gottesman, "The Heisenberg Representation of Quantum Computers," arXiv:quant-ph/9807006 (1998).',
        'S. Aaronson & D. Gottesman, "Improved simulation of stabilizer circuits," Phys. Rev. A 70, 052328 (2004), doi:10.1103/PhysRevA.70.052328.',
      ],
      lastReviewed: '2026-12-03',
      simTab: 'gates',
      simLabel: 'Gates',
    },
    {
      titleKey: 'concepts.hookErrorsTitle',
      slug: 'hook-errors',
      titleDefault: 'Hook Errors & Fault-Tolerant Syndrome Extraction',
      definition:
        'A hook error is a correlated multi-qubit data error produced when a single physical fault on a syndrome-extraction ancilla qubit propagates through subsequent entangling gates (CNOT/CZ) onto multiple data qubits within the same code block.',
      formula: 'X_{\\text{anc}} \\xrightarrow{\\text{CNOT}_{a \\to d_3},\\; \\text{CNOT}_{a \\to d_4}} X_{\\text{anc}} X_{d_3} X_{d_4} \\quad \\Longrightarrow \\quad d_{\\text{eff}} \\to \\lceil d / 2 \\rceil',
      bodyKey: 'concepts.hookErrorsBody',
      bodyDefault:
        'Measuring a weight-4 stabilizer such as X_1 X_2 X_3 X_4 with a single bare ancilla qubit requires four sequential CNOT gates. If an X fault strikes the ancilla halfway through (after the second CNOT), the remaining two CNOTs copy that single fault onto both data qubits d_3 and d_4 simultaneously. If the resulting weight-2 data error lies parallel to a logical operator string in a distance-d surface code, just ⌈d/2⌉ hook faults can cause a logical error—cutting the effective code distance nearly in half and ruining fault tolerance (for example, a single hook fault breaks a d = 3 code!). Fault-tolerant syndrome extraction prevents hook errors from degrading code distance via hook-safe CNOT gate scheduling (choosing Z/N-shaped check orderings so weight-2 hook errors orient strictly perpendicular to the corresponding logical boundary), Shor/Steane/Knill verified ancilla states, or flag-qubit circuits that catch mid-circuit ancilla faults in real time.',
      keyPoints: [
        'A single physical fault on a shared syndrome ancilla can fan out into a weight-2 data error inside one code block.',
        'Unmitigated hook errors aligned with a logical operator drop the effective code distance from d down to ⌈d/2⌉.',
        'Neutralized via hook-safe CNOT schedules in planar surface codes or flag-qubit verification in general stabilizer and qLDPC codes.',
      ],
      references: [
        'E. Dennis, A. Kitaev, A. Landahl & J. Preskill, "Topological quantum memory," J. Math. Phys. 43, 4452–4505 (2002), doi:10.1063/1.1499754.',
        'Y. Tomita & K. M. Svore, "Low-distance surface codes under realistic quantum noise," Phys. Rev. A 90, 062320 (2014), doi:10.1103/PhysRevA.90.062320.',
        'R. Chao & B. W. Reichardt, "Quantum Error Correction with Only Two Extra Qubits," Phys. Rev. Lett. 121, 050502 (2018), doi:10.1103/PhysRevLett.121.050502.',
      ],
      lastReviewed: '2026-12-03',
      simTab: 'qec',
      simLabel: 'Error Correction',
    },
    {
      titleKey: 'concepts.magicStateDistillationTitle',
      slug: 'magic-state-distillation',
      titleDefault: 'Magic State Distillation & Gate Teleportation',
      definition:
        'Magic state distillation is a fault-tolerant purification protocol (Bravyi & Kitaev, 2005) that consumes many noisy non-stabilizer ancilla states using only Clifford operations and post-selection to produce ultra-high-fidelity |T⟩ magic states, which are then injected as logical non-Clifford T gates via gate teleportation.',
      formula: 'p_{\\text{out}} \\approx 35\\,p^3 \\;\\text{(15-to-1 factory)}, \\qquad |\\psi\\rangle|T\\rangle \\xrightarrow{\\text{CNOT},\\, M_Z,\\, S^{m}} T|\\psi\\rangle',
      bodyKey: 'concepts.magicStateDistillationBody',
      bodyDefault:
        'Because the Eastin–Knill theorem forbids implementing a universal gate set using transversal gates alone, fault-tolerant architectures built on 2D codes (such as the surface code) implement Clifford gates {H, S, CNOT} natively and supply the missing non-Clifford T = diag(1, e^(iπ/4)) gate using distilled magic states |T⟩ = (|0⟩ + e^(iπ/4)|1⟩)/√2. In the canonical 15-to-1 protocol, 15 noisy logical |T⟩ states with error rate p are fed into an error-detecting circuit based on the [[15, 1, 3]] punctured Reed–Muller code (which supports transversal T); post-selecting on trivial stabilizer syndromes outputs 1 distilled |T⟩ state with cubically suppressed error p_out ≈ 35 p³ (which can be cascaded recursively to 10⁻¹²). The purified |T⟩ state then executes a logical T gate on an arbitrary data qubit |ψ⟩ via gate teleportation: apply a logical CNOT from |ψ⟩ to |T⟩, measure the ancilla in the Z basis, and apply a conditional Clifford S correction if the outcome is 1. Because magic-state factories can dominate physical-qubit budgets, modern techniques such as magic-state cultivation aim to drastically reduce T-gate overhead.',
      keyPoints: [
        'Circumvents the Eastin–Knill barrier using strictly Clifford-only distillation circuits plus post-selection on syndromes.',
        'The landmark 15-to-1 Bravyi–Kitaev protocol achieves cubic error suppression p_out ≈ 35 p³ per distillation level.',
        'Gate teleportation consumes each distilled |T⟩ state with one CNOT, one Z measurement, and a conditional Clifford S gate.',
      ],
      aliases: [
        'magic-state distillation',
        'magic state distillation',
        'magic-state injection',
        'magic state injection',
        'magic-state cultivation',
        'gate teleportation',
      ],
      references: [
        'S. Bravyi & A. Kitaev, "Universal quantum computation with ideal Clifford gates and noisy ancillas," Phys. Rev. A 71, 022316 (2005), doi:10.1103/PhysRevA.71.022316.',
        'B. Eastin & E. Knill, "Restrictions on Transversal Encoded Quantum Gate Sets," Phys. Rev. Lett. 102, 110502 (2009), doi:10.1103/PhysRevLett.102.110502.',
      ],
      lastReviewed: '2026-12-03',
      simTab: 'qec',
      simLabel: 'Error Correction',
    },
    {
      titleKey: 'concepts.codeSwitchingTitle',
      slug: 'code-switching-and-gauge-fixing',
      titleDefault: 'Code Switching & Gauge Fixing (Subsystem Codes)',
      definition:
        'Code switching is a fault-tolerant strategy for universal quantum computation that circumvents the Eastin–Knill theorem by switching an encoded logical qubit between two quantum codes possessing complementary transversal gate sets—unified in 3D subsystem codes via local gauge fixing.',
      formula: '[[7,1,3]]_{\\{H,\\,S,\\,\\text{CNOT}\\}} \\xleftrightarrow{\\text{gauge fixing}} [[15,1,3]]_{\\{T,\\,\\text{CNOT}\\}}',
      bodyKey: 'concepts.codeSwitchingBody',
      bodyDefault:
        'While magic-state distillation injects non-Clifford gates using large offline factories, code switching achieves universality directly by moving logical states between two stabilizer codes whose transversal gates together generate a universal set. A canonical pairing switches between the 2D [[7, 1, 3]] Steane color code (where H, S, and CNOT are transversal) and the 3D [[15, 1, 3]] Reed–Muller color code (where non-Clifford T and CNOT are transversal). Hector Bombin (2015) showed that both codes arise as different gauge fixings of a single 3D gauge color code—a subsystem code whose logical space splits into protected logical qubits plus redundant gauge qubits. Measuring local gauge operators switches fault-tolerantly between the two codes in constant depth without dedicated magic-state factories, trading factory space-time overhead for 3D (or non-local) qubit connectivity and lower circuit-level thresholds.',
      keyPoints: [
        'Pairs two codes with complementary transversal gate sets (e.g., 2D Steane Cliffords and 3D Reed–Muller T gate) to achieve universality.',
        'In 3D gauge color codes, switching is performed by measuring local gauge operators (gauge fixing) without teleporting between separate blocks.',
        'Avoids dedicated magic-state distillation factories, at the expense of higher-dimensional connectivity and stricter physical error thresholds.',
      ],
      references: [
        'H. Bombín, "Gauge color codes: optimal transversal gates and gauge fixing in topological stabilizer codes," New J. Phys. 17, 083002 (2015), doi:10.1088/1367-2630/17/8/083002.',
        'B. Eastin & E. Knill, "Restrictions on Transversal Encoded Quantum Gate Sets," Phys. Rev. Lett. 102, 110502 (2009), doi:10.1103/PhysRevLett.102.110502.',
      ],
      lastReviewed: '2026-12-03',
      simTab: 'qec',
      simLabel: 'Error Correction',
    },
    {
      titleKey: 'concepts.qecNoiseModelsTitle',
      slug: 'qec-noise-models-and-thresholds',
      titleDefault: 'QEC Noise Models (Code-Capacity, Phenomenological & Circuit-Level Thresholds)',
      definition:
        'Quantum error-correction thresholds are benchmarked across three progressively more realistic noise models—code-capacity, phenomenological, and circuit-level—whose thresholds p_th differ by an order of magnitude depending on whether syndrome measurements and entangling gates are modeled as faulty.',
      formula: 'p_{\\text{th}}^{\\text{code-cap}} \\;(\\sim 10\\%) \\;>\\; p_{\\text{th}}^{\\text{phenom}} \\;(\\sim 3\\%) \\;>\\; p_{\\text{th}}^{\\text{circuit}} \\;(\\sim 0.7\\%\\text{–}1.0\\%)',
      bodyKey: 'concepts.qecNoiseModelsBody',
      bodyDefault:
        'Quoting a single "threshold" for a quantum code is meaningless without specifying the underlying noise model. (1) Code-capacity noise assumes only idle data qubits suffer Pauli faults while syndrome extraction and recovery are completely noiseless (giving p_th ≈ 10.9% for the 2D surface code under independent X/Z errors, and p = 50% for the 1-axis 3-qubit repetition code). (2) Phenomenological noise adds independent syndrome-readout flip errors, forcing ~d repeated syndrome rounds and lowering the surface-code threshold to ~2.9%–3.3%. (3) Circuit-level noise—the hardware-realistic standard—models every physical one- and two-qubit gate, idle step, reset, and measurement inside the syndrome-extraction circuit as noisy (including hook errors), yielding p_th ≈ 0.7%–1.0% for the rotated surface code. Below circuit-level threshold, performance is quantified by the error-suppression factor Λ ≡ ε(d)/ε(d+2) ≈ p_th/p (with Λ > 1 confirming exponential suppression) and the strictest break-even criterion: logical memory lifetime exceeding the best constituent physical qubit on the same processor (e.g., Google Willow\'s Λ = 2.14 ± 0.02 and 2.4 ± 0.3× lifetime gain in 2025).',
      keyPoints: [
        'Code-capacity (~10%), phenomenological (~3%), and circuit-level (~0.7%–1.0%) thresholds differ sharply because noisy gates and readouts inject errors during QEC itself.',
        'The error-suppression factor Λ = ε(d)/ε(d+2) > 1 directly measures below-threshold exponential error reduction as distance increases.',
        'True hardware break-even compares a logical qubit against the single best physical qubit in the same device, not an average qubit.',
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
      titleKey: 'concepts.spacetimeSyndromeGraphsTitle',
      slug: 'spacetime-syndrome-graphs-and-homological-equivalence',
      titleDefault: 'Space-Time Syndrome Graphs & Homological Equivalence',
      definition:
        'Repeated noisy stabilizer measurements form a (2+1)-dimensional space-time detector graph whose spatial edges represent data-qubit errors and timelike edges represent measurement faults; decoding succeeds whenever the inferred recovery chain lies in the same homological equivalence class as the actual physical error.',
      formula: 'd_i(t) = s_i(t) \\oplus s_i(t - 1), \\qquad R \\cdot E \\in \\mathcal{S} \\;\\text{(trivial homology class)}',
      bodyKey: 'concepts.spacetimeSyndromeGraphsBody',
      bodyDefault:
        'When ancilla measurements themselves can fail, a single −1 stabilizer outcome cannot tell whether a data qubit flipped or the readout merely misreported. By running ~d consecutive rounds of syndrome extraction on a 2D surface code and taking temporal differences d_i(t) = s_i(t) ⊕ s_i(t − 1), persistent data-qubit errors generate pairs of detection events linked by horizontal spatial edges, isolated readout errors create vertical pairs separated by one timelike edge, and mid-circuit gate or hook faults create diagonal space-time edges. Classical decoders match these detection events across the 3D (2+1D) lattice to propose a recovery operator R. Crucially, by homological equivalence, R does not need to match the exact microscopic error chain E: as long as the combined operator R · E forms a closed contractible loop (a product of stabilizers in S) rather than a nontrivial string connecting opposite boundaries, the logical state is restored with zero logical error.',
      keyPoints: [
        'Temporal XOR of consecutive rounds separates spatial data-qubit errors (horizontal edges) from timelike readout faults (vertical edges).',
        'Because measurement faults mimic data errors in a single round, fault-tolerant memory and logic require O(d) syndrome rounds per logical cycle.',
        'Homological equivalence means any recovery chain R satisfying R · E ∈ S restores the logical qubit exactly—the decoder need not guess the exact microscopic path.',
      ],
      references: [
        'E. Dennis, A. Kitaev, A. Landahl & J. Preskill, "Topological quantum memory," J. Math. Phys. 43, 4452–4505 (2002), doi:10.1063/1.1499754.',
        'A. G. Fowler, M. Mariantoni, J. M. Martinis & A. N. Cleland, "Surface codes: Towards practical large-scale quantum computation," Phys. Rev. A 86, 032324 (2012), doi:10.1103/PhysRevA.86.032324.',
      ],
      lastReviewed: '2026-12-03',
      simTab: 'qec',
      simLabel: 'Error Correction',
    },
    {
      titleKey: 'concepts.realTimeDecodersTitle',
      slug: 'real-time-qec-decoders',
      titleDefault: 'Classical QEC Decoders & Real-Time Decoding Backlog',
      definition:
        'A classical QEC decoder is a real-time inference algorithm (such as MWPM, Union-Find, tensor-network, or machine-learning decoders) that translates streaming syndrome defects into logical recovery updates faster than syndromes arrive to prevent an exponential decoding backlog.',
      formula: 't_{\\text{decode}} < t_{\\text{cycle}} \\;(\\sim 1\\,\\mu\\text{s on superconducting chips}) \\;\\implies\\; \\text{no backlog blow-up}',
      bodyKey: 'concepts.realTimeDecodersBody',
      bodyDefault:
        'Fault-tolerant quantum computation is a tightly coupled quantum–classical loop in which a classical processor must decode syndromes continuously in real time. Leading decoder families span a sharp accuracy–latency trade-off: Minimum-Weight Perfect Matching (MWPM, e.g., PyMatching) pairs space-time defects along shortest weighted paths and is the fast, accurate standard for surface codes; Union-Find grows clusters using spanning trees in near-linear O(N α(N)) time for low-latency FPGA/ASIC integration; Tensor-Network decoders approximate exact maximum-likelihood coset sums over degenerate errors at higher compute cost; and Machine-Learning decoders (such as AlphaQubit) learn hardware-specific correlated noise, crosstalk, and leakage directly from data. As Barbara Terhal highlighted, if average decoding throughput falls behind the hardware syndrome cycle (~1 μs in superconducting transmons), pending syndrome queues grow exponentially during conditional non-Clifford T-gate feedforward—making sub-microsecond real-time decoding a critical systems frontier.',
      keyPoints: [
        'Core decoder families trade off speed vs. accuracy: Union-Find (near-linear, FPGA-ready), MWPM (fast standard), Tensor Network (near-optimal), and ML/AlphaQubit (correlated noise & leakage aware).',
        'During non-Clifford gate teleportation, future Clifford corrections depend on decoded past syndromes—so decoder latency directly limits logical clock speed.',
        'If decoding rate drops below syndrome generation rate, Terhal\'s backlog problem causes an exponential slowdown in logical execution.',
      ],
      references: [
        'B. M. Terhal, "Quantum error correction for quantum memories," Rev. Mod. Phys. 87, 307–346 (2015), doi:10.1103/RevModPhys.87.307.',
        'N. Delfosse & N. H. Nickerson, "Almost-linear time decoding algorithm for topological codes," Quantum 5, 595 (2021), doi:10.22331/q-2021-12-02-595.',
        'J. Bausch, A. W. Senior, F. J. H. Heras et al., "Learning high-accuracy error decoding for quantum processors," Nature 635, 834–840 (2024), doi:10.1038/s41586-024-08148-8.',
      ],
      lastReviewed: '2026-12-03',
      simTab: 'qec',
      simLabel: 'Error Correction',
    },
    {
      titleKey: 'concepts.coherentErrorsTitle',
      slug: 'coherent-vs-stochastic-errors',
      titleDefault: 'Coherent Errors vs. Stochastic Pauli Noise',
      definition:
        'Coherent errors are systematic unitary over-rotations or phase drifts (such as exp(−iθX/2)) whose quantum amplitudes can interfere constructively across gates and qubits, whereas stochastic Pauli noise applies random discrete errors {I, X, Y, Z} probabilistically without cross-term interference.',
      formula: 'E(\\theta) = e^{-i\\frac{\\theta}{2}X} = \\cos\\!\\left(\\frac{\\theta}{2}\\right)I - i\\sin\\!\\left(\\frac{\\theta}{2}\\right)X \\xrightarrow{\\text{syndrome}} P(X) = \\sin^2\\!\\left(\\frac{\\theta}{2}\\right) \\approx \\frac{\\theta^2}{4}',
      bodyKey: 'concepts.coherentErrorsBody',
      bodyDefault:
        'While syndrome projection discretizes a single-qubit coherent rotation exp(−iθX/2) into no error with probability cos²(θ/2) and a correctable X flip with probability sin²(θ/2) ≈ θ²/4, coherent errors behave far more dangerously than stochastic Pauli noise of equal average infidelity before projection occurs. Because systematic unitary errors—such as miscalibrated microwave pulse amplitudes, residual ZZ crosstalk, or static detuning—add coherently in amplitude rather than incoherently in probability, N consecutive over-rotations can accumulate error probability as O(N² θ²) instead of O(N θ²), and worst-case diamond-norm error scales as O(θ) rather than O(θ²). In fault-tolerant circuits, residual logical coherence can persist even after syndrome extraction unless suppressed via precise calibration, dynamical decoupling, or randomized compiling (Pauli twirling), which inserts random Pauli frames to convert coherent errors into benign stochastic Pauli noise.',
      keyPoints: [
        'Single-qubit coherent over-rotations discretize cleanly under projective syndrome measurement with flip probability sin²(θ/2) ≈ θ²/4.',
        'Across multiple gates or qubits prior to measurement, coherent amplitudes can interfere constructively—producing quadratically faster error buildup than stochastic noise.',
        'Pauli twirling and randomized compiling convert hard-to-model coherent gate errors into well-behaved stochastic Pauli channels.',
      ],
      references: [
        'J. J. Wallman & J. Emerson, "Noise tailoring for scalable quantum computation via randomized compiling," Phys. Rev. A 94, 052325 (2016), doi:10.1103/PhysRevA.94.052325.',
        'B. M. Terhal, "Quantum error correction for quantum memories," Rev. Mod. Phys. 87, 307–346 (2015), doi:10.1103/RevModPhys.87.307.',
      ],
      lastReviewed: '2026-12-03',
      simTab: 'noise',
      simLabel: 'Noise & Decoherence',
    },
    {
      titleKey: 'concepts.biasedBosonicCodesTitle',
      slug: 'biased-noise-and-bosonic-codes',
      titleDefault: 'Biased-Noise Codes (XZZX) & Bosonic Qubits (Cat & GKP Codes)',
      definition:
        'Biased-noise codes (such as the XZZX surface code) and bosonic error-correcting codes (such as Schrödinger cat and Gottesman–Kitaev–Preskill grid states) tailor quantum error correction directly to hardware noise structure to raise thresholds and slash physical-qubit overhead.',
      formula: '\\eta = \\frac{p_Z}{p_X} \\gg 1 \\;\\text{(noise bias)}, \\qquad S_{\\text{XZZX}} = X_1 Z_2 Z_3 X_4',
      bodyKey: 'concepts.biasedBosonicCodesBody',
      bodyDefault:
        'Standard surface codes assume isotropic depolarizing noise (p_X = p_Y = p_Z), throwing away huge efficiency gains when physical hardware exhibits strongly biased noise (η = p_Z / p_X ≫ 1, where dephasing dominates bit flips). By applying local Hadamard rotations to half the qubits of a surface code, the XZZX surface code (Bonilla Ataides et al., 2021) turns every stabilizer into identical X_1 Z_2 Z_3 X_4 checks; pure-Z errors then propagate strictly along decoupled 1D repetition lines, pushing the code-capacity threshold up toward 50% at infinite bias. Complementarily, bosonic codes encode a logical qubit redundantly inside the infinite-dimensional Hilbert space of a single harmonic oscillator (such as a 3D superconducting microwave cavity or trapped-ion motional mode): Schrödinger cat codes use coherent-state superpositions |±α⟩ whose bit-flip rate drops exponentially with photon number |α|² (creating extreme noise bias η ≫ 10²), while Gottesman–Kitaev–Preskill (GKP) codes use periodic phase-space grid states that directly correct small continuous quadrature displacement errors—serving as hardware-efficient inner codes beneath an outer stabilizer code.',
      keyPoints: [
        'The XZZX surface code exploits Z-biased noise (η = p_Z / p_X ≫ 1) to turn 2D decoding into 1D chains, dramatically boosting effective thresholds.',
        'Bosonic cat codes suppress bit flips exponentially in |α|² inside a single oscillator mode, providing natural biased qubits for outer repetition or XZZX codes.',
        'GKP grid states protect against small continuous phase-space shifts and photon loss within one bosonic mode—already demonstrated past break-even in superconducting cavities.',
      ],
      references: [
        'J. P. Bonilla Ataides, D. K. Tuckett, S. D. Bartlett, S. T. Flammia & B. J. Brown, "The XZZX surface code," Nat. Commun. 12, 2172 (2021), doi:10.1038/s41467-021-22274-1.',
        'D. Gottesman, A. Kitaev & J. Preskill, "Encoding a qubit in an oscillator," Phys. Rev. A 64, 012310 (2001), doi:10.1103/PhysRevA.64.012310.',
        'M. Mirrahimi, Z. Leghtas, V. V. Albert et al., "Dynamically protected cat-qubits: a new paradigm for universal quantum computation," New J. Phys. 16, 045014 (2014), doi:10.1088/1367-2630/16/4/045014.',
        'V. V. Sivak, A. Eickbusch, B. Royer et al., "Real-time quantum error correction beyond break-even," Nature 616, 50–55 (2023), doi:10.1038/s41586-023-05782-6.',
      ],
      lastReviewed: '2026-12-03',
      simTab: 'qec',
      simLabel: 'Error Correction',
    },
  ],
};
