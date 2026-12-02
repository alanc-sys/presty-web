import { useState } from 'react';
import { Plus } from 'lucide-react';
import { AppShell } from '../../components/AppShell';
import { Drawer } from '../../components/Drawer';
import { StatusBadge } from '../../components/StatusBadge';
import { useApp } from '../../context/AppContext';
import { formatARS, installmentRemaining, loanPayoffBalance } from '../../lib/engines';
import type { PaymentMethod } from '../../types/presty';

export function PaymentsPage() {
  const {
    payments,
    loans,
    borrowers,
    confirmPayment,
    rejectPayment,
    reversePaymentLifo,
    recordDirectPayment
  } = useApp();

  const openLoans = loans.filter((l) => loanPayoffBalance(l) > 0);
  const [directOpen, setDirectOpen] = useState(false);
  const [loanId, setLoanId] = useState(openLoans[0]?.id || '');
  const [amount, setAmount] = useState(50000);
  const [method, setMethod] = useState<PaymentMethod>('TRANSFER');
  const [refCode, setRefCode] = useState('TRF-202612');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const pending = payments.filter((p) => p.status === 'PENDING_VERIFICATION');
  const history = payments.filter((p) => p.status !== 'PENDING_VERIFICATION');

  const latestConfirmedByLoan: Record<string, string> = {};
  for (const p of payments) {
    if (p.status === 'CONFIRMED' && !latestConfirmedByLoan[p.loanId]) {
      latestConfirmedByLoan[p.loanId] = p.id;
    }
  }

  const targetLoan = loans.find((l) => l.id === loanId);
  const targetPayoff = targetLoan ? loanPayoffBalance(targetLoan) : 0;

  const openDirectModal = () => {
    const first = openLoans[0];
    if (first) {
      setLoanId(first.id);
      const nextInst = first.installments.find((i) => i.status !== 'PAID');
      setAmount(nextInst ? installmentRemaining(nextInst).total : loanPayoffBalance(first));
    }
    setErrorMsg(null);
    setDirectOpen(true);
  };

  const handleDirectSubmit = () => {
    const err = recordDirectPayment(loanId, amount, method, refCode);
    if (err) {
      setErrorMsg(err);
      return;
    }
    setDirectOpen(false);
  };

  return (
    <AppShell
      title="Pagos y Comprobantes"
      subtitle="Confirmación asistida por lectura inteligente y aplicación ordenada a punitorios, interés y capital"
      actions={
        openLoans.length > 0 && (
          <button type="button" className="btn btn-primary" onClick={openDirectModal}>
            <Plus size={15} /> Registrar Pago Directo
          </button>
        )
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
        <section className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Comprobantes Reportados por Confirmar ({pending.length})</h2>
              <div className="card-sub">La lectura OCR te ayuda a validar cada transferencia antes de confirmarla</div>
            </div>
          </div>

          <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {pending.length === 0 ? (
              <div className="text-muted" style={{ textAlign: 'center', padding: 18 }}>
                No hay comprobantes pendientes. Probá reportar un pago desde la vista Prestatario.
              </div>
            ) : (
              pending.map((p) => {
                const b = borrowers.find((x) => x.borrowerUserId === p.borrowerUserId);
                return (
                  <div
                    key={p.id}
                    className="surface-box"
                    style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}
                  >
                    <div style={{ flex: 1, minWidth: 250 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <span className="mono" style={{ fontWeight: 700 }}>{p.id}</span>
                        <span style={{ fontWeight: 600 }}>{b?.fullName}</span>
                        <span className="text-muted">· {p.loanId}</span>
                        <StatusBadge status={p.status} />
                      </div>
                      <div style={{ marginTop: 6, fontSize: 13 }}>
                        Reportado: <strong className="mono">{formatARS(p.amount)}</strong> · Transferencia · Ref{' '}
                        <span className="mono">{p.referenceCode}</span> · {p.reportedAt}
                      </div>
                      {p.ocr && (
                        <div style={{ marginTop: 8, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                          <span className={`badge ${p.ocr.amountMatches ? 'badge-emerald' : 'badge-warning'}`}>
                            Comprobante verificado: {p.ocr.extractedAmount !== null ? formatARS(p.ocr.extractedAmount) : 'N/A'} (
                            {Math.round((p.ocr.confidenceScore || 0) * 100)}% confianza)
                          </span>
                          <span className="badge badge-neutral">Destino: {p.ocr.extractedDestination}</span>
                          <span className="badge badge-emerald">Referencia única</span>
                        </div>
                      )}
                    </div>

                    <div style={{ display: 'flex', gap: 8 }}>
                      <button type="button" className="btn btn-danger-soft btn-sm" onClick={() => rejectPayment(p.id)}>
                        Rechazar
                      </button>
                      <button type="button" className="btn btn-emerald btn-sm" onClick={() => confirmPayment(p.id)}>
                        Confirmar Pago
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        <section className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Historial de Pagos</h2>
              <div className="card-sub">Si necesitás corregir un error, podés revertir el último pago confirmado de cada préstamo</div>
            </div>
          </div>

          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Pago</th>
                  <th>Operación / Prestatario</th>
                  <th>Fecha</th>
                  <th className="text-right">Monto</th>
                  <th>Estado</th>
                  <th className="text-right">Acción</th>
                </tr>
              </thead>
              <tbody>
                {history.map((p) => {
                  const b = borrowers.find((x) => x.borrowerUserId === p.borrowerUserId);
                  const lifoEligible = p.status === 'CONFIRMED' && latestConfirmedByLoan[p.loanId] === p.id;
                  return (
                    <tr key={p.id}>
                      <td className="mono" style={{ fontWeight: 700 }}>{p.id}</td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{b?.fullName}</div>
                        <div className="text-muted mono" style={{ fontSize: 12 }}>{p.loanId} · Ref {p.referenceCode}</div>
                      </td>
                      <td className="mono text-muted">{p.reportedAt}</td>
                      <td className="text-right mono" style={{ fontWeight: 700 }}>{formatARS(p.amount)}</td>
                      <td><StatusBadge status={p.status} /></td>
                      <td className="text-right">
                        {lifoEligible ? (
                          <button
                            type="button"
                            className="btn btn-danger-soft btn-sm"
                            onClick={() => reversePaymentLifo(p.id)}
                          >
                            Revertir último pago
                          </button>
                        ) : (
                          <span className="text-muted">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <Drawer
        open={directOpen}
        title="Registrar Pago Directo"
        subtitle="El monto se aplica automáticamente a punitorios, intereses y capital"
        onClose={() => setDirectOpen(false)}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setDirectOpen(false)}>
              Cancelar
            </button>
            <button type="button" className="btn btn-primary" onClick={handleDirectSubmit}>
              Confirmar Cobro
            </button>
          </>
        }
      >
        <div className="form-grid">
          <div className="field full">
            <label htmlFor="dp-loan">Préstamo</label>
            <select
              id="dp-loan"
              className="select"
              value={loanId}
              onChange={(e) => {
                setLoanId(e.target.value);
                setErrorMsg(null);
              }}
            >
              {openLoans.map((l) => {
                const b = borrowers.find((x) => x.borrowerUserId === l.borrowerUserId);
                return (
                  <option key={l.id} value={l.id}>
                    {l.id} · {b?.fullName} (Saldo {formatARS(loanPayoffBalance(l))})
                  </option>
                );
              })}
            </select>
          </div>

          <div className="field full">
            <label htmlFor="dp-amount">Monto recibido (ARS) — Saldo total para cancelar: {formatARS(targetPayoff)}</label>
            <input
              id="dp-amount"
              type="number"
              className="input mono"
              value={amount}
              onChange={(e) => {
                setAmount(Number(e.target.value));
                setErrorMsg(null);
              }}
            />
          </div>

          <div className="field">
            <label htmlFor="dp-method">Medio de pago</label>
            <select
              id="dp-method"
              className="select"
              value={method}
              onChange={(e) => setMethod(e.target.value as PaymentMethod)}
            >
              <option value="TRANSFER">Transferencia</option>
              <option value="CASH">Efectivo</option>
              <option value="OTHER">Otro</option>
            </select>
          </div>

          <div className="field">
            <label htmlFor="dp-ref">Código de referencia</label>
            <input id="dp-ref" className="input mono" value={refCode} onChange={(e) => setRefCode(e.target.value)} />
          </div>
        </div>

        {(errorMsg || amount > targetPayoff) && (
          <div className="alert alert-error">
            <strong>El monto supera el saldo total:</strong>{' '}
            {errorMsg || `El máximo que podés cobrar para cancelar este préstamo es ${formatARS(targetPayoff)}.`}
          </div>
        )}
      </Drawer>
    </AppShell>
  );
}
