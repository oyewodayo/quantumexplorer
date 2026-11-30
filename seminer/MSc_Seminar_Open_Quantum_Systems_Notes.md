# Comprehensive M.Sc. Theoretical Physics Seminar Notes
## *When Ideal Qubits Meet the Laboratory: Open-System Dynamics, Decoherence Metrics, and Subspace Leakage in Physical Qubits*

- **Presenter:** Oyewo Temidayo Solomon (**Matric No:** `254010`)
- **Institution:** Department of Physics, University of Ibadan — *M.Sc. Theoretical Physics*
- **Companion Slide Deck (16 Slides, 16:9 Widescreen):** [MSc_Seminar_Open_Quantum_Systems.pptx](file:///C:/Users/DELL/Desktop/CERN/QuantumExplorer/seminer/MSc_Seminar_Open_Quantum_Systems.pptx)
- **Source Course Material:** All 60 slides from [UNESCO Course Folder](file:///C:/Users/DELL/Desktop/Briefcast/UNESCO) — *UNESCO Quantum Online Course: "Qubits: Platforms and Quantum Ecosystems"* (M. Longobardi, NCCR SPIN / University of Basel, Nov 2026)
- **Recommended Delivery Window:** **25–30 minutes** presentation + **10–15 minutes** committee Q&A

---

## Ready-to-Submit Seminar Abstract

> Textbook quantum information treats a qubit as an isolated two-level system in $\mathbb{C}^2$ undergoing reversible unitary evolution on the surface of the Bloch sphere. Real physical qubits, however, are open quantum systems inevitably coupled to control electronics, host crystal lattices, nuclear spin baths, charge traps, and electromagnetic modes. This seminar develops a unified physical and mathematical framework for evaluating the reliability of real qubits. Transitioning from pure state vectors $|\psi\rangle$ to the reduced density matrix $\rho$, we analyze how Markovian and low-frequency noise degrade populations and coherences through energy relaxation ($T_1$), thermal excitation ($p_{\text{th}}$), pure dephasing ($T_\phi$), and transverse coherence decay ($T_2 \le 2T_1$). We then distinguish reversible inhomogeneous dephasing ($T_2^*$, characterized by Gaussian decay from slow shot-to-shot detuning) from refocused coherence ($T_{2,\text{echo}}$) via Hahn spin echo. Crucially, while continuous noise inside the computational subspace $\{|0\rangle,|1\rangle\}$ can be digitized into discrete Pauli errors ($X, Y, Z$) amenable to stabilizer quantum error correction, real multi-level devices also suffer from **computational subspace leakage** ($p_{\text{leak}} = |\gamma|^2$), which invalidates the two-level approximation and threatens fault tolerance. Grounding this framework in semiconductor spin qubits ($\text{Si}$ electrons vs. $\text{Ge}$ holes) and superconducting Josephson circuits, we examine experimental benchmarks—including $25\times\text{--}76\times$ echo coherence recovery and $1\text{--}5\text{ K}$ operation—and show how open-system diagnostics directly guide hardware noise mitigation via sweet spots ($\partial\omega_q/\partial\delta = 0$), isotopic purification, dynamical decoupling, and leakage reduction.

---

# Part I: Deep Physics & Mathematical Reference (Master's Level)

> [!NOTE]
> Use this section to master every derivation behind Slides 3–15. You do not need to put every line of algebra on the screen—having these derivations sharp in your head guarantees complete command during committee Q&A.

---

### 1. Closed-System Qubit Formalism (Slides 3–4)

#### Hilbert Space & Bloch Sphere
A pure single-qubit state is a normalized vector in a 2D complex Hilbert space $\mathcal{H}_2 \cong \mathbb{C}^2$:
$$|\psi\rangle = \alpha|0\rangle + \beta|1\rangle, \qquad |\alpha|^2 + |\beta|^2 = 1$$
Removing the unobservable global phase lets us parameterize $|\psi\rangle$ by two real angles $(\theta, \varphi)$ with $\theta \in [0,\pi]$, $\varphi \in [0,2\pi)$:
$$|\psi\rangle = \cos\!\frac{\theta}{2}|0\rangle + e^{i\varphi}\sin\!\frac{\theta}{2}|1\rangle$$
The **Bloch vector** $\vec{r} = (r_x, r_y, r_z) \in \mathbb{R}^3$ connects the abstract state to measurable expectation values of the Pauli operators:
$$\vec{r} = (\langle X\rangle, \langle Y\rangle, \langle Z\rangle) = (\sin\theta\cos\varphi,\; \sin\theta\sin\varphi,\; \cos\theta), \qquad |\vec{r}| = 1$$

#### Pauli Algebra & Unitary Control
The Pauli matrices are uniquely both **Hermitian** ($\sigma_j = \sigma_j^\dagger$, observables with eigenvalues $\pm 1$) and **unitary** ($\sigma_j^\dagger \sigma_j = I$, reversible gates):
$$X = \begin{pmatrix}0 & 1\\ 1 & 0\end{pmatrix}, \qquad Y = \begin{pmatrix}0 & -i\\ i & 0\end{pmatrix}, \qquad Z = \begin{pmatrix}1 & 0\\ 0 & -1\end{pmatrix}$$
They satisfy the $\mathfrak{su}(2)$ commutation relations $[X,Y] = 2iZ$, $[Y,Z] = 2iX$, $[Z,X] = 2iY$, meaning measurements along orthogonal axes are incompatible (Heisenberg uncertainty). Because $\{I, X, Y, Z\}$ forms a complete basis for all $2\times 2$ Hermitian matrices, any single-qubit Hamiltonian is:
$$H = aI + bX + cY + dZ$$
Under a time-independent control Hamiltonian $H = \frac{\hbar\Omega}{2} X$ (where $\Omega$ is the **Rabi frequency**), Schrödinger evolution produces a continuous Bloch-sphere rotation around the $x$-axis:
$$U(t) = e^{-iHt/\hbar} = e^{-i\frac{\Omega t}{2}X} = R_x(\Omega t) = \cos\!\left(\frac{\Omega t}{2}\right)I - i\sin\!\left(\frac{\Omega t}{2}\right)X$$

#### Basis-Dependent Readout & Multi-Qubit Space
- Most hardware natively measures along $Z$ (distinguishing $|0\rangle$ from $|1\rangle$). To measure in the $X$ basis, apply a Hadamard gate ($H|+\rangle = |0\rangle$, $H|-\rangle = |1\rangle$) before $Z$ readout.
- Combining $n$ qubits via the tensor product $\mathcal{H}_{2^n} = \mathcal{H}_2^{\otimes n}$ yields $2^n$ basis states. Interactions take Pauli-product forms such as $H = h_1 Z_1 + h_2 Z_2 + J Z_1 Z_2$, enabling entangling gates like CNOT ($H_1$ followed by $\text{CNOT}_{1,2}$ maps $|00\rangle \to |\Phi^+\rangle = \frac{|00\rangle+|11\rangle}{\sqrt{2}}$).

---

### 2. Open Quantum Systems & the Density Matrix (Slides 5–6)

When a qubit $S$ couples to an environment (bath) $E$ via $H_{\text{tot}} = H_S + H_E + H_{\text{int}}$, the joint state $|\Psi_{SE}(t)\rangle$ generally becomes entangled. Because we cannot measure the bath's degrees of freedom, the qubit's observable state is the **reduced density matrix**:
$$\rho_S = \mathrm{Tr}_E\big(|\Psi_{SE}\rangle\langle\Psi_{SE}|\big) = \sum_k p_k |\psi_k\rangle\langle\psi_k| = \begin{pmatrix} \rho_{00} & \rho_{01} \\ \rho_{10} & \rho_{11} \end{pmatrix}$$

#### Fundamental Properties of $\rho$
1. **Hermiticity:** $\rho = \rho^\dagger \implies \rho_{10} = \rho_{01}^*$.
2. **Unit Trace:** $\mathrm{Tr}(\rho) = \rho_{00} + \rho_{11} = 1$ (conservation of probability).
3. **Positive Semi-Definiteness:** $\langle\phi|\rho|\phi\rangle \ge 0 \implies |\rho_{01}|^2 \le \rho_{00}\rho_{11}$ (Cauchy–Schwarz bound on coherence!).
4. **Bloch-Sphere Representation & Purity:**
   $$\rho = \frac{1}{2}(I + \vec{r}\cdot\vec{\sigma}) = \frac{1}{2}\begin{pmatrix} 1 + r_z & r_x - i r_y \\ r_x + i r_y & 1 - r_z \end{pmatrix}, \qquad \mathrm{Tr}(\rho^2) = \frac{1 + |\vec{r}|^2}{2}$$
   - **Pure state:** $|\vec{r}| = 1 \iff \mathrm{Tr}(\rho^2) = 1$ (surface of the Bloch sphere).
   - **Mixed state:** $|\vec{r}| < 1 \iff \frac{1}{2} \le \mathrm{Tr}(\rho^2) < 1$ (interior of the Bloch sphere; maximally mixed at $\vec{r}=0$, $\rho = I/2$).

#### Dynamical Descriptions of Open Systems
- **Discrete-Time CPTP Channel (Kraus Operator-Sum Form):**
  $$\mathcal{E}(\rho) = \sum_k E_k \rho E_k^\dagger, \qquad \sum_k E_k^\dagger E_k = I$$
  Completely positive and trace-preserving (CPTP) maps describe arbitrary physical noise processes over a fixed time step $\Delta t$.
- **Continuous-Time Markovian Limit (GKSL / Lindblad Master Equation):**
  $$\frac{d\rho}{dt} = -\frac{i}{\hbar}[H, \rho] + \sum_k \gamma_k \left(L_k \rho L_k^\dagger - \frac{1}{2}\{L_k^\dagger L_k, \rho\}\right)$$
  Here $L_k$ are jump operators modeling dissipative environmental interactions at rates $\gamma_k \ge 0$, assuming weak coupling and a memoryless (Markovian) bath.

---

### 3. Amplitude Damping ($T_1$) & Thermal Excitation ($p_{\text{th}}$) (Slide 7)

#### Lindblad & Kraus Derivations of $T_1$
For zero-temperature energy relaxation $|1\rangle \to |0\rangle$ at rate $\Gamma_1 = 1/T_1$, the jump operator is the lowering operator $L_1 = \sigma_- = |0\rangle\langle 1| = \begin{pmatrix}0 & 1\\ 0 & 0\end{pmatrix}$:
$$\dot{\rho} = \Gamma_1 \left(\sigma_- \rho \sigma_+ - \frac{1}{2}\sigma_+\sigma_-\rho - \frac{1}{2}\rho\sigma_+\sigma_-\right)$$
Writing this out in matrix elements (in the rotating frame where $H=0$):
$$\dot{\rho}_{11} = -\Gamma_1 \rho_{11}, \qquad \dot{\rho}_{00} = +\Gamma_1 \rho_{11}, \qquad \dot{\rho}_{01} = -\frac{\Gamma_1}{2}\rho_{01}$$
Solving immediately gives:
$$\rho_{11}(t) = \rho_{11}(0)\,e^{-t/T_1}, \qquad \rho_{00}(t) = 1 - \rho_{11}(0)\,e^{-t/T_1}, \qquad \rho_{01}(t) = \rho_{01}(0)\,e^{-t/(2T_1)}$$
Equivalently, in **Kraus form** with damping probability $\gamma = 1 - e^{-t/T_1}$:
$$E_0 = \begin{pmatrix}1 & 0\\ 0 & \sqrt{1-\gamma}\end{pmatrix}, \qquad E_1 = \begin{pmatrix}0 & \sqrt{\gamma}\\ 0 & 0\end{pmatrix}$$
Physically, **Fermi's Golden Rule** links $1/T_1$ directly to the environmental noise spectral density at the qubit transition frequency $\omega_q$:
$$\Gamma_1 = \frac{1}{T_1} \propto |\langle 0 | H_{\text{int}} | 1 \rangle|^2\, S_{\text{noise}}(\omega_q)$$

#### Finite-Temperature Thermal Excitation ($p_{\text{th}}$)
At bath temperature $T > 0$, thermal quanta also drive upward transitions $|0\rangle \to |1\rangle$ via $L_\uparrow = \sigma_+ = |1\rangle\langle 0|$ at rate $\Gamma_\uparrow$. By detailed balance:
$$\frac{\Gamma_\uparrow}{\Gamma_\downarrow} = \frac{p_{\text{th}}}{1 - p_{\text{th}}} = e^{-\hbar\omega_q / k_B T}, \qquad \frac{1}{T_1} = \Gamma_\downarrow + \Gamma_\uparrow$$
For a typical microwave qubit ($\omega_q/2\pi = 5\text{ GHz}$), $\hbar\omega_q / k_B \approx 240\text{ mK}$:
- At $T = 15\text{ mK}$: $e^{-240/15} = e^{-16} \approx 1.1\times 10^{-7}$ (negligible thermal excitation).
- At $T = 1.5\text{ K}$: $e^{-240/1500} \approx 0.85$ (thermal equilibrium is nearly 50/50—requiring non-thermal initialization/readout such as **Pauli spin blockade**, which depends on the much larger singlet–triplet orbital/valley gap $E_{\text{ST}} \gg k_B T$).

---

### 4. Pure Dephasing ($T_\phi$) & the $T_2 \le 2T_1$ Theorem (Slide 8)

Now add **pure dephasing**—elastic fluctuations of $\omega_q(t)$ that randomize relative phase without exchanging energy—modeled by the Lindblad jump operator $L_\phi = Z$ at rate $\gamma_\phi/2 = \frac{1}{2T_\phi}$:
$$\mathcal{D}_\phi(\rho) = \frac{1}{2T_\phi}(Z\rho Z - \rho) = \begin{pmatrix} 0 & -\frac{1}{T_\phi}\rho_{01} \\ -\frac{1}{T_\phi}\rho_{10} & 0 \end{pmatrix}$$
Notice that the diagonal populations are completely untouched ($\dot{\rho}_{00} = \dot{\rho}_{11} = 0$), while off-diagonal coherences decay at rate $1/T_\phi$. Combining amplitude damping ($L_1$) and pure dephasing ($L_\phi$) yields the total off-diagonal decay equation:
$$\dot{\rho}_{01} = -\left(\frac{1}{2T_1} + \frac{1}{T_\phi}\right)\rho_{01} \equiv -\frac{1}{T_2}\rho_{01}$$
$$\Longrightarrow \qquad \rho_{01}(t) = \rho_{01}(0)\,e^{-t/T_2}, \qquad \boxed{\frac{1}{T_2} = \frac{1}{2T_1} + \frac{1}{T_\phi}}$$
Because $T_\phi > 0$ (non-negative dephasing rate $1/T_\phi \ge 0$), this proves the universal coherence bound:
$$\boxed{T_2 \le 2T_1}$$
**Intuitive explanation of the factor of 2:** Population is squared amplitude ($\rho_{11} = |c_1|^2 \propto e^{-t/T_1}$), so the wavefunction amplitude $|c_1|$ decays at half that rate ($e^{-t/(2T_1)}$). Since off-diagonal coherence $\rho_{01} = c_0 c_1^*$ is linear in $c_1$, energy relaxation alone damps coherence at rate $1/(2T_1)$.

---

### 5. Inhomogeneous Dephasing ($T_2^*$) vs. Hahn Spin Echo ($T_{2,\text{echo}}$) (Slide 9)

#### Why Free-Evolution Decay Is Often Gaussian ($T_2^*$)
In a Ramsey experiment ($\pi/2 \to \text{wait } t \to \pi/2$), we average over thousands of experimental shots. Suppose low-frequency noise (e.g., $1/f$ charge fluctuations or slowly diffusing nuclear-spin Overhauser fields) causes a static detuning offset $\delta\omega$ during any single shot, drawn from a Gaussian distribution across shots:
$$P(\delta\omega) = \frac{1}{\sqrt{2\pi}\,\sigma_\omega}\exp\!\left(-\frac{\delta\omega^2}{2\sigma_\omega^2}\right)$$
During free evolution of duration $t$, each shot accumulates random phase $\phi = \delta\omega\,t$, so the ensemble-averaged off-diagonal coherence is the Fourier transform of the Gaussian distribution:
$$\langle \rho_{01}(t) \rangle = \rho_{01}(0) \int_{-\infty}^{\infty} P(\delta\omega)\, e^{-i\delta\omega\,t}\, d(\delta\omega) = \rho_{01}(0)\,\exp\!\left(-\frac{1}{2}\sigma_\omega^2 t^2\right) = \rho_{01}(0)\,\exp\!\left[-\left(\frac{t}{T_2^*}\right)^2\right]$$
where $T_2^* = \sqrt{2}/\sigma_\omega$! (If the detuning distribution is Lorentzian, the decay is exponential $e^{-t/T_2^*}$; in real solid-state devices with $1/f$ noise, Gaussian or stretched-exponential decay $e^{-(t/T_2^*)^\beta}$ with $\beta \approx 1.5\text{--}2$ is typical.)

#### How Hahn Spin Echo Refocuses Quasi-Static Noise
Insert a refocusing $\pi$-pulse around the $x$-axis at the midpoint $t/2 = \tau$:
1. **First half ($0 \to \tau$):** State $\frac{|0\rangle+|1\rangle}{\sqrt{2}}$ acquires phase $\phi_1 = \delta\omega\,\tau \implies \frac{|0\rangle + e^{i\delta\omega\tau}|1\rangle}{\sqrt{2}}$.
2. **Midpoint $\pi_x$-pulse:** Swaps $|0\rangle \leftrightarrow |1\rangle \implies \frac{|1\rangle + e^{i\delta\omega\tau}|0\rangle}{\sqrt{2}} = e^{i\delta\omega\tau}\frac{|0\rangle + e^{-i\delta\omega\tau}|1\rangle}{\sqrt{2}}$ (phase sign inverted!).
3. **Second half ($\tau \to 2\tau$):** If $\delta\omega$ is static on timescale $2\tau$, the second half adds $+\delta\omega\tau$, yielding net phase $-\delta\omega\tau + \delta\omega\tau = 0$!

Thus slow drift cancels completely, leaving only faster irreversible noise characterized by $T_{2,\text{echo}}$, establishing the hierarchy:
$$\boxed{T_2^* \le T_{2,\text{echo}} \le 2T_1}$$
**Key experimental insight:** Measuring *both* $T_2^*$ and $T_{2,\text{echo}}$ acts as a noise spectrometer. A large ratio $T_{2,\text{echo}}/T_2^*$ (e.g., $25\times$ in Ge nanowires, $76\times$ in planar Ge) proves low-frequency environmental fluctuations dominate—and that dynamical decoupling or sweet-spot tuning will yield dramatic gains.

---

### 6. Pauli Error Channels vs. Computational Subspace Leakage (Slides 10–11)

#### Pauli Error Basis & Error Digitization
A general stochastic single-qubit Pauli channel is:
$$\mathcal{E}(\rho) = (1 - p)\rho + p_x X\rho X + p_y Y\rho Y + p_z Z\rho Z, \qquad p = p_x + p_y + p_z$$
Because $\{I, X, Y, Z\}$ spans all $2\times 2$ linear operators, any small continuous coherent or incoherent error inside $\mathcal{H}_Q = \mathrm{span}\{|0\rangle, |1\rangle\}$ can be expanded as $E = c_I I + c_x X + c_y Y + c_z Z$. When a quantum error-correcting code measures stabilizer syndromes, the measurement projects the continuous superposition of errors into a **discrete** outcome ($I, X, Y,$ or $Z$), which can then be inverted!

#### Why Subspace Leakage Breaks the Model
Every physical qubit is a truncated subspace of a multi-level physical Hilbert space $\{|0\rangle, |1\rangle, |2\rangle, |3\rangle, \dots\}$. When population leaks out of $\mathcal{H}_Q$:
$$|\psi\rangle = \alpha|0\rangle + \beta|1\rangle + \gamma|2\rangle, \qquad p_{\text{leak}} = |\gamma|^2 = 1 - \mathrm{Tr}(P_Q \rho P_Q)$$
where $P_Q = |0\rangle\langle 0| + |1\rangle\langle 1|$ is the projector onto the computational subspace.
- **Physical mechanisms of leakage:**
  1. *Spin qubits (orbital/valley):* $|\uparrow, \text{ground orbital}\rangle \to |\uparrow, \text{excited orbital/valley}\rangle$ when orbital or silicon valley splitting $E_v$ is small compared to Zeeman energy or drive bandwidth.
  2. *Double-dot spin qubits (charge):* Unintended charge tunneling $(1,1) \to (0,2)$ during exchange gating or readout.
  3. *Superconducting transmons:* Weak anharmonicity $\alpha = \omega_{12} - \omega_{01} \approx -200\text{ to }-300\text{ MHz}$ means fast pulses ($t_{\text{Gate}} \sim 10\text{ ns}$, spectral width $\Delta f \sim 100\text{ MHz}$) can drive $|1\rangle \to |2\rangle$.
- **Why QEC cannot tolerate leakage:** Standard Pauli stabilizers assume every data qubit is in $\{|0\rangle, |1\rangle\}$. A qubit trapped in $|2\rangle$ does not respond properly to two-qubit entangling gates, generating random syndrome patterns across multiple rounds (*correlated leakage errors*) until reset by a **Leakage Reduction Unit (LRU)** or prevented upfront via **DRAG** pulse shaping.

---

### 7. Hardware Mapping, Benchmarks & Sweet-Spot Proof (Slides 12–15)

#### Minimal Semiconductor Spin-Qubit Hamiltonian
$$H = \underbrace{\frac{(\mathbf{p} + q\mathbf{A})^2}{2m^*} + V_{\text{conf}}(\mathbf{r})}_{\text{Orbital dot confinement}} + \underbrace{H_Z}_{\text{Zeeman}} + \underbrace{H_{\text{SO}}}_{\text{Spin–orbit}} + \underbrace{H_{\text{valley}}}_{\text{Si valleys}} + \underbrace{H_{\text{hf}}}_{\text{Hyperfine}} + \underbrace{H_{\text{disorder}}}_{\text{Interface/charge}}$$

| Hamiltonian Term | Physical Origin | Primary Decoherence / Error Impact |
| :--- | :--- | :--- |
| $V_{\text{conf}}(\mathbf{r}),\ H_{\text{disorder}}$ | Gate electrodes + oxide/interface charge traps | $1/f$ charge noise $\to T_2^*,\ T_2$; orbital leakage |
| $H_Z = \mu_B \mathbf{B}\cdot \hat{g}\cdot \mathbf{S}$ | External $B$-field & anisotropic $g$-tensor | Frequency fluctuations $\delta\omega_q \to T_2^*$ |
| $H_{\text{SO}}$ | Relativistic spin–orbit coupling (strong for Ge holes, weak for Si electrons) | Enables fast EDSR, but couples charge noise & phonons $\to T_1,\ T_2$ |
| $H_{\text{valley}}$ | 6-fold Si conduction-band valleys split by interface | Small valley splitting $\to$ spin–valley $T_1$ hot spots & leakage $p_{\text{leak}}$ |
| $H_{\text{hf}}$ | Hyperfine coupling to nuclear spins ($4.7\%$ $^{29}\text{Si}$) | Slow Overhauser field fluctuations $\to$ rapid $T_2^*$ decay |

#### Mathematical Proof of Sweet-Spot Protection
Suppose the qubit frequency $\omega_q(\delta)$ depends on a noisy control parameter $\delta$ (gate detuning, electric field, or magnetic-field angle) that fluctuates as $\delta(t) = \delta_0 + \Delta\delta(t)$. Expanding in a Taylor series around the operating point $\delta_0$:
$$\omega_q(\delta_0 + \Delta\delta) = \omega_q(\delta_0) + \underbrace{\left.\frac{\partial\omega_q}{\partial\delta}\right|_{\delta_0} \Delta\delta}_{\text{1st-order noise}} + \underbrace{\frac{1}{2}\left.\frac{\partial^2\omega_q}{\partial\delta^2}\right|_{\delta_0} (\Delta\delta)^2}_{\text{2nd-order noise}} + \cdots$$
At a **sweet spot**, we engineer $\left.\frac{\partial\omega_q}{\partial\delta}\right|_{\delta_0} = 0$. The dominant linear noise term vanishes identically! Since $\Delta\delta$ is small, the residual frequency fluctuation shrinks from $\mathcal{O}(\Delta\delta)$ to $\mathcal{O}((\Delta\delta)^2)$, extending pure dephasing $T_\phi$ and $T_2^*$ by orders of magnitude while preserving fast transverse driving (especially in planar Ge heavy-hole qubits with anisotropic $g$-tensors).

---

# Part II: Complete Slide-by-Slide Delivery Script & Pacing Guide

Target total time: **26–28 minutes** (comfortable pace for a 30-minute seminar slot).

| Slide | Time | Spoken Delivery Focus & Exact Transition |
| :---: | :---: | :--- |
| **1** | 0:00–0:45 | **Opening Hook:** Welcome the committee. State the core contrast immediately: *"Textbooks teach qubits as closed two-level systems on the Bloch sphere; real laboratories deal with noisy, multi-level open quantum systems. Today I will connect that mathematical ideal to the physical metrics—$T_1$, $T_2$, $T_2^*$, and leakage—that govern real quantum hardware."* |
| **2** | 0:45–2:15 | **Motivation & Roadmap:** Highlight the paradox of quantum control (you cannot control a completely isolated qubit). Briefly note the global context (\$65.9B estimated investment by 2026) and walk through the 4 parts. *Transition:* *"Let's first establish our ideal baseline in two quick slides."* |
| **3** | 2:15–3:45 | **Ideal Qubit & Bloch Sphere:** Emphasize $|\vec{r}|=1$ for pure states, the operational meaning of $\vec{r}=(\langle X\rangle,\langle Y\rangle,\langle Z\rangle)$, and the practical fact that hardware reads out $Z$, so probing coherence requires basis rotation (e.g., Hadamard). |
| **4** | 3:45–5:15 | **Pauli Control & Multi-Qubits:** Stress the dual Hermitian/unitary role of Pauli matrices, Rabi rotation $R_x(\Omega t)$, and $H = J Z_1 Z_2$ for entanglement. End with the course's core thesis: *"A qubit is not just a two-level system—it must be controllable."* *Transition:* *"Now, what happens the moment we place this ideal qubit inside a real cryostat?"* |
| **5** | 5:15–7:15 | **Open Systems & Density Matrix:** Introduce $\rho$ by pointing to the color-coded equation: blue diagonal = populations, red off-diagonal = coherences. Mention tracing out the bath $\rho_S = \mathrm{Tr}_E(\rho_{SE})$, purity $\mathrm{Tr}(\rho^2)<1$, and Kraus/Lindblad open-system evolution. |
| **6** | 7:15–9:15 | **Bloch Geometry & Taxonomy:** Walk the audience across Figure 1: left sphere stays on the surface ($|\vec{r}|=1$), right sphere spirals inward ($T_1$ pulls upward toward $|0\rangle$, $T_2$ shrinks the equator). Preview all 5 rows of the noise table. *Transition:* *"Let's unpack each of these mechanisms quantitatively, starting with energy exchange."* |
| **7** | 9:15–11:15 | **Amplitude Damping ($T_1$) & Thermal Excitation ($p_{\text{th}}$):** Explain $\rho_{11}(t)=\rho_{11}(0)e^{-t/T_1}$, Fermi's Golden Rule probing $S(\omega_q)$, and the $240\text{ mK}$ scale for $5\text{ GHz}$ qubits explaining mK dilution refrigerators vs. why spin qubits can reach $1\text{--}5\text{ K}$. |
| **8** | 11:15–13:30 | **Pure Dephasing ($T_\phi$) & $T_2 \le 2T_1$:** Use Figure 2 to contrast blue ($e^{-t/T_1}$), green dashed ($e^{-t/2T_1}$ bound), and red (with pure dephasing). Explicitly explain the factor of 2 in $\frac{1}{T_2}=\frac{1}{2T_1}+\frac{1}{T_\phi}$ (population = amplitude squared!). *Transition:* *"So far we assumed fast, memoryless noise. What happens when noise drifts slowly from shot to shot?"* |
| **9** | 13:30–15:45 | **Inhomogeneous Dephasing ($T_2^*$) vs. Spin Echo ($T_{2,\text{echo}}$):** Walk through Figure 3: slow Gaussian frequency jitter yields rapid Gaussian decay $e^{-(t/T_2^*)^2}$; inserting a midpoint $\pi$-pulse reverses the sign of static phase error and recovers the green echo curve. Emphasize: *"$T_2^*$ measures both the qubit and the stability of its experimental environment."* |
| **10** | 15:45–17:30 | **Pauli Error Channels:** Show how $\{I,X,Y,Z\}$ digitizes continuous noise into bit-flip ($X$) and phase-flip ($Z$) errors for QEC. Pause dramatically on the bottom box: *"All of this assumes the state stays inside $\{|0\rangle,|1\rangle\}$. What if it leaves?"* |
| **11** | 17:30–19:45 | **Subspace Leakage ($p_{\text{leak}}$):** Point to Figure 4 contrasting blue in-subspace arrows with the red vertical arrow into $|2\rangle, |3\rangle$. Give concrete examples from both spin qubits (excited orbital/valley, $(1,1)\to(0,2)$) and transmons (weak anharmonicity). Explain why leakage propagates correlated errors in QEC. |
| **12** | 19:45–21:15 | **Master Benchmark Scorecard:** Summarize the 4-metric table ($T_1, T_2^*, T_{2,\text{echo}}, p_{\text{leak}}$) and stress the operational gate budget $N_{\text{ops}} \sim T_2/t_{\text{Gate}}$—coherence time alone is meaningless without gate speed and fidelity. *Transition:* *"Let's see how this entire framework plays out in real solid-state hardware."* |
| **13** | 21:15–23:00 | **Case Study I — Spin-Qubit Hamiltonian:** Map each term of the real spin Hamiltonian onto a noise metric ($H_{\text{hf}} \to T_2^*$, $H_{\text{valley}} \to p_{\text{leak}}$, $H_{\text{SO}} \to$ control vs. charge noise) and compare $^{28}\text{Si}$ electrons vs. $\text{Ge}$ holes. |
| **14** | 23:00–24:45 | **Case Study II — Real Experimental Benchmarks:** Highlight the log-scale chart (Figure 5): superconducting qubits ($10\text{--}100\,\mu\text{s}$ at $15\text{ mK}$) vs. NCCR SPIN Si/Ge devices at $1\text{--}5\text{ K}$, calling special attention to the **$25\times$** and **$76\times$** echo gains in Ge confirming Slide 9! |
| **15** | 24:45–26:30 | **Noise Mitigation Strategies:** Use Figure 6 to show geometrically why $\partial\omega_q/\partial\delta = 0$ kills first-order frequency noise. Briefly cover isotopic $^{28}\text{Si}$ purification, valley engineering, CPMG echo, and DRAG/LRUs for leakage. |
| **16** | 26:30–28:00 | **Conclusions & Outlook:** Deliver the 3 crisp takeaways, note the scaling frontiers (crosstalk, valley uniformity, cryo-CMOS), acknowledge references, and invite questions cleanly. |

---

# Part III: 10 Anticipated MSc Committee Q&A Questions & Model Answers

1. **Q: Why is there a factor of 2 in $\frac{1}{T_2} = \frac{1}{2T_1} + \frac{1}{T_\phi}$, making $T_2 \le 2T_1$?**
   - *Model Answer:* Energy relaxation $T_1$ governs the decay of excited-state *probability* $\rho_{11} = |c_1|^2 \propto e^{-t/T_1}$, which means the state *amplitude* decays as $|c_1| \propto e^{-t/(2T_1)}$. Off-diagonal coherence $\rho_{01} = c_0 c_1^*$ scales linearly with $c_1$, so even with zero pure dephasing ($T_\phi \to \infty$), coherence decays at rate $1/(2T_1)$, setting the strict physical ceiling $T_2 \le 2T_1$. (This also preserves positivity of $\rho$, i.e., $|\rho_{01}|^2 \le \rho_{00}\rho_{11}$.)

2. **Q: Under what physical conditions is the Lindblad master equation valid, and when does it break down?**
   - *Model Answer:* The Lindblad (GKSL) equation relies on the **Born–Markov and secular approximations**: weak system–bath coupling and bath correlation times $\tau_c$ much shorter than the qubit relaxation timescale. It breaks down for **non-Markovian, low-frequency $1/f$ charge noise** or quasi-static nuclear-spin baths—which is precisely why Ramsey free-induction decay exhibits **Gaussian** ($e^{-(t/T_2^*)^2}$) rather than Markovian exponential decay, and why echo pulses can reverse part of the dephasing!

3. **Q: Why does a Gaussian distribution of static detunings produce $e^{-(t/T_2^*)^2}$ instead of $e^{-t/T_2^*}$?**
   - *Model Answer:* Averaging the phase factor $e^{-i\delta\omega\,t}$ over a Gaussian distribution $P(\delta\omega) \propto e^{-\delta\omega^2/(2\sigma_\omega^2)}$ is simply the Fourier transform of a Gaussian, which is another Gaussian: $e^{-\frac{1}{2}\sigma_\omega^2 t^2} = e^{-(t/T_2^*)^2}$ with $T_2^* = \sqrt{2}/\sigma_\omega$. Only a Lorentzian detuning distribution (or Markovian white frequency noise) produces a purely exponential $e^{-t/T_2^*}$ decay.

4. **Q: Can a Hahn spin echo cancel *all* pure dephasing ($T_\phi$)?**
   - *Model Answer:* No. A Hahn echo acts as a high-pass spectral filter that suppresses noise fluctuating *slower* than the inverse pulse spacing ($f \ll 1/2\tau$), such as quasi-static Overhauser fields or slow $1/f$ drift. High-frequency dephasing noise that changes unpredictably between the first half and second half of the echo sequence cannot be refocused, which is why $T_{2,\text{echo}}$ remains finite (though often $10\times\text{--}100\times$ longer than $T_2^*$). Multi-pulse CPMG sequences shift this filter to even higher frequencies.

5. **Q: Why is leakage ($p_{\text{leak}}$) considered far more harmful to quantum error correction than bit-flip ($X$) or phase-flip ($Z$) errors of equal probability?**
   - *Model Answer:* Standard stabilizer codes (such as the surface code) project errors within $\{|0\rangle, |1\rangle\}$ onto discrete Pauli errors and correct them in a single cycle. A qubit that leaks into $|2\rangle$ lies outside the code space: it is invisible to standard Pauli corrections, persists across subsequent rounds, and corrupts neighboring data/ancilla qubits during CNOT/CZ gates—creating correlated error chains unless actively reset by a Leakage Reduction Unit (LRU).

6. **Q: How does DRAG pulse shaping suppress leakage in superconducting transmons without slowing gates down excessively?**
   - *Model Answer:* A fast Gaussian microwave pulse of duration $t_{\text{Gate}}$ has Fourier bandwidth $\sim 1/t_{\text{Gate}}$ that can overlap the $|1\rangle \to |2\rangle$ transition separated by anharmonicity $\alpha$. DRAG (Derivative Removal by Adiabatic Gate) adds an out-of-phase quadrature pulse proportional to the time derivative of the envelope ($\dot{\Omega}(t)/\alpha$), creating destructive interference specifically at the $|1\rangle \to |2\rangle$ frequency and suppressing $p_{\text{leak}}$ by orders of magnitude.

7. **Q: If $5\text{ GHz}$ corresponds to $240\text{ mK}$, how can Si FinFET and planar Ge spin qubits operate with 99% fidelity at $1\text{--}5\text{ K}$?**
   - *Model Answer:* Two reasons: first, spin relaxation $T_1$ in silicon/germanium remains long enough at $1\text{--}5\text{ K}$ compared to ultra-fast nanosecond gates ($18\text{--}24\text{ ns}$); second, instead of energy-selective (Elzerman) readout—which requires Zeeman splitting $E_Z \gg k_B T$—they use **Pauli spin blockade** initialization and readout, whose energy scale is the much larger orbital/valley singlet–triplet splitting $E_{\text{ST}} \gg k_B T$.

8. **Q: What is the physical mechanism behind the spin–valley hot spot in silicon spin qubits?**
   - *Model Answer:* When the magnetic field is tuned such that the Zeeman splitting $E_Z = g\mu_B B$ approaches the valley splitting $E_v$, spin–orbit and interface disorder strongly hybridize $|\uparrow, v_-\rangle$ with $|\downarrow, v_+\rangle$. Because phonons couple strongly to valley/orbital states, this hybridization opens a rapid relaxation pathway, causing $T_1$ to plummet by orders of magnitude—a "spin–valley hot spot"—and raising leakage into the excited valley state.

9. **Q: At a sweet spot ($\partial\omega_q/\partial\delta = 0$), doesn't zero sensitivity to gate voltage also kill our ability to drive the qubit electrically?**
   - *Model Answer:* Great subtlety! Longitudinal dephasing depends on how noise shifts the *energy splitting* ($\partial\omega_q/\partial\delta \propto \partial H_z / \partial\delta$), whereas resonant Rabi driving depends on the *transverse* matrix element ($\partial H_x / \partial\delta$). In anisotropic heavy-hole Ge dots (and symmetrically detuned quantum dots), you can align the magnetic field or detuning so the longitudinal derivative vanishes while the transverse driving coupling remains large—achieving both fast gates and first-order charge-noise immunity!

10. **Q: How do you experimentally distinguish an unital Pauli error channel from amplitude damping ($T_1$) on a real device?**
    - *Model Answer:* Pauli channels are **unital** ($\mathcal{E}(I/2) = I/2$): they shrink the Bloch sphere symmetrically toward the origin $\vec{r}=0$, leaving the maximally mixed state invariant. Amplitude damping is **non-unital** ($\mathcal{E}(I/2) \ne I/2$): it shifts the center of the Bloch sphere toward the ground state $|0\rangle$ (north pole), so $|0\rangle$ is invariant while $|1\rangle$ decays asymmetrically to $|0\rangle$.

---

# Part IV: 48-Hour Rehearsal & Polish Checklist

- **Today (Day 1):**
  - [ ] Open [MSc_Seminar_Open_Quantum_Systems.pptx](file:///C:/Users/DELL/Desktop/Briefcast/UNESCO/MSc_Seminar_Open_Quantum_Systems.pptx) in PowerPoint, add your university logo/department name on Slide 1 if desired, and click through Slides 1–16 in full-screen Presenter View to verify fonts and embedded speaker notes.
  - [ ] Read **Part I** above once with pen and paper, especially re-deriving $\frac{1}{T_2} = \frac{1}{2T_1} + \frac{1}{T_\phi}$, the Gaussian $T_2^*$ average, and the sweet-spot Taylor expansion until you can write them on a whiteboard from memory.
- **Tomorrow (Day 2):**
  - [ ] Run **two full timed rehearsals** using the pacing table in Part II (aim for **26–28 min**, never rushing Slide 8, 9, or 11).
  - [ ] Practice answering all **10 Q&A questions** in Part III out loud in 30–45 seconds each.
  - [ ] Export a backup PDF copy of the `.pptx` on a USB stick / cloud in case the seminar room PC has font differences.

---

### References
1. M. A. Nielsen & I. L. Chuang, *Quantum Computation and Quantum Information*, 10th Anniversary Ed. (Cambridge University Press, 2010).
2. G. Burkard, T. D. Ladd, A. Pan, J. M. Nichol, & J. R. Petta, *Semiconductor spin qubits*, Rev. Mod. Phys. **95**, 025003 (2023).
3. P. Krantz, M. Kjaergaard, F. Yan, T. P. Orlando, S. Gustavsson, & W. D. Oliver, *A Quantum Engineer's Guide to Superconducting Qubits*, Appl. Phys. Rev. **6**, 021318 (2019).
4. A. F. Kockum & F. Nori, *Quantum Bits with Josephson Junctions* (Springer, 2019).
5. L. C. Camenzind et al., *A hole spin qubit in a fin field-effect transistor above 4 kelvin*, Nat. Electron. **5**, 178–183 (2022).
6. G. Scappucci et al., *The germanium quantum information route*, Nat. Rev. Mater. **6**, 926–943 (2021).
7. M. Longobardi, *Qubits: Platforms and Quantum Ecosystems*, UNESCO Quantum Online Course / NCCR SPIN, University of Basel (2026).
