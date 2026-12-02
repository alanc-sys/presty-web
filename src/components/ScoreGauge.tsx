import type { CreditProfileView } from '../types/presty';
import { formatARS } from '../lib/engines';

export function ScoreGauge({ profile }: { profile: CreditProfileView }) {
  const arcLen = 314.16;
  const offset = (arcLen * (1 - profile.internalScore / 1000)).toFixed(1);
  const stroke =
    profile.internalScore >= 650
      ? '#006c49'
      : profile.internalScore >= 500
        ? '#1d4ed8'
        : profile.internalScore >= 300
          ? '#b45309'
          : '#ba1a1a';

  const fmtDelta = (v: number) => (v > 0 ? `+${v}` : String(v));

  return (
    <div>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 16 }}>
        <svg viewBox="0 0 240 138" style={{ width: 224, maxWidth: '100%' }} aria-label="Puntaje Interno Presty">
          <path d="M 24 120 A 96 96 0 0 1 216 120" fill="none" stroke="#dce9ff" strokeWidth="16" strokeLinecap="round" />
          <path
            d="M 24 120 A 96 96 0 0 1 216 120"
            fill="none"
            stroke={stroke}
            strokeWidth="16"
            strokeLinecap="round"
            strokeDasharray={arcLen}
            strokeDashoffset={offset}
          />
          <text x="120" y="96" textAnchor="middle" fontSize="34" fontWeight="700" fill="#0b1c30" fontFamily="Plus Jakarta Sans, sans-serif">
            {profile.internalScore}
          </text>
          <text x="120" y="118" textAnchor="middle" fontSize="12" fontWeight="700" fill={stroke}>
            {profile.riskBand}
          </text>
        </svg>
      </div>

      <div className="kv-list">
        <div className="kv-row">
          <span className="text-muted">Base inicial</span>
          <span className="mono">{profile.baseScore}</span>
        </div>
        <div className="kv-row">
          <span className="text-muted">Cuotas pagadas a término ({profile.onTimeInstallmentsPaid} × +15, tope +250)</span>
          <span className="mono text-emerald">{fmtDelta(profile.onTimeInstallmentsBonus)}</span>
        </div>
        <div className="kv-row">
          <span className="text-muted">Préstamos cancelados ({profile.paidOffLoans} × +40, tope +250)</span>
          <span className="mono text-emerald">{fmtDelta(profile.paidOffLoansBonus)}</span>
        </div>
        <div className="kv-row">
          <span className="text-muted">Cuotas pagadas con atraso ({profile.lateInstallmentsPaid} × -20)</span>
          <span className="mono text-warning">{fmtDelta(profile.lateInstallmentsPenalty)}</span>
        </div>
        <div className="kv-row">
          <span className="text-muted">
            Mora activa ({profile.activeOverdueInstallments} cuota · {profile.maxActiveOverdueDays}d máx.)
          </span>
          <span className="mono text-error">{fmtDelta(profile.activeOverduePenalty)}</span>
        </div>
        <div className="kv-row">
          <span className="text-muted">Bloqueos por prestamistas ({profile.activeLenderBlocks} × -150)</span>
          <span className="mono text-error">{fmtDelta(profile.activeLenderBlocksPenalty)}</span>
        </div>
        <div className="kv-row">
          <span className="text-muted">Ratio de pago a término</span>
          <span className="mono" style={{ fontWeight: 700 }}>
            {profile.onTimePaymentRatio === null
              ? 'Sin historial'
              : `${(profile.onTimePaymentRatio * 100).toFixed(1)}%`}
          </span>
        </div>
      </div>
    </div>
  );
}

export function BcraCard({ profile }: { profile: CreditProfileView }) {
  const b = profile.bcraReport;
  if (b.fetchStatus === 'SUCCESS') {
    return (
      <div className="surface-box kv-list">
        <div className="kv-row">
          <span className="text-muted">Estado consulta</span>
          <span className="badge badge-emerald">SUCCESS {b.cached ? '(caché 24h)' : ''}</span>
        </div>
        <div className="kv-row">
          <span className="text-muted">CUIT / CUIL</span>
          <span className="mono">{b.cuitCuil}</span>
        </div>
        <div className="kv-row">
          <span className="text-muted">Peor situación BCRA</span>
          <span className="mono" style={{ fontWeight: 700 }}>Situación {b.worstSituation}</span>
        </div>
        <div className="kv-row">
          <span className="text-muted">Deuda informada (miles ARS)</span>
          <span className="mono">{b.totalDebtThousands !== null ? formatARS(b.totalDebtThousands) : '—'}</span>
        </div>
        <div className="kv-row">
          <span className="text-muted">Entidades / Cheques rechazados</span>
          <span className="mono">{b.entitiesCount} / {b.bouncedChecksCount}</span>
        </div>
      </div>
    );
  }
  return (
    <div className="alert alert-warning">
      <strong>Consulta BCRA sin datos:</strong> {b.errorMessage || 'El servicio externo no se encuentra disponible en este momento.'} Tu puntaje interno Presty ({profile.internalScore}) sigue disponible y no se ve afectado.
    </div>
  );
}
