import type {
  CreditProfileView,
  InstallmentView,
  InterestType,
  LenderBorrowerView,
  LoanView,
  PaymentAllocation,
  PaymentFrequency,
  PortfolioSummaryView
} from '../types/presty';

export const TODAY_AR = '2026-12-02';

export function round2(n: number): number {
  return Math.round((Number(n) + Number.EPSILON) * 100) / 100;
}

export function formatARS(amount: number): string {
  return '$ ' + round2(amount).toLocaleString('es-AR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

export function installmentRemaining(inst: InstallmentView) {
  const lateFee = round2(inst.lateFeeDue - inst.lateFeePaid - inst.lateFeeWaived);
  const interest = round2(inst.interestDue - inst.interestPaid);
  const principal = round2(inst.principalDue - inst.principalPaid);
  return { lateFee, interest, principal, total: round2(lateFee + interest + principal) };
}

export function loanPayoffBalance(loan: LoanView): number {
  return round2(loan.installments.reduce((acc, i) => acc + installmentRemaining(i).total, 0));
}

export interface SimulatedRow {
  installmentNumber: number;
  dueDate: string;
  principalDue: number;
  interestDue: number;
  totalDue: number;
  remainingPrincipal: number;
}

export function simulateLoanSchedule(
  principal: number,
  monthlyRate: number,
  count: number,
  interestType: InterestType,
  frequency: PaymentFrequency,
  firstDueDate: string
): { effectivePeriodRate: number; totalInterest: number; totalAmount: number; rows: SimulatedRow[] } {
  const divisor = frequency === 'WEEKLY' ? 4 : frequency === 'BIWEEKLY' ? 2 : 1;
  const r = monthlyRate / divisor;
  const rows: SimulatedRow[] = [];
  let remaining = principal;
  let totalInterest = 0;

  const computeDueDate = (idx: number): string => {
    const d = new Date(firstDueDate + 'T12:00:00Z');
    if (frequency === 'WEEKLY') d.setUTCDate(d.getUTCDate() + idx * 7);
    else if (frequency === 'BIWEEKLY') d.setUTCDate(d.getUTCDate() + idx * 14);
    else d.setUTCMonth(d.getUTCMonth() + idx);
    return d.toISOString().slice(0, 10);
  };

  if (interestType === 'FLAT_SIMPLE') {
    const totalInt = round2(principal * r * count);
    const baseP = round2(principal / count);
    const baseI = round2(totalInt / count);
    let accP = 0;
    let accI = 0;

    for (let i = 1; i <= count; i++) {
      const p = i === count ? round2(principal - accP) : baseP;
      const intr = i === count ? round2(totalInt - accI) : baseI;
      accP = round2(accP + p);
      accI = round2(accI + intr);
      remaining = Math.max(0, round2(principal - accP));
      totalInterest = round2(totalInterest + intr);
      rows.push({
        installmentNumber: i,
        dueDate: computeDueDate(i - 1),
        principalDue: p,
        interestDue: intr,
        totalDue: round2(p + intr),
        remainingPrincipal: remaining
      });
    }
  } else {
    const factor = Math.pow(1 + r, count);
    const pmt = r === 0 ? round2(principal / count) : round2((principal * (r * factor)) / (factor - 1));
    for (let i = 1; i <= count; i++) {
      const intr = round2(remaining * r);
      const p = i === count ? round2(remaining) : round2(pmt - intr);
      remaining = Math.max(0, round2(remaining - p));
      totalInterest = round2(totalInterest + intr);
      rows.push({
        installmentNumber: i,
        dueDate: computeDueDate(i - 1),
        principalDue: p,
        interestDue: intr,
        totalDue: round2(p + intr),
        remainingPrincipal: remaining
      });
    }
  }

  return {
    effectivePeriodRate: r,
    totalInterest,
    totalAmount: round2(principal + totalInterest),
    rows
  };
}

export function computeCreditProfile(
  borrower: LenderBorrowerView,
  allLoans: LoanView[]
): CreditProfileView {
  const bLoans = allLoans.filter((l) => l.borrowerUserId === borrower.borrowerUserId);

  let paidOffLoans = borrower.externalPaidOffLoans;
  let activeLoans = 0;
  let delinquentLoans = 0;
  let onTimePaid = borrower.externalOnTimePaid;
  let latePaid = borrower.externalLatePaid;
  let activeOverdue = 0;
  let maxOverdueDays = 0;

  for (const loan of bLoans) {
    if (loan.status === 'PAID_OFF') paidOffLoans++;
    else if (loan.status === 'DELINQUENT') {
      activeLoans++;
      delinquentLoans++;
    } else if (loan.status === 'ACTIVE') {
      activeLoans++;
    }

    for (const inst of loan.installments) {
      if (inst.status === 'PAID') {
        if (inst.paidLate) latePaid++;
        else onTimePaid++;
      } else if (inst.status === 'OVERDUE') {
        activeOverdue++;
        const days = Math.max(
          0,
          Math.round((new Date(TODAY_AR).getTime() - new Date(inst.dueDate).getTime()) / 86400000)
        );
        if (days > maxOverdueDays) maxOverdueDays = days;
      }
    }
  }

  const activeBlocks = borrower.blocked ? 1 : 0;
  const baseScore = 500;
  const onTimeBonus = Math.min(onTimePaid * 15, 250);
  const paidOffBonus = Math.min(paidOffLoans * 40, 250);
  const latePenalty = -(latePaid * 20);
  const overdueDaysPenalty = activeOverdue > 0 ? Math.min(maxOverdueDays * 2, 100) : 0;
  const activeOverduePenalty = -(activeOverdue * 35 + overdueDaysPenalty);
  const activeBlocksPenalty = -(activeBlocks * 150);

  const internalScore = Math.max(
    0,
    Math.min(
      1000,
      baseScore + onTimeBonus + paidOffBonus + latePenalty + activeOverduePenalty + activeBlocksPenalty
    )
  );

  let riskBand: CreditProfileView['riskBand'] = 'HIGH_RISK';
  if (internalScore >= 800) riskBand = 'EXCELLENT';
  else if (internalScore >= 650) riskBand = 'GOOD';
  else if (internalScore >= 500) riskBand = 'FAIR';
  else if (internalScore >= 300) riskBand = 'RISKY';

  const totalPaid = onTimePaid + latePaid;

  return {
    userId: borrower.borrowerUserId,
    fullName: borrower.fullName,
    internalScore,
    riskBand,
    baseScore,
    onTimeInstallmentsBonus: onTimeBonus,
    paidOffLoansBonus: paidOffBonus,
    lateInstallmentsPenalty: latePenalty,
    activeOverduePenalty,
    activeLenderBlocksPenalty: activeBlocksPenalty,
    totalLoans: bLoans.length + borrower.externalPaidOffLoans,
    activeLoans,
    paidOffLoans,
    delinquentLoans,
    totalInstallmentsPaid: totalPaid,
    onTimeInstallmentsPaid: onTimePaid,
    lateInstallmentsPaid: latePaid,
    onTimePaymentRatio: totalPaid === 0 ? null : round2((onTimePaid / totalPaid) * 10000) / 10000,
    activeOverdueInstallments: activeOverdue,
    maxActiveOverdueDays: maxOverdueDays,
    activeLenderBlocks: activeBlocks,
    bcraReport: borrower.bcra
  };
}

export function computePortfolioSummary(lenderId: string, loans: LoanView[]): PortfolioSummaryView {
  let principalDeployed = 0;
  let principalRecovered = 0;
  let interestExpected = 0;
  let interestCollected = 0;
  let lateAccrued = 0;
  let lateCollected = 0;
  let lateWaived = 0;
  let overdueAmount = 0;
  let overdueInstallmentsCount = 0;

  let pendingApprovalLoans = 0;
  let activeLoans = 0;
  let delinquentLoans = 0;
  let paidOffLoans = 0;
  let rejectedLoans = 0;
  let cancelledLoans = 0;

  for (const loan of loans) {
    if (loan.status === 'PENDING_APPROVAL') pendingApprovalLoans++;
    else if (loan.status === 'ACTIVE') activeLoans++;
    else if (loan.status === 'DELINQUENT') delinquentLoans++;
    else if (loan.status === 'PAID_OFF') paidOffLoans++;
    else if (loan.status === 'REJECTED') rejectedLoans++;
    else if (loan.status === 'CANCELLED') cancelledLoans++;

    for (const e of loan.ledger) {
      if (e.entryType === 'DISBURSEMENT') principalDeployed += e.amount;
      if (e.entryType === 'PAYMENT_PRINCIPAL' || e.entryType === 'REVERSAL_PRINCIPAL') principalRecovered -= e.amount;
      if (e.entryType === 'INTEREST_SCHEDULED') interestExpected += e.amount;
      if (e.entryType === 'PAYMENT_INTEREST' || e.entryType === 'REVERSAL_INTEREST') interestCollected -= e.amount;
      if (e.entryType === 'LATE_FEE_ACCRUED') lateAccrued += e.amount;
      if (e.entryType === 'PAYMENT_LATE_FEE' || e.entryType === 'REVERSAL_LATE_FEE') lateCollected -= e.amount;
      if (e.entryType === 'LATE_FEE_WAIVED') lateWaived -= e.amount;
    }

    if (loan.status === 'ACTIVE' || loan.status === 'DELINQUENT') {
      for (const inst of loan.installments) {
        if (inst.status === 'OVERDUE') {
          overdueInstallmentsCount++;
          overdueAmount += installmentRemaining(inst).total;
        }
      }
    }
  }

  const totalPrincipalOutstanding = round2(principalDeployed - principalRecovered);
  const totalInterestOutstanding = round2(interestExpected - interestCollected);
  const totalLateFeesOutstanding = round2(lateAccrued - lateCollected - lateWaived);

  return {
    lenderId,
    currency: 'ARS',
    asOfDate: TODAY_AR,
    totalLoans: loans.length,
    pendingApprovalLoans,
    activeLoans,
    delinquentLoans,
    paidOffLoans,
    rejectedLoans,
    cancelledLoans,
    totalPrincipalDeployed: round2(principalDeployed),
    totalPrincipalRecovered: round2(principalRecovered),
    totalPrincipalOutstanding,
    totalInterestExpected: round2(interestExpected),
    totalInterestCollected: round2(interestCollected),
    totalInterestOutstanding,
    totalLateFeesAccrued: round2(lateAccrued),
    totalLateFeesCollected: round2(lateCollected),
    totalLateFeesWaived: round2(lateWaived),
    totalLateFeesOutstanding,
    totalReceivableBalance: round2(
      totalPrincipalOutstanding + totalInterestOutstanding + totalLateFeesOutstanding
    ),
    overdueAmount: round2(overdueAmount),
    overdueInstallmentsCount
  };
}

export function applyWaterfallToLoan(
  loan: LoanView,
  amount: number,
  paymentId: string
): { error?: string; payoffBalance?: number; updatedLoan?: LoanView; allocations?: PaymentAllocation[] } {
  const payoff = loanPayoffBalance(loan);
  if (amount > payoff + 0.001) {
    return {
      error: `OVERPAYMENT_NOT_ALLOWED: el monto (${formatARS(amount)}) supera el saldo cancelatorio exacto (${formatARS(payoff)}).`,
      payoffBalance: payoff
    };
  }

  const nextLoan: LoanView = {
    ...loan,
    installments: loan.installments.map((i) => ({ ...i })),
    ledger: [...loan.ledger]
  };

  let left = round2(amount);
  const allocations: PaymentAllocation[] = [];
  let bal = nextLoan.ledger.length ? nextLoan.ledger[nextLoan.ledger.length - 1].balanceAfter : 0;

  for (const inst of nextLoan.installments) {
    if (left <= 0) break;
    const rem = installmentRemaining(inst);
    if (rem.total <= 0) continue;

    const lateFee = Math.min(left, rem.lateFee);
    left = round2(left - lateFee);
    const interest = Math.min(left, rem.interest);
    left = round2(left - interest);
    const principal = Math.min(left, rem.principal);
    left = round2(left - principal);

    inst.lateFeePaid = round2(inst.lateFeePaid + lateFee);
    inst.interestPaid = round2(inst.interestPaid + interest);
    inst.principalPaid = round2(inst.principalPaid + principal);

    const after = installmentRemaining(inst).total;
    if (after === 0) {
      inst.status = 'PAID';
      inst.paidLate = TODAY_AR > inst.dueDate;
    } else if (lateFee + interest + principal > 0 && inst.status !== 'OVERDUE') {
      inst.status = 'PARTIAL';
    }

    if (lateFee > 0) {
      bal = round2(bal - lateFee);
      nextLoan.ledger.push({
        id: 'LE-' + Math.floor(Math.random() * 9000 + 1000),
        loanId: nextLoan.id,
        entryType: 'PAYMENT_LATE_FEE',
        amount: -lateFee,
        balanceAfter: bal,
        notes: `Pago ${paymentId} · Cuota #${inst.installmentNumber}`,
        createdAt: TODAY_AR
      });
    }
    if (interest > 0) {
      bal = round2(bal - interest);
      nextLoan.ledger.push({
        id: 'LE-' + Math.floor(Math.random() * 9000 + 1000),
        loanId: nextLoan.id,
        entryType: 'PAYMENT_INTEREST',
        amount: -interest,
        balanceAfter: bal,
        notes: `Pago ${paymentId} · Cuota #${inst.installmentNumber}`,
        createdAt: TODAY_AR
      });
    }
    if (principal > 0) {
      bal = round2(bal - principal);
      nextLoan.ledger.push({
        id: 'LE-' + Math.floor(Math.random() * 9000 + 1000),
        loanId: nextLoan.id,
        entryType: 'PAYMENT_PRINCIPAL',
        amount: -principal,
        balanceAfter: bal,
        notes: `Pago ${paymentId} · Cuota #${inst.installmentNumber}`,
        createdAt: TODAY_AR
      });
    }

    allocations.push({ installmentNumber: inst.installmentNumber, lateFee, interest, principal });
  }

  const newPayoff = loanPayoffBalance(nextLoan);
  if (newPayoff === 0) nextLoan.status = 'PAID_OFF';
  else if (nextLoan.installments.some((i) => i.status === 'OVERDUE')) nextLoan.status = 'DELINQUENT';
  else nextLoan.status = 'ACTIVE';

  return { updatedLoan: nextLoan, allocations };
}
