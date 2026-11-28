import { useState } from 'react';
import { runBb84Session, type Bb84Session } from '../../core/bb84.ts';
import { useI18n } from '../../hooks/useI18n.ts';
import { useNav } from '../../hooks/useNav.ts';
import InteractiveEquation from '../InteractiveEquation.tsx';
import LabMission from '../LabMission.tsx';
import LessonEmbed from '../LessonEmbed.tsx';

export default function Bb84Tab() {
  const { t } = useI18n();
  const nav = useNav();
  const isActive = nav.mode === 'sim' && nav.tab === 'bb84';

  const [photonCount, setPhotonCount] = useState(24);
  const [eveRate, setEveRate] = useState(0);
  const [session, setSession] = useState<Bb84Session>(() => runBb84Session(24, 0));

  const qberPct = Math.round(session.qber * 1000) / 10;
  const compromised = session.siftedCount > 0 && session.qber > 0.11;

  function transmit(count = photonCount, rate = eveRate) {
    setSession(runBb84Session(count, rate));
  }

  return (
    <section
      id="tab-bb84"
      className={`tab-content${isActive ? ' active' : ''}`}
      style={{ display: nav.mode === 'sim' ? undefined : 'none' }}
    >
      <div className="compare-header">
        <h1 className="compare-title">{t('nav.bb84', 'Quantum Cryptography (BB84)')}</h1>
        <p className="compare-subtitle">
          Share a secret cryptographic key using single photons in two bases (+ and ×). Turn on Eve the eavesdropper and watch physics itself expose her interception via the Quantum Bit Error Rate.
        </p>
      </div>

      <div className="adv-lab-layout">
        <LabMission
          missions={[
            {
              id: 'bb84-clean-key',
              title: 'Generate an eavesdropper-free secret key',
              goal: 'Transmit photons with Eve OFF and verify that every sifted bit matches (QBER = 0%).',
              hint: 'Set Eve to "Off (0%)" and click "▶ Transmit photons".',
              check: () => eveRate === 0 && session.siftedCount >= 6 && session.errorCount === 0,
            },
            {
              id: 'bb84-catch-eve',
              title: 'Catch Eve via Quantum Bit Error Rate',
              goal: 'Enable Eve’s intercept-resend attack (100%) and transmit photons until QBER exceeds 11% and triggers the intrusion alarm.',
              hint: 'Select "Eve 100%" and click "▶ Transmit photons" (try 32 or 48 photons for clean statistics around 25%).',
              check: () => eveRate > 0 && compromised,
            },
          ]}
          onReset={() => {
            setEveRate(0);
            setPhotonCount(24);
            transmit(24, 0);
          }}
        />

        <div className="card">
          <div className="adv-meter-header">
            <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'center' }}>
              <div>
                <div className="card-title">Eavesdropper (Eve)</div>
                <div style={{ display: 'flex', gap: 6 }}>
                  {[
                    { label: 'Off (0%)', rate: 0 },
                    { label: 'Partial (50%)', rate: 0.5 },
                    { label: 'Full (100%)', rate: 1 },
                  ].map((opt) => (
                    <button
                      key={opt.label}
                      type="button"
                      className={`preset-btn${eveRate === opt.rate ? ' active' : ''}`}
                      style={{ padding: '6px 11px', fontSize: '0.8rem' }}
                      onClick={() => {
                        setEveRate(opt.rate);
                        transmit(photonCount, opt.rate);
                      }}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="card-title">Photons</div>
                <div style={{ display: 'flex', gap: 6 }}>
                  {[16, 24, 48].map((n) => (
                    <button
                      key={n}
                      type="button"
                      className={`preset-btn${photonCount === n ? ' active' : ''}`}
                      style={{ padding: '6px 10px', fontSize: '0.8rem' }}
                      onClick={() => {
                        setPhotonCount(n);
                        transmit(n, eveRate);
                      }}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button type="button" className="btn-run" onClick={() => transmit()}>
              ▶ Transmit photons
            </button>
          </div>

          <div className="adv-three-grid" style={{ marginTop: 18 }}>
            <div className="adv-stat-box">
              <div className="adv-stat-label">Sifted Bits (Basis Match)</div>
              <div className="adv-stat-val">
                {session.siftedCount} / {session.rounds.length}
              </div>
              <div className="adv-stat-sub">Expected ~50% match rate</div>
            </div>
            <div className="adv-stat-box">
              <div className="adv-stat-label">Quantum Bit Error Rate</div>
              <div className="adv-stat-val" style={{ color: compromised ? 'var(--danger)' : 'var(--success)' }}>
                {qberPct}%
              </div>
              <div className="adv-stat-sub">
                {session.errorCount} mismatch{session.errorCount === 1 ? '' : 'es'} in sifted bits
              </div>
            </div>
            <div className="adv-stat-box">
              <div className="adv-stat-label">Channel Verdict</div>
              <div className="adv-stat-val" style={{ fontSize: '1rem', color: compromised ? 'var(--danger)' : 'var(--success)' }}>
                {compromised ? '⚠ Intrusion Detected' : '✓ Key Secure'}
              </div>
              <div className="adv-stat-sub">
                {compromised ? 'Abort & discard key' : `Key: ${session.sharedKey.slice(0, 14) || '—'}`}
              </div>
            </div>
          </div>

          <div className="bb84-table-wrap" style={{ marginTop: 16 }}>
            <table className="truth-table bb84-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Alice Bit</th>
                  <th>Alice Basis</th>
                  <th>Photon</th>
                  <th>Eve</th>
                  <th>Bob Basis</th>
                  <th>Bob Bit</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {session.rounds.slice(0, 20).map((r) => (
                  <tr
                    key={r.index}
                    className={
                      r.bitError
                        ? 'bb84-row-error'
                        : r.basisMatch
                          ? 'bb84-row-keep'
                          : 'bb84-row-drop'
                    }
                  >
                    <td>{r.index}</td>
                    <td>{r.aliceBit}</td>
                    <td>{r.aliceBasis === 'Z' ? '+' : '×'}</td>
                    <td style={{ color: 'var(--zero)', fontWeight: 700 }}>{r.sentState}</td>
                    <td>{r.eveIntercepted ? `${r.eveBasis === 'Z' ? '+' : '×'} → ${r.eveBit}` : '—'}</td>
                    <td>{r.bobBasis === 'Z' ? '+' : '×'}</td>
                    <td>{r.bobBit}</td>
                    <td>
                      {r.bitError ? '✕ Error' : r.basisMatch ? '✓ Kept' : 'Discard'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <InteractiveEquation
          parts={[
            { kind: 'static', tex: '\\text{QBER} =' },
            {
              kind: 'term',
              term: {
                id: 'wrong-basis',
                tex: '\\frac{1}{2}',
                label: 'Eve picks wrong basis (50%)',
                liveValue: '50%',
                explanation: 'Eve does not know whether Alice used the + (Z) or × (X) basis, so she guesses wrong half the time and collapses the photon into the wrong basis.',
                accent: 'var(--mm-protocols)',
              },
            },
            { kind: 'static', tex: '\\times' },
            {
              kind: 'term',
              term: {
                id: 'bob-flip',
                tex: '\\frac{1}{2}',
                label: 'Bob measures wrong bit (50%)',
                liveValue: '50%',
                explanation: 'When Eve resends in the wrong basis, Bob (whose basis matches Alice’s) now gets a 50/50 random bit — introducing a bit error half the time.',
                accent: 'var(--one)',
              },
            },
            { kind: 'static', tex: '\\times' },
            {
              kind: 'term',
              term: {
                id: 'eve-rate',
                tex: 'p_{\\text{Eve}}',
                label: 'Eve’s interception rate',
                liveValue: `${Math.round(eveRate * 100)}%`,
                explanation: 'Fraction of photons Eve intercepts. Even intercepting 100% of photons produces a glaring 25% error rate — impossible to hide thanks to the No-Cloning Theorem.',
                accent: 'var(--zero)',
              },
            },
            { kind: 'static', tex: `= ${(eveRate * 25).toFixed(1)}\\%` },
          ]}
        />
      </div>

      <LessonEmbed id="bb84" />
    </section>
  );
}
