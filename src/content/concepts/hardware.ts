import type { ConceptGroup } from './types.ts';

export const HARDWARE_GROUP: ConceptGroup = {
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
};
