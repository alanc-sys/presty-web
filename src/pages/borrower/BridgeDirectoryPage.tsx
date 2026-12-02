import { useState } from 'react';
import { AppShell } from '../../components/AppShell';
import { useApp } from '../../context/AppContext';

export function BridgeDirectoryPage() {
  const { publicLenders, joinByInviteCode, requestBridgeVerification } = useApp();
  const [inviteCode, setInviteCode] = useState('');

  const handleJoin = () => {
    const trimmed = inviteCode.trim();
    if (!trimmed) return;
    joinByInviteCode(trimmed);
    setInviteCode('');
  };

  return (
    <AppShell
      title="Directorio Bridge"
      subtitle="GET /api/v1/lenders/directory · Prestamistas aprobados opt-in o acceso por código de invitación"
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
        <section className="card">
          <div className="card-body" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', gap: 12 }}>
            <div className="field" style={{ flex: 1, minWidth: 240 }}>
              <label htmlFor="invite-code">¿Tenés un código de invitación privado?</label>
              <input
                id="invite-code"
                className="input mono"
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value)}
                placeholder="Ej: PRESTY-SUR-2026"
              />
            </div>
            <button type="button" className="btn btn-primary" onClick={handleJoin}>
              Vincularme con código
            </button>
          </div>
        </section>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(310px, 1fr))', gap: 18 }}>
          {publicLenders.map((pl) => (
            <article key={pl.lenderId} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                  <h2 className="card-title">{pl.displayName}</h2>
                  <span className={`badge ${pl.linked ? 'badge-emerald' : 'badge-neutral'}`}>
                    {pl.linked ? 'Vinculado' : 'Bridge'}
                  </span>
                </div>
                <p className="text-muted" style={{ margin: 0, fontSize: 13 }}>{pl.description}</p>
                <div className="kv-list">
                  <div className="kv-row">
                    <span className="text-muted">Tasa orientativa</span>
                    <span className="mono" style={{ fontWeight: 600 }}>{pl.indicativeRate}</span>
                  </div>
                  <div className="kv-row">
                    <span className="text-muted">Score mínimo</span>
                    <span className="mono">{pl.minCreditScore} pts</span>
                  </div>
                  <div className="kv-row">
                    <span className="text-muted">Frecuencias</span>
                    <span className="mono" style={{ fontSize: 12 }}>{pl.allowedFrequencies.join(', ')}</span>
                  </div>
                </div>
              </div>
              <div style={{ padding: '14px 22px', borderTop: '1px solid var(--outline-variant)', display: 'flex', justifyContent: 'flex-end' }}>
                {pl.linked ? (
                  <span className="text-emerald" style={{ fontSize: 12.5, fontWeight: 600 }}>✓ Relación activa</span>
                ) : (
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => requestBridgeVerification(pl.lenderId)}
                  >
                    Solicitar verificación KYC
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
