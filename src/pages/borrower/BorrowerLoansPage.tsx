import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Upload } from 'lucide-react';
import { AppShell } from '../../components/AppShell';
import { Drawer } from '../../components/Drawer';
import { StatusBadge } from '../../components/StatusBadge';
import { useApp } from '../../context/AppContext';
import { formatARS, installmentRemaining, loanPayoffBalance, round2 } from '../../lib/engines';

export function BorrowerLoansPage() {
  const { activeBorrowerId, borrowers, loans, reportPayment, getCreditProfile } = useApp();
  const borrower = borrowers.find((b) => b.borrowerUserId === activeBorrowerId) || borrowers[0];
  const myLoans = loans.filter((l) => l.borrowerUserId === borrower.borrowerUserId);
  const profile = getCreditProfile(borrower.borrowerUserId);

  const totalDebt = round2(myLoans.reduce((acc, l) => acc + loanPayoffBalance(l), 0));

  let nextDue: { loanId: string; installmentNumber: number; dueDate: string; amount: number } | null = null;
  for (const loan of myLoans) {
    if (loan.status === 'PAID_OFF') continue;
    for (const inst of loan.installments) {
      if (inst.status === 'PAID') continue;
      if (!nextDue || inst.dueDate < nextDue.dueDate) {
        nextDue = {
          loanId: loan.id,
          installmentNumber: inst.installmentNumber,
          dueDate: inst.dueDate,
          amount: installmentRemaining(inst).total
        };
      }
    }
  }

  const [reportLoanId, setReportLoanId] = useState<string | null>(null);
  const [reportAmount, setReportAmount] = useState(0);
  const [reportRef, setReportRef] = useState('MP-4910284');

  const openReport = (loanId: string, suggested: number) => {
    setReportLoanId(loanId);
    setReportAmount(suggested);
    setReportRef(`MP-${Math.floor(Math.random() * 9000000 + 1000000)}`);
  };

  const handleSubmitReport = () => {
    if (!reportLoanId || reportAmount <= 0) return;
    reportPayment(reportLoanId, reportAmount, reportRef);
    setReportLoanId(null);
  };

  return (
    <AppShell
      title="Mis Préstamos"
      subtitle={`Hola, ${borrower.fullName} · Cronograma transparente y carga de comprobantes con OCR`}
      actions={
        nextDue && (
          <button
            type="button"
            className="btn btn-emerald"
            onClick={() => openReport(nextDue!.loanId, nextDue!.amount)}
          >
            <Upload size={15} /> Reportar Pago
          </button>
        )
      }
    >
      <section className="kpi-grid-3">
        <div className="card kpi-card">
          <div className="kpi-label">
            <span>Saldo Total Pendiente</span>
            <span className="mono">ARS</span>
          </div>
          <div className="kpi-value">{formatARS(totalDebt)}</div>
          <div className="kpi-foot">{myLoans.filter((l) => l.status !== 'PAID_OFF').length} préstamo(s) abierto(s)</div>
        </div>

        <div className="card kpi-card">
          <div className="kpi-label">
            <span>Próxima Cuota</span>
            <span className="mono">{nextDue ? nextDue.dueDate : '—'}</span>
          </div>
          <div className="kpi-value">{nextDue ? formatARS(nextDue.amount) : formatARS(0)}</div>
          <div className="kpi-foot">
            {nextDue ? `${nextDue.loanId} · Cuota #${nextDue.installmentNumber} · Financiera Alfa` : 'Sin vencimientos'}
          </div>
        </div>

        <Link to="/borrower/credit-profile" className="card kpi-card" style={{ textDecoration: 'none', color: 'inherit' }}>
          <div className="kpi-label">
            <span>Mi Score Presty</span>
            <StatusBadge status={profile.riskBand} />
          </div>
          <div className="kpi-value text-emerald">
            {profile.internalScore}{' '}
            <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--ink-muted)' }}>/ 1000</span>
          </div>
          <div className="kpi-foot">Ver desglose completo →</div>
        </Link>
      </section>

      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Mis Operaciones ({myLoans.length})</h2>
            <div className="card-sub">Términos congelados desde la solicitud · Reportá tu transferencia con verificación OCR</div>
          </div>
        </div>

        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Préstamo</th>
                <th>Prestamista</th>
                <th>Sistema / Tasa</th>
                <th className="text-right">Saldo Pendiente</th>
                <th>Estado</th>
                <th className="text-right">Acción</th>
              </tr>
            </thead>
            <tbody>
              {myLoans.map((l) => {
                const payoff = loanPayoffBalance(l);
                const firstOpen = l.installments.find((i) => i.status !== 'PAID');
                return (
                  <tr key={l.id}>
                    <td className="mono" style={{ fontWeight: 700 }}>{l.id}</td>
                    <td>Financiera Alfa</td>
                    <td>
                      {l.interestType === 'FRENCH_AMORTIZATION' ? 'Francés' : 'Directo'} · {(l.monthlyInterestRate * 100).toFixed(1)}%
                    </td>
                    <td className="text-right mono" style={{ fontWeight: 700 }}>{formatARS(payoff)}</td>
                    <td><StatusBadge status={l.status} /></td>
                    <td className="text-right">
                      {payoff > 0 && firstOpen ? (
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => openReport(l.id, installmentRemaining(firstOpen).total)}
                        >
                          Reportar Pago
                        </button>
                      ) : (
                        <span className="text-emerald" style={{ fontSize: 12.5, fontWeight: 600 }}>Cancelado</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <Drawer
        open={Boolean(reportLoanId)}
        title={`Reportar Pago · ${reportLoanId || ''}`}
        subtitle="POST /api/v1/loans/{id}/payments/report · Análisis OCR asíncrono"
        onClose={() => setReportLoanId(null)}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setReportLoanId(null)}>
              Cancelar
            </button>
            <button type="button" className="btn btn-emerald" onClick={handleSubmitReport}>
              Enviar Comprobante
            </button>
          </>
        }
      >
        <div className="alert alert-emerald">
          Al informar el comprobante se ejecuta la extracción asistida por <strong>OCR AI</strong> y aparece en vivo en la bandeja del Prestamista para su confirmación.
        </div>

        <div className="form-grid">
          <div className="field full">
            <label htmlFor="rp-amount">Monto transferido (ARS)</label>
            <input
              id="rp-amount"
              type="number"
              className="input mono"
              value={reportAmount}
              onChange={(e) => setReportAmount(Number(e.target.value))}
            />
          </div>
          <div className="field full">
            <label htmlFor="rp-ref">Número de operación / referencia</label>
            <input
              id="rp-ref"
              className="input mono"
              value={reportRef}
              onChange={(e) => setReportRef(e.target.value)}
            />
          </div>
        </div>
      </Drawer>
    </AppShell>
  );
}
