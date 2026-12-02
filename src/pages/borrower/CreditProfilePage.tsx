import { AppShell } from '../../components/AppShell';
import { BcraCard, ScoreGauge } from '../../components/ScoreGauge';
import { StatusBadge } from '../../components/StatusBadge';
import { useApp } from '../../context/AppContext';

export function CreditProfilePage() {
  const { activeBorrowerId, getCreditProfile } = useApp();
  const profile = getCreditProfile(activeBorrowerId);

  return (
    <AppShell
      title="Mi Perfil Crediticio"
      subtitle="GET /api/v1/credit-profiles/me · Puntaje interno determinístico 0–1000 + BCRA en caché"
    >
      <div className="equal-col">
        <section className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Score Interno Presty</h2>
              <div className="card-sub">Historial cross-lender transparente sin revelar identidades de terceros</div>
            </div>
            <StatusBadge status={profile.riskBand} />
          </div>
          <div className="card-body">
            <ScoreGauge profile={profile} />
          </div>
        </section>

        <section className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">BCRA Central de Deudores</h2>
              <div className="card-sub">Bloque externo en caché (TTL 24h) — nunca modifica el score interno</div>
            </div>
          </div>
          <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <BcraCard profile={profile} />
            <div className="surface-box kv-list">
              <div className="kv-row"><span className="text-muted">Total préstamos registrados</span><span className="mono" style={{ fontWeight: 600 }}>{profile.totalLoans}</span></div>
              <div className="kv-row"><span className="text-muted">Préstamos activos</span><span className="mono">{profile.activeLoans}</span></div>
              <div className="kv-row"><span className="text-muted">Préstamos cancelados</span><span className="mono text-emerald" style={{ fontWeight: 600 }}>{profile.paidOffLoans}</span></div>
              <div className="kv-row"><span className="text-muted">Préstamos en mora</span><span className="mono">{profile.delinquentLoans}</span></div>
            </div>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
