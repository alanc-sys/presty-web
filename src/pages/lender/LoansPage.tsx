import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { AppShell } from '../../components/AppShell';
import { Drawer } from '../../components/Drawer';
import { StatusBadge } from '../../components/StatusBadge';
import { useApp } from '../../context/AppContext';
import {
  TODAY_AR,
  formatARS,
  installmentRemaining,
  loanPayoffBalance,
  simulateLoanSchedule
} from '../../lib/engines';
import type { InterestType, LoanStatus, PaymentFrequency } from '../../types/presty';

export function LoansPage() {
  const { loans, borrowers, createLoan, getCreditProfile } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const [filter, setFilter] = useState<'ALL' | LoanStatus>('ALL');

  const selectedLoanId = searchParams.get('loan');
  const showNewDrawer = searchParams.get('new') === '1';
  const selectedLoan = loans.find((l) => l.id === selectedLoanId) || null;

  // Simulator / New Loan state (matches Stitch screen db27ceb8)
  const activeBorrowers = borrowers.filter((b) => b.status === 'ACTIVE' && !b.blocked);
  const [borrowerId, setBorrowerId] = useState(activeBorrowers[0]?.borrowerUserId || '');
  const [principal, setPrincipal] = useState(250000);
  const [interestType, setInterestType] = useState<InterestType>('FRENCH_AMORTIZATION');
  const [monthlyRatePct, setMonthlyRatePct] = useState(9);
  const [frequency, setFrequency] = useState<PaymentFrequency>('MONTHLY');
  const [count, setCount] = useState(6);
  const [firstDueDate, setFirstDueDate] = useState('2027-01-02');
  const [graceDays, setGraceDays] = useState(2);
  const [dailyLateFeePct, setDailyLateFeePct] = useState(1);

  const simulation = useMemo(
    () =>
      simulateLoanSchedule(
        Math.max(1000, principal),
        Math.max(0, monthlyRatePct) / 100,
        Math.max(1, Math.min(24, count)),
        interestType,
        frequency,
        firstDueDate || TODAY_AR
      ),
    [principal, monthlyRatePct, count, interestType, frequency, firstDueDate]
  );

  const selectedBorrowerProfile = borrowerId ? getCreditProfile(borrowerId) : null;
  const filtered = filter === 'ALL' ? loans : loans.filter((l) => l.status === filter);

  const handleDisburse = () => {
    if (!borrowerId) return;
    createLoan({
      borrowerUserId: borrowerId,
      principalAmount: principal,
      interestType,
      monthlyInterestRate: monthlyRatePct / 100,
      frequency,
      installmentCount: count,
      firstDueDate,
      graceDays,
      dailyLateFeeRate: dailyLateFeePct / 100
    });
    setSearchParams({});
  };

  return (
    <AppShell
      title="Préstamos y Libro Mayor"
      subtitle="Originación con términos congelados, cronograma de cuotas y ledger_entries inmutable"
      actions={
        <button type="button" className="btn btn-primary" onClick={() => setSearchParams({ new: '1' })}>
          <Plus size={15} /> Simular y Desembolsar
        </button>
      }
    >
      <div className="card">
        <div className="card-header">
          <div className="chip-row">
            {([['ALL', 'Todos'], ['ACTIVE', 'Activos'], ['DELINQUENT', 'En Mora'], ['PAID_OFF', 'Cancelados']] as const).map(
              ([k, label]) => (
                <button
                  key={k}
                  type="button"
                  className={`chip ${filter === k ? 'active' : ''}`}
                  onClick={() => setFilter(k)}
                >
                  {label}
                </button>
              )
            )}
          </div>
          <span className="text-muted" style={{ fontSize: 12.5 }}>
            Seleccioná una operación para inspeccionar cuotas y libro mayor
          </span>
        </div>

        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Operación</th>
                <th>Prestatario</th>
                <th>Sistema / Tasa</th>
                <th className="text-right">Capital</th>
                <th className="text-right">Saldo Actual</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((loan) => {
                const b = borrowers.find((x) => x.borrowerUserId === loan.borrowerUserId);
                const payoff = loanPayoffBalance(loan);
                const paid = loan.installments.filter((i) => i.status === 'PAID').length;
                return (
                  <tr
                    key={loan.id}
                    className="clickable"
                    onClick={() => setSearchParams({ loan: loan.id })}
                  >
                    <td>
                      <div className="mono" style={{ fontWeight: 700 }}>{loan.id}</div>
                      <div className="text-muted" style={{ fontSize: 12 }}>
                        {loan.disbursedAt} · {paid}/{loan.installments.length} cuotas pagas
                      </div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{b?.fullName}</div>
                      <div className="text-muted mono" style={{ fontSize: 12 }}>
                        {b?.documentType} {b?.documentNumber}
                      </div>
                    </td>
                    <td>
                      <div>{loan.interestType === 'FRENCH_AMORTIZATION' ? 'Francés' : 'Directo Simple'}</div>
                      <div className="text-muted mono" style={{ fontSize: 12 }}>
                        {(loan.monthlyInterestRate * 100).toFixed(1)}% mens. · {loan.frequency}
                      </div>
                    </td>
                    <td className="text-right mono">{formatARS(loan.principalAmount)}</td>
                    <td className="text-right mono" style={{ fontWeight: 700 }}>{formatARS(payoff)}</td>
                    <td><StatusBadge status={loan.status} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Loan Detail + Immutable Ledger Drawer */}
      <Drawer
        open={Boolean(selectedLoan)}
        title={selectedLoan ? `Operación ${selectedLoan.id}` : ''}
        subtitle={selectedLoan ? `Desembolsada el ${selectedLoan.disbursedAt} · GET /api/v1/loans/${selectedLoan.id}/ledger` : ''}
        onClose={() => setSearchParams({})}
        footer={
          <button type="button" className="btn btn-secondary" onClick={() => setSearchParams({})}>
            Cerrar
          </button>
        }
      >
        {selectedLoan && (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <StatusBadge status={selectedLoan.status} />
              <span className="mono" style={{ fontWeight: 700, fontSize: 17 }}>
                Saldo: {formatARS(loanPayoffBalance(selectedLoan))}
              </span>
            </div>

            <div>
              <h3 className="card-title" style={{ marginBottom: 8 }}>Cuotas</h3>
              <div className="table-scroll" style={{ border: '1px solid var(--outline-variant)', borderRadius: 10 }}>
                <table>
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Vencimiento</th>
                      <th className="text-right">Pendiente</th>
                      <th>Estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedLoan.installments.map((inst) => (
                      <tr key={inst.id}>
                        <td className="mono">#{inst.installmentNumber}</td>
                        <td className="mono">{inst.dueDate}</td>
                        <td className="text-right mono" style={{ fontWeight: 600 }}>
                          {formatARS(installmentRemaining(inst).total)}
                        </td>
                        <td><StatusBadge status={inst.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div>
              <h3 className="card-title" style={{ marginBottom: 8 }}>Libro Mayor Inmutable (ledger_entries)</h3>
              <div className="table-scroll" style={{ border: '1px solid var(--outline-variant)', borderRadius: 10 }}>
                <table>
                  <thead>
                    <tr>
                      <th>Asiento</th>
                      <th className="text-right">Monto</th>
                      <th className="text-right">Saldo</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedLoan.ledger.map((e) => (
                      <tr key={e.id}>
                        <td>
                          <div className="mono" style={{ fontSize: 11.5, fontWeight: 700 }}>{e.entryType}</div>
                          <div className="text-muted" style={{ fontSize: 11.5 }}>{e.createdAt} · {e.notes}</div>
                        </td>
                        <td className={`text-right mono ${e.amount < 0 ? 'text-emerald' : ''}`}>
                          {e.amount > 0 ? '+' : ''}{formatARS(e.amount)}
                        </td>
                        <td className="text-right mono" style={{ fontWeight: 600 }}>{formatARS(e.balanceAfter)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </Drawer>

      {/* Simulator & New Loan Drawer (Stitch screen db27ceb8) */}
      <Drawer
        open={showNewDrawer}
        title="Simulador y Nuevo Préstamo"
        subtitle="POST /api/v1/loans/simulate & POST /api/v1/loans (Idempotency-Key)"
        onClose={() => setSearchParams({})}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setSearchParams({})}>
              Cancelar
            </button>
            <button type="button" className="btn btn-primary" onClick={handleDisburse}>
              Desembolsar Préstamo
            </button>
          </>
        }
      >
        <div className="form-grid">
          <div className="field full">
            <label htmlFor="sim-borrower">Prestatario verificado</label>
            <select
              id="sim-borrower"
              className="select"
              value={borrowerId}
              onChange={(e) => setBorrowerId(e.target.value)}
            >
              {activeBorrowers.map((b) => (
                <option key={b.borrowerUserId} value={b.borrowerUserId}>
                  {b.fullName} (Límite {b.creditLimit ? formatARS(b.creditLimit) : 'Sin límite'})
                </option>
              ))}
            </select>
            {selectedBorrowerProfile && (
              <div style={{ fontSize: 12, marginTop: 4 }} className="text-muted">
                Score Presty: <strong className="mono text-emerald">{selectedBorrowerProfile.internalScore} ({selectedBorrowerProfile.riskBand})</strong>
              </div>
            )}
          </div>

          <div className="field">
            <label htmlFor="sim-principal">Capital (ARS)</label>
            <input
              id="sim-principal"
              type="number"
              className="input mono"
              value={principal}
              min={5000}
              step={5000}
              onChange={(e) => setPrincipal(Number(e.target.value))}
            />
          </div>

          <div className="field">
            <label htmlFor="sim-rate">Tasa mensual (%)</label>
            <input
              id="sim-rate"
              type="number"
              className="input mono"
              value={monthlyRatePct}
              min={0}
              max={40}
              step={0.5}
              onChange={(e) => setMonthlyRatePct(Number(e.target.value))}
            />
          </div>

          <div className="field">
            <label htmlFor="sim-type">Sistema de amortización</label>
            <select
              id="sim-type"
              className="select"
              value={interestType}
              onChange={(e) => setInterestType(e.target.value as InterestType)}
            >
              <option value="FRENCH_AMORTIZATION">FRENCH_AMORTIZATION (Francés)</option>
              <option value="FLAT_SIMPLE">FLAT_SIMPLE (Directo)</option>
            </select>
          </div>

          <div className="field">
            <label htmlFor="sim-freq">Frecuencia</label>
            <select
              id="sim-freq"
              className="select"
              value={frequency}
              onChange={(e) => setFrequency(e.target.value as PaymentFrequency)}
            >
              <option value="MONTHLY">MONTHLY (/1)</option>
              <option value="BIWEEKLY">BIWEEKLY (/2)</option>
              <option value="WEEKLY">WEEKLY (/4)</option>
            </select>
          </div>

          <div className="field">
            <label htmlFor="sim-count">Cuotas</label>
            <input
              id="sim-count"
              type="number"
              className="input mono"
              value={count}
              min={1}
              max={24}
              onChange={(e) => setCount(Number(e.target.value))}
            />
          </div>

          <div className="field">
            <label htmlFor="sim-date">Primer vencimiento</label>
            <input
              id="sim-date"
              type="date"
              className="input mono"
              value={firstDueDate}
              onChange={(e) => setFirstDueDate(e.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="sim-grace">Días de gracia</label>
            <input
              id="sim-grace"
              type="number"
              className="input mono"
              value={graceDays}
              min={0}
              max={15}
              onChange={(e) => setGraceDays(Number(e.target.value))}
            />
          </div>

          <div className="field">
            <label htmlFor="sim-late">Punitorio diario (%)</label>
            <input
              id="sim-late"
              type="number"
              className="input mono"
              value={dailyLateFeePct}
              min={0}
              max={5}
              step={0.25}
              onChange={(e) => setDailyLateFeePct(Number(e.target.value))}
            />
          </div>
        </div>

        <div className="surface-box kv-list">
          <div className="kv-row">
            <span className="text-muted">Tasa efectiva por período</span>
            <span className="mono">{(simulation.effectivePeriodRate * 100).toFixed(4)}%</span>
          </div>
          <div className="kv-row">
            <span className="text-muted">Cuota #1 estimada</span>
            <span className="mono" style={{ fontWeight: 700 }}>{formatARS(simulation.rows[0]?.totalDue || 0)}</span>
          </div>
          <div className="kv-row">
            <span className="text-muted">Interés total esperado</span>
            <span className="mono text-emerald" style={{ fontWeight: 600 }}>{formatARS(simulation.totalInterest)}</span>
          </div>
          <div className="kv-row">
            <span className="text-muted">Total a devolver</span>
            <span className="mono" style={{ fontWeight: 700 }}>{formatARS(simulation.totalAmount)}</span>
          </div>
        </div>

        <div className="table-scroll" style={{ border: '1px solid var(--outline-variant)', borderRadius: 10 }}>
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Venc.</th>
                <th className="text-right">Capital</th>
                <th className="text-right">Interés</th>
                <th className="text-right">Cuota</th>
              </tr>
            </thead>
            <tbody>
              {simulation.rows.map((r) => (
                <tr key={r.installmentNumber}>
                  <td className="mono">#{r.installmentNumber}</td>
                  <td className="mono">{r.dueDate}</td>
                  <td className="text-right mono">{formatARS(r.principalDue)}</td>
                  <td className="text-right mono">{formatARS(r.interestDue)}</td>
                  <td className="text-right mono" style={{ fontWeight: 600 }}>{formatARS(r.totalDue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Drawer>
    </AppShell>
  );
}
