import type { SyndromeCircuitStep } from '../core/qec.ts';

export interface QecSyndromeCircuitProps {
  steps: SyndromeCircuitStep[];
  currentStep: number;
  errorQubit: 0 | 1 | 2 | null;
  onSelectStep: (step: number) => void;
}

const WIRE_Y = [68, 116, 164, 218, 266] as const; // q1, q2, q3, a1, a2

const STEP_X: Record<number, number> = {
  0: 76,
  1: 152,
  2: 214,
  3: 336,
  4: 452,
  5: 504,
  6: 556,
  7: 608,
  8: 678,
  9: 822,
};

function CnotGate({
  x,
  controlIdx,
  targetIdx,
  color,
  stepNum,
  currentStep,
  label,
  onSelect,
}: {
  x: number;
  controlIdx: number;
  targetIdx: number;
  color: string;
  stepNum: number;
  currentStep: number;
  label: string;
  onSelect: () => void;
}) {
  const cy = WIRE_Y[controlIdx];
  const ty = WIRE_Y[targetIdx];
  const active = currentStep === stepNum;
  const reached = currentStep >= stepNum;
  const opacity = reached ? 1 : 0.42;

  return (
    <g
      onClick={onSelect}
      style={{ cursor: 'pointer', transition: 'opacity 0.2s ease' }}
      opacity={opacity}
      role="button"
      tabIndex={0}
      aria-label={`Jump to step ${stepNum}: ${label}`}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect();
        }
      }}
    >
      {/* Wider invisible hit target */}
      <rect x={x - 18} y={Math.min(cy, ty) - 14} width={36} height={Math.abs(ty - cy) + 28} fill="transparent" />
      {active && (
        <rect
          x={x - 18}
          y={40}
          width={36}
          height={246}
          rx={8}
          fill={color}
          fillOpacity={0.12}
          stroke={color}
          strokeWidth={1.5}
          strokeDasharray="4 3"
        />
      )}
      <line x1={x} y1={cy} x2={x} y2={ty} stroke={color} strokeWidth={active ? 2.8 : 2.1} />
      <circle cx={x} cy={cy} r={active ? 6.5 : 5.5} fill={color} />
      <circle cx={x} cy={ty} r={12.5} fill="var(--surface)" stroke={color} strokeWidth={active ? 2.6 : 2} />
      <line x1={x - 8} y1={ty} x2={x + 8} y2={ty} stroke={color} strokeWidth={2} />
      <line x1={x} y1={ty - 8} x2={x} y2={ty + 8} stroke={color} strokeWidth={2} />
      <title>{`Step ${stepNum}: ${label} (click to inspect)`}</title>
    </g>
  );
}

function MeterBox({
  x,
  y,
  bit,
  showBit,
  active,
}: {
  x: number;
  y: number;
  bit: 0 | 1;
  showBit: boolean;
  active: boolean;
}) {
  return (
    <g>
      <rect
        x={x - 18}
        y={y - 15}
        width={36}
        height={30}
        rx={6}
        fill="var(--surface)"
        stroke={active ? '#0E7C66' : 'var(--text)'}
        strokeWidth={active ? 2.3 : 1.7}
      />
      <path
        d={`M ${x - 10} ${y + 6} A 10 10 0 0 1 ${x + 10} ${y + 6}`}
        fill="none"
        stroke={active ? '#0E7C66' : 'var(--text)'}
        strokeWidth={1.6}
      />
      <line
        x1={x}
        y1={y + 6}
        x2={x + 7}
        y2={y - 7}
        stroke={active ? '#0E7C66' : 'var(--text)'}
        strokeWidth={1.7}
        strokeLinecap="round"
      />
      {showBit && (
        <g>
          <rect
            x={x + 22}
            y={y - 10}
            width={22}
            height={20}
            rx={5}
            fill={bit === 1 ? 'rgba(200, 30, 58, 0.14)' : 'rgba(14, 124, 102, 0.14)'}
            stroke={bit === 1 ? '#C81E3A' : '#0E7C66'}
            strokeWidth={1.2}
          />
          <text
            x={x + 33}
            y={y + 4}
            textAnchor="middle"
            fontSize="11"
            fontWeight="700"
            fontFamily="JetBrains Mono, monospace"
            fill={bit === 1 ? '#C81E3A' : '#0E7C66'}
          >
            {bit}
          </text>
        </g>
      )}
    </g>
  );
}

/**
 * Interactive 5-qubit Encoding, Stabilizer Checks, and Syndrome Extraction Circuit diagram
 * (3 data qubits q₁, q₂, q₃ + 2 syndrome ancillas a₁, a₂ across 4 color-coded stages).
 */
export default function QecSyndromeCircuit({
  steps,
  currentStep,
  errorQubit,
  onSelectStep,
}: QecSyndromeCircuitProps) {
  const finalStep = steps[steps.length - 1];
  const measuredBits = finalStep?.measuredBits ?? [0, 0];
  const recoveryLabel = finalStep?.recoveryApplied ?? 'I';
  const errShort = errorQubit === null ? 'I' : errorQubit === 0 ? 'X₁' : errorQubit === 1 ? 'X₂' : 'X₃';

  const curX = STEP_X[currentStep] ?? STEP_X[0];

  return (
    <div className="qec-circuit-wrap">
      <svg
        viewBox="0 0 920 314"
        className="qec-circuit-svg"
        role="img"
        aria-label="Interactive 5-qubit bit-flip error correction circuit with 3 data qubits and 2 syndrome ancilla qubits"
      >
        {/* ── 4 COLOR-CODED STAGE BACKGROUNDS ── */}
        {/* 1. Entangling Encoding */}
        <g onClick={() => onSelectStep(2)} style={{ cursor: 'pointer' }}>
          <rect
            x={108}
            y={34}
            width={150}
            height={258}
            rx={12}
            fill="rgba(37, 99, 235, 0.06)"
            stroke={currentStep === 1 || currentStep === 2 ? '#2563EB' : 'rgba(37, 99, 235, 0.35)'}
            strokeWidth={currentStep === 1 || currentStep === 2 ? 2 : 1.2}
          />
          <text
            x={183}
            y={24}
            textAnchor="middle"
            fontSize="11"
            fontWeight="700"
            fill="#2563EB"
          >
            1. Entangling Encoding
          </text>
        </g>

        {/* 2. Noise Channel */}
        <g onClick={() => onSelectStep(3)} style={{ cursor: 'pointer' }}>
          <rect
            x={276}
            y={34}
            width={120}
            height={258}
            rx={12}
            fill="rgba(200, 30, 58, 0.055)"
            stroke={currentStep === 3 ? '#C81E3A' : 'rgba(200, 30, 58, 0.35)'}
            strokeWidth={currentStep === 3 ? 2 : 1.2}
          />
          <text
            x={336}
            y={24}
            textAnchor="middle"
            fontSize="11"
            fontWeight="700"
            fill="#C81E3A"
          >
            2. Noise Channel
          </text>
        </g>

        {/* 3. Syndrome Extraction (S₁, S₂) */}
        <g onClick={() => onSelectStep(8)} style={{ cursor: 'pointer' }}>
          <rect
            x={414}
            y={34}
            width={324}
            height={258}
            rx={12}
            fill="rgba(14, 124, 102, 0.06)"
            stroke={currentStep >= 4 && currentStep <= 8 ? '#0E7C66' : 'rgba(14, 124, 102, 0.35)'}
            strokeWidth={currentStep >= 4 && currentStep <= 8 ? 2 : 1.2}
          />
          <text
            x={576}
            y={24}
            textAnchor="middle"
            fontSize="11"
            fontWeight="700"
            fill="#0E7C66"
          >
            3. Syndrome Extraction (S₁, S₂)
          </text>
        </g>

        {/* 4. Recovery */}
        <g onClick={() => onSelectStep(9)} style={{ cursor: 'pointer' }}>
          <rect
            x={756}
            y={34}
            width={136}
            height={258}
            rx={12}
            fill="rgba(217, 119, 6, 0.07)"
            stroke={currentStep === 9 ? '#D97706' : 'rgba(217, 119, 6, 0.4)'}
            strokeWidth={currentStep === 9 ? 2 : 1.2}
          />
          <text
            x={824}
            y={24}
            textAnchor="middle"
            fontSize="11"
            fontWeight="700"
            fill="#D97706"
          >
            4. Recovery
          </text>
        </g>

        {/* ── 5 HORIZONTAL QUANTUM WIRES ── */}
        {/* Data wires q1, q2, q3 */}
        {[0, 1, 2].map((q) => (
          <line
            key={`wire-d-${q}`}
            x1={92}
            y1={WIRE_Y[q]}
            x2={900}
            y2={WIRE_Y[q]}
            stroke="var(--text)"
            strokeWidth={1.7}
            strokeOpacity={0.78}
          />
        ))}
        {/* Ancilla wires a1, a2 (end at measurement boxes) */}
        {[3, 4].map((a) => (
          <line
            key={`wire-a-${a}`}
            x1={92}
            y1={WIRE_Y[a]}
            x2={660}
            y2={WIRE_Y[a]}
            stroke="#0E7C66"
            strokeWidth={1.7}
            strokeOpacity={0.85}
          />
        ))}

        {/* ── WIRE INPUT KET LABELS (CLICKABLE TO STEP 0) ── */}
        <g onClick={() => onSelectStep(0)} style={{ cursor: 'pointer' }}>
          {currentStep === 0 && (
            <rect
              x={10}
              y={42}
              width={80}
              height={244}
              rx={8}
              fill="rgba(37, 99, 235, 0.09)"
              stroke="#2563EB"
              strokeWidth={1.4}
              strokeDasharray="4 3"
            />
          )}
          <text x={84} y={WIRE_Y[0] + 4} textAnchor="end" fontSize="12" fontWeight="700" fontFamily="JetBrains Mono, monospace" fill="var(--text)">
            q₁ : |ψ⟩
          </text>
          <text x={84} y={WIRE_Y[1] + 4} textAnchor="end" fontSize="12" fontWeight="600" fontFamily="JetBrains Mono, monospace" fill="var(--text2)">
            q₂ : |0⟩
          </text>
          <text x={84} y={WIRE_Y[2] + 4} textAnchor="end" fontSize="12" fontWeight="600" fontFamily="JetBrains Mono, monospace" fill="var(--text2)">
            q₃ : |0⟩
          </text>
          <text x={84} y={WIRE_Y[3] + 4} textAnchor="end" fontSize="12" fontWeight="700" fontFamily="JetBrains Mono, monospace" fill="#0E7C66">
            a₁ : |0⟩
          </text>
          <text x={84} y={WIRE_Y[4] + 4} textAnchor="end" fontSize="12" fontWeight="700" fontFamily="JetBrains Mono, monospace" fill="#0E7C66">
            a₂ : |0⟩
          </text>
        </g>

        {/* ── STAGE 1: ENTANGLING ENCODING CNOTS ── */}
        <CnotGate
          x={STEP_X[1]}
          controlIdx={0}
          targetIdx={1}
          color="#2563EB"
          stepNum={1}
          currentStep={currentStep}
          label="CNOT q₁ → q₂"
          onSelect={() => onSelectStep(1)}
        />
        <CnotGate
          x={STEP_X[2]}
          controlIdx={0}
          targetIdx={2}
          color="#2563EB"
          stepNum={2}
          currentStep={currentStep}
          label="CNOT q₁ → q₃"
          onSelect={() => onSelectStep(2)}
        />

        {/* ── STAGE 2: BIT-FLIP NOISE CHANNEL BOX ── */}
        <g
          onClick={() => onSelectStep(3)}
          style={{ cursor: 'pointer', transition: 'opacity 0.2s ease' }}
          opacity={currentStep >= 3 ? 1 : 0.48}
        >
          <rect
            x={292}
            y={48}
            width={88}
            height={136}
            rx={10}
            fill="var(--surface)"
            stroke="#C81E3A"
            strokeWidth={currentStep === 3 ? 2.6 : 1.8}
          />
          <text x={336} y={96} textAnchor="middle" fontSize="11" fontWeight="700" fill="#C81E3A">
            Bit-Flip
          </text>
          <text x={336} y={112} textAnchor="middle" fontSize="11" fontWeight="700" fill="#C81E3A">
            Noise
          </text>
          <text
            x={336}
            y={136}
            textAnchor="middle"
            fontSize="12"
            fontWeight="700"
            fontFamily="JetBrains Mono, monospace"
            fill={errorQubit !== null ? '#C81E3A' : 'var(--text2)'}
          >
            E = {errShort}
          </text>
          {errorQubit !== null && (
            <g>
              <circle cx={380} cy={WIRE_Y[errorQubit]} r={10} fill="#C81E3A" />
              <text
                x={380}
                y={WIRE_Y[errorQubit] + 4}
                textAnchor="middle"
                fontSize="10"
                fontWeight="800"
                fontFamily="JetBrains Mono, monospace"
                fill="#ffffff"
              >
                X
              </text>
            </g>
          )}
          <title>{`Step 3: Noise Channel E = ${errShort} (click to inspect)`}</title>
        </g>

        {/* ── STAGE 3: SYNDROME EXTRACTION CNOTS + METERS ── */}
        <CnotGate
          x={STEP_X[4]}
          controlIdx={0}
          targetIdx={3}
          color="#0E7C66"
          stepNum={4}
          currentStep={currentStep}
          label="CNOT q₁ → a₁ (S₁ check 1/2)"
          onSelect={() => onSelectStep(4)}
        />
        <CnotGate
          x={STEP_X[5]}
          controlIdx={1}
          targetIdx={3}
          color="#0E7C66"
          stepNum={5}
          currentStep={currentStep}
          label="CNOT q₂ → a₁ (S₁ check 2/2)"
          onSelect={() => onSelectStep(5)}
        />
        <CnotGate
          x={STEP_X[6]}
          controlIdx={1}
          targetIdx={4}
          color="#0E7C66"
          stepNum={6}
          currentStep={currentStep}
          label="CNOT q₂ → a₂ (S₂ check 1/2)"
          onSelect={() => onSelectStep(6)}
        />
        <CnotGate
          x={STEP_X[7]}
          controlIdx={2}
          targetIdx={4}
          color="#0E7C66"
          stepNum={7}
          currentStep={currentStep}
          label="CNOT q₃ → a₂ (S₂ check 2/2)"
          onSelect={() => onSelectStep(7)}
        />

        {/* S1 & S2 bracket sub-labels */}
        <text x={478} y={286} textAnchor="middle" fontSize="10" fontWeight="700" fontFamily="JetBrains Mono, monospace" fill="#0E7C66">
          S₁ = Z₁Z₂
        </text>
        <text x={582} y={286} textAnchor="middle" fontSize="10" fontWeight="700" fontFamily="JetBrains Mono, monospace" fill="#0E7C66">
          S₂ = Z₂Z₃
        </text>

        {/* Measurement meters (Step 8) */}
        <g
          onClick={() => onSelectStep(8)}
          style={{ cursor: 'pointer', transition: 'opacity 0.2s ease' }}
          opacity={currentStep >= 8 ? 1 : 0.48}
        >
          {currentStep === 8 && (
            <rect
              x={652}
              y={192}
              width={78}
              height={96}
              rx={9}
              fill="rgba(14, 124, 102, 0.11)"
              stroke="#0E7C66"
              strokeWidth={1.5}
              strokeDasharray="4 3"
            />
          )}
          <MeterBox
            x={STEP_X[8]}
            y={WIRE_Y[3]}
            bit={measuredBits[0]}
            showBit={currentStep >= 8}
            active={currentStep === 8}
          />
          <MeterBox
            x={STEP_X[8]}
            y={WIRE_Y[4]}
            bit={measuredBits[1]}
            showBit={currentStep >= 8}
            active={currentStep === 8}
          />
          <title>Step 8: Measure ancillas a₁, a₂ in Z basis (click to inspect)</title>
        </g>

        {/* ── CLASSICAL SYNDROME FEEDBACK WIRE (DASHED AMBER) ── */}
        <g opacity={currentStep >= 8 ? 1 : 0.42} style={{ transition: 'opacity 0.2s ease' }}>
          <path
            d={`M 724 ${WIRE_Y[3]} L 748 ${WIRE_Y[3]} L 748 242 L 824 242 L 824 190`}
            fill="none"
            stroke="#D97706"
            strokeWidth={2}
            strokeDasharray="5 4"
          />
          <line
            x1={724}
            y1={WIRE_Y[4]}
            x2={748}
            y2={WIRE_Y[4]}
            stroke="#D97706"
            strokeWidth={2}
            strokeDasharray="5 4"
          />
          <line
            x1={748}
            y1={WIRE_Y[4]}
            x2={748}
            y2={242}
            stroke="#D97706"
            strokeWidth={2}
            strokeDasharray="5 4"
          />
          {/* Arrowhead entering recovery box */}
          <polygon points="824,185 818,195 830,195" fill="#D97706" />
          <text x={796} y={261} textAnchor="middle" fontSize="10" fontWeight="700" fill="#D97706">
            Classical syndrome
          </text>
          <text
            x={796}
            y={275}
            textAnchor="middle"
            fontSize="10"
            fontWeight="700"
            fontFamily="JetBrains Mono, monospace"
            fill="#D97706"
          >
            {currentStep >= 8 ? `(m₁,m₂) = (${measuredBits[0]},${measuredBits[1]})` : '(s₁, s₂) ∈ {±1}²'}
          </text>
        </g>

        {/* ── STAGE 4: CONDITIONAL RECOVERY BOX ── */}
        <g
          onClick={() => onSelectStep(9)}
          style={{ cursor: 'pointer', transition: 'opacity 0.2s ease' }}
          opacity={currentStep >= 9 ? 1 : 0.48}
        >
          <rect
            x={776}
            y={48}
            width={96}
            height={136}
            rx={10}
            fill="var(--surface)"
            stroke="#D97706"
            strokeWidth={currentStep === 9 ? 2.6 : 1.8}
          />
          <text x={824} y={92} textAnchor="middle" fontSize="11" fontWeight="700" fill="#D97706">
            Conditional
          </text>
          <text x={824} y={108} textAnchor="middle" fontSize="11" fontWeight="700" fill="#D97706">
            Recovery
          </text>
          <text
            x={824}
            y={134}
            textAnchor="middle"
            fontSize="12"
            fontWeight="700"
            fontFamily="JetBrains Mono, monospace"
            fill={currentStep >= 9 ? '#0E7C66' : '#D97706'}
          >
            {currentStep >= 9 ? `R = ${recoveryLabel}` : 'R(s₁, s₂)'}
          </text>
          {currentStep >= 9 && errorQubit !== null && (
            <g>
              <circle cx={872} cy={WIRE_Y[errorQubit]} r={10} fill="#0E7C66" />
              <text
                x={872}
                y={WIRE_Y[errorQubit] + 4}
                textAnchor="middle"
                fontSize="10"
                fontWeight="800"
                fontFamily="JetBrains Mono, monospace"
                fill="#ffffff"
              >
                X
              </text>
            </g>
          )}
          <title>{`Step 9: Conditional Recovery R = ${recoveryLabel} (click to inspect)`}</title>
        </g>

        {/* ── BOTTOM STEP TIMELINE MARKER ── */}
        <g>
          <circle cx={curX} cy={303} r={5} fill="var(--zero)" />
          <text
            x={curX}
            y={306}
            dx={currentStep >= 9 ? -10 : 10}
            textAnchor={currentStep >= 9 ? 'end' : 'start'}
            fontSize="9.5"
            fontWeight="700"
            fontFamily="JetBrains Mono, monospace"
            fill="var(--zero)"
          >
            Step {currentStep}/9
          </text>
        </g>
      </svg>
    </div>
  );
}
