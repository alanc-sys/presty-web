export type UserRole = 'BORROWER' | 'LENDER' | 'ADMIN';
export type LoanStatus = 'PENDING_APPROVAL' | 'ACTIVE' | 'DELINQUENT' | 'PAID_OFF' | 'REJECTED' | 'CANCELLED';
export type InstallmentStatus = 'PENDING' | 'PARTIAL' | 'PAID' | 'OVERDUE';
export type InterestType = 'FLAT_SIMPLE' | 'FRENCH_AMORTIZATION';
export type PaymentFrequency = 'WEEKLY' | 'BIWEEKLY' | 'MONTHLY';
export type PaymentStatus = 'PENDING_VERIFICATION' | 'CONFIRMED' | 'REJECTED' | 'REVERSED';
export type PaymentMethod = 'TRANSFER' | 'CASH' | 'OTHER';
export type BcraFetchStatus = 'SUCCESS' | 'NOT_FOUND' | 'UNAVAILABLE';
export type RelationshipStatus = 'PENDING_VERIFICATION' | 'ACTIVE' | 'REJECTED' | 'BLOCKED';
export type RelationshipOrigin = 'DIRECT' | 'INVITE_LINK' | 'BRIDGE';

export interface ProblemDetail {
  type?: string;
  title?: string;
  status: number;
  detail: string;
  errorCode?: string;
  payoffBalance?: number;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    email: string;
    fullName: string;
    role: UserRole;
    status: string;
  };
}

export interface PortfolioSummaryView {
  lenderId: string;
  currency: string;
  asOfDate: string;
  totalLoans: number;
  pendingApprovalLoans: number;
  activeLoans: number;
  delinquentLoans: number;
  paidOffLoans: number;
  rejectedLoans: number;
  cancelledLoans: number;
  totalPrincipalDeployed: number;
  totalPrincipalRecovered: number;
  totalPrincipalOutstanding: number;
  totalInterestExpected: number;
  totalInterestCollected: number;
  totalInterestOutstanding: number;
  totalLateFeesAccrued: number;
  totalLateFeesCollected: number;
  totalLateFeesWaived: number;
  totalLateFeesOutstanding: number;
  totalReceivableBalance: number;
  overdueAmount: number;
  overdueInstallmentsCount: number;
}

export interface UpcomingDueInstallmentView {
  installmentId: string;
  loanId: string;
  borrowerUserId: string;
  borrowerFullName: string;
  borrowerPhone: string;
  installmentNumber: number;
  dueDate: string;
  daysUntilDue: number;
  overdue: boolean;
  status: InstallmentStatus;
  remainingPrincipal: number;
  remainingInterest: number;
  remainingLateFee: number;
  totalRemaining: number;
}

export interface InstallmentView {
  id: string;
  loanId: string;
  installmentNumber: number;
  dueDate: string;
  principalDue: number;
  interestDue: number;
  lateFeeDue: number;
  principalPaid: number;
  interestPaid: number;
  lateFeePaid: number;
  lateFeeWaived: number;
  status: InstallmentStatus;
  paidLate: boolean;
}

export interface LedgerEntryView {
  id: string;
  loanId: string;
  entryType: string;
  amount: number;
  balanceAfter: number;
  notes: string;
  createdAt: string;
}

export interface LoanView {
  id: string;
  lenderId: string;
  borrowerUserId: string;
  currency: string;
  principalAmount: number;
  interestType: InterestType;
  monthlyInterestRate: number;
  frequency: PaymentFrequency;
  installmentCount: number;
  graceDays: number;
  dailyLateFeeRate: number;
  totalInterestExpected: number;
  totalAmountExpected: number;
  firstDueDate: string;
  disbursedAt: string;
  status: LoanStatus;
  installments: InstallmentView[];
  ledger: LedgerEntryView[];
}

export interface ReceiptAnalysisView {
  status: 'PENDING' | 'COMPLETED' | 'FAILED';
  extractedAmount: number | null;
  amountMatches: boolean | null;
  confidenceScore: number | null;
  extractedDestination: string | null;
  duplicateReferenceFlag: boolean;
}

export interface PaymentAllocation {
  installmentNumber: number;
  lateFee: number;
  interest: number;
  principal: number;
}

export interface PaymentView {
  id: string;
  loanId: string;
  borrowerUserId: string;
  amount: number;
  method: PaymentMethod;
  referenceCode: string;
  reportedAt: string;
  status: PaymentStatus;
  ocr?: ReceiptAnalysisView;
  allocations?: PaymentAllocation[];
}

export interface BcraReportView {
  cuitCuil: string | null;
  worstSituation: number | null;
  totalDebtThousands: number | null;
  bouncedChecksCount: number;
  entitiesCount: number;
  fetchStatus: BcraFetchStatus;
  errorMessage: string | null;
  cached: boolean;
}

export interface CreditProfileView {
  userId: string;
  fullName: string;
  internalScore: number;
  riskBand: 'EXCELLENT' | 'GOOD' | 'FAIR' | 'RISKY' | 'HIGH_RISK';
  baseScore: number;
  onTimeInstallmentsBonus: number;
  paidOffLoansBonus: number;
  lateInstallmentsPenalty: number;
  activeOverduePenalty: number;
  activeLenderBlocksPenalty: number;
  totalLoans: number;
  activeLoans: number;
  paidOffLoans: number;
  delinquentLoans: number;
  totalInstallmentsPaid: number;
  onTimeInstallmentsPaid: number;
  lateInstallmentsPaid: number;
  onTimePaymentRatio: number | null;
  activeOverdueInstallments: number;
  maxActiveOverdueDays: number;
  activeLenderBlocks: number;
  bcraReport: BcraReportView;
}

export interface LenderBorrowerView {
  borrowerUserId: string;
  fullName: string;
  email: string;
  phone: string;
  documentType: 'DNI' | 'CUIT' | 'CUIL' | 'PASSPORT';
  documentNumber: string;
  address: string;
  status: RelationshipStatus;
  origin: RelationshipOrigin;
  creditLimit: number | null;
  blocked: boolean;
  blockedReason: string | null;
  externalPaidOffLoans: number;
  externalOnTimePaid: number;
  externalLatePaid: number;
  bcra: BcraReportView;
}

export interface PublicLenderView {
  lenderId: string;
  displayName: string;
  description: string;
  indicativeRate: string;
  minCreditScore: number;
  allowedFrequencies: PaymentFrequency[];
  linked: boolean;
}
