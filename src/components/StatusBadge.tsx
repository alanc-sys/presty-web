const LABELS: Record<string, { cls: string; text: string }> = {
  ACTIVE: { cls: 'badge-emerald', text: 'Activo' },
  PAID_OFF: { cls: 'badge-neutral', text: 'Cancelado' },
  DELINQUENT: { cls: 'badge-error', text: 'En Mora' },
  PENDING_APPROVAL: { cls: 'badge-warning', text: 'Por Aprobar' },
  PENDING_VERIFICATION: { cls: 'badge-warning', text: 'Pendiente' },
  CONFIRMED: { cls: 'badge-emerald', text: 'Confirmado' },
  REJECTED: { cls: 'badge-error', text: 'Rechazado' },
  REVERSED: { cls: 'badge-neutral', text: 'Revertido LIFO' },
  BLOCKED: { cls: 'badge-error', text: 'Bloqueado' },
  PAID: { cls: 'badge-emerald', text: 'Pagada' },
  PARTIAL: { cls: 'badge-info', text: 'Parcial' },
  PENDING: { cls: 'badge-neutral', text: 'Pendiente' },
  OVERDUE: { cls: 'badge-error', text: 'Vencida' },
  EXCELLENT: { cls: 'badge-emerald', text: 'EXCELLENT' },
  GOOD: { cls: 'badge-emerald', text: 'GOOD' },
  FAIR: { cls: 'badge-info', text: 'FAIR' },
  RISKY: { cls: 'badge-warning', text: 'RISKY' },
  HIGH_RISK: { cls: 'badge-error', text: 'HIGH_RISK' }
};

export function StatusBadge({ status }: { status: string }) {
  const cfg = LABELS[status] || { cls: 'badge-neutral', text: status };
  return <span className={`badge ${cfg.cls}`}>{cfg.text}</span>;
}
