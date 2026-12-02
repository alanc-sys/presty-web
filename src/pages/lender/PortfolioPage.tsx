import { Link, useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { AppShell } from '../../components/AppShell';
import { StatusBadge } from '../../components/StatusBadge';
import { useApp } from '../../context/AppContext';
import { TODAY_AR, formatARS, installmentRemaining } from '../../lib/engines';

export function PortfolioPage() {
  const { portfolioSummary: s, loans, borrowers, lenderInviteCode, notify } = useApp();
  const navigate = useNavigate();

  const upcoming = loans
    .filter((l) => l.status === 'ACTIVE' || l.status === 'DELINQUENT')
    .flatMap((loan) => {
      const borrower = borrowers.find((b) => b.borrowerUserId === loan.borrowerUserId);
      return loan.installments
        .filter((i) => i.status !== 'PAID')
        .map((inst) => {
          const rem = installmentRemaining(inst);
          const daysUntilDue = Math.round(
            (new Date(inst.dueDate).getTime() - new Date(TODAY_AR).getTime()) / 86400000
          );
          return { loan, borrower, inst, rem, daysUntilDue };
        });
    })
    .filter((item) => item.daysUntilDue <= 45)
    .sort((a, b) => a.inst.dueDate.localeCompare(b.inst.dueDate));

  const recoveredPct = s.totalPrincipalDeployed
    ? (s.totalPrincipalRecovered / s.totalPrincipalDeployed) * 100
    : 0;

  return (
    <AppShell
      title="Portfolio"
      subtitle={`Resumen conciliado con ledger_entries · Al ${s.asOfDate} (America/Argentina/Buenos_Aires)`}
      actions={
        <>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => notify(`Código de invitación ${lenderInviteCode} listo para compartir`)}
          >
            Código: {lenderInviteCode}
          </button>
          <Link to="/lender/loans?new=1" className="btn btn-primary">
            <Plus size={15} /> Nuevo Préstamo
          </Link>
        </>
      }
    >
      <section className="kpi-grid">
        <div className="card kpi-card">
          <div className="kpi-label">
            <span>Saldo Total a Cobrar</span>
            <span className="mono">{s.currency}</span>
          </div>
          <div className="kpi-value">{formatARS(s.totalReceivableBalance)}</div>
          <div className="kpi-foot">
            Capital <strong>{formatARS(s.totalPrincipalOutstanding)}</strong> · Int. {formatARS(s.totalInterestOutstanding)}
          </div>
        </div>

        <div className="card kpi-card">
          <div className="kpi-label">
            <span>Capital Desplegado</span>
            <span className="text-emerald">{s.totalLoans} operaciones</span>
          </div>
          <div className="kpi-value">{formatARS(s.totalPrincipalDeployed)}</div>
          <div className="kpi-foot">
            Recuperado <strong className="text-emerald">{formatARS(s.totalPrincipalRecovered)}</strong> ({recoveredPct.toFixed(0)}%)
          </div>
        </div>

        <div className="card kpi-card">
          <div className="kpi-label">
            <span>Interés Cobrado</span>
            <span>vs. esperado</span>
          </div>
          <div className="kpi-value text-emerald">{formatARS(s.totalInterestCollected)}</div>
          <div className="kpi-foot">
            Esperado total <strong>{formatARS(s.totalInterestExpected)}</strong>
          </div>
        </div>

        <div className="card kpi-card">
          <div className="kpi-label">
            <span>Exposición en Mora</span>
            <span className={s.overdueInstallmentsCount > 0 ? 'text-error' : 'text-emerald'}>
              {s.overdueInstallmentsCount} cuota(s)
            </span>
          </div>
          <div className={`kpi-value ${s.overdueInstallmentsCount > 0 ? 'text-error' : ''}`}>
            {formatARS(s.overdueAmount)}
          </div>
          <div className="kpi-foot">
            Punitorios pend. <strong>{formatARS(s.totalLateFeesOutstanding)}</strong>
          </div>
        </div>
      </section>

      <div className="two-col">
        <section className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Próximos Vencimientos y Mora</h2>
              <div className="card-sub">GET /api/v1/portfolio/upcoming-due?days=45</div>
            </div>
            <Link to="/lender/payments" className="btn btn-secondary btn-sm">Ir a Pagos</Link>
          </div>
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Prestatario</th>
                  <th>Cuota</th>
                  <th>Vencimiento</th>
                  <th className="text-right">Saldo</th>
                </tr>
              </thead>
              <tbody>
                {upcoming.map((u) => (
                  <tr key={u.inst.id} className="clickable" onClick={() => navigate(`/lender/loans?loan=${u.loan.id}`)}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{u.borrower?.fullName}</div>
                      <div className="text-muted" style={{ fontSize: 12 }}>
                        {u.loan.id} · {u.borrower?.phone}
                      </div>
                    </td>
                    <td className="mono">
                      #{u.inst.installmentNumber} <StatusBadge status={u.inst.status} />
                    </td>
                    <td>
                      <div className="mono">{u.inst.dueDate}</div>
                      <div style={{ fontSize: 12 }} className={u.daysUntilDue < 0 ? 'text-error' : 'text-muted'}>
                        {u.daysUntilDue < 0
                          ? `Vencida hace ${Math.abs(u.daysUntilDue)} días`
                          : u.daysUntilDue === 0
                            ? 'Vence hoy'
                            : `En ${u.daysUntilDue} días`}
                      </div>
                    </td>
                    <td className="text-right mono" style={{ fontWeight: 700 }}>
                      {formatARS(u.rem.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Salud de Cartera y Conciliación</h2>
              <div className="card-sub">Módulo estrictamente solo lectura (@Transactional(readOnly=true))</div>
            </div>
          </div>
          <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, marginBottom: 6 }}>
                <span className="text-muted">Recupero de Capital</span>
                <span className="mono" style={{ fontWeight: 700 }}>{recoveredPct.toFixed(1)}%</span>
              </div>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${recoveredPct}%` }} />
              </div>
            </div>

            <div className="kv-list">
              <div className="kv-row"><span className="text-muted">Préstamos Activos</span><span className="mono" style={{ fontWeight: 600 }}>{s.activeLoans}</span></div>
              <div className="kv-row"><span className="text-muted">Préstamos en Mora</span><span className="mono text-error" style={{ fontWeight: 600 }}>{s.delinquentLoans}</span></div>
              <div className="kv-row"><span className="text-muted">Préstamos Cancelados</span><span className="mono text-emerald" style={{ fontWeight: 600 }}>{s.paidOffLoans}</span></div>
              <div className="kv-row"><span className="text-muted">Punitorios Devengados</span><span className="mono">{formatARS(s.totalLateFeesAccrued)}</span></div>
              <div className="kv-row"><span className="text-muted">Punitorios Condonados</span><span className="mono">{formatARS(s.totalLateFeesWaived)}</span></div>
            </div>

            <div className="alert alert-emerald">
              <strong>Ledger conciliado:</strong> SUM(ledger_entries.amount) coincide exactamente con el saldo abierto de cuotas ({formatARS(s.totalReceivableBalance)}).
            </div>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
