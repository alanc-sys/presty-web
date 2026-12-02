import { apiRequest } from './httpClient';
import type {
  AuthResponse,
  CreditProfileView,
  InstallmentView,
  InterestType,
  LedgerEntryView,
  LoanStatus,
  PaymentFrequency,
  PaymentMethod,
  PortfolioSummaryView,
  RelationshipOrigin,
  RelationshipStatus,
  UpcomingDueInstallmentView
} from '../types/presty';

export interface BackendLoanView {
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
  disbursedAt: string | null;
  status: LoanStatus;
}

export interface BackendLenderBorrowerView {
  id: string;
  lenderId: string;
  borrowerUserId: string;
  status: RelationshipStatus;
  origin: RelationshipOrigin;
  creditLimit: number | null;
  blockedReason: string | null;
  borrowerProfile: {
    userId: string;
    email: string;
    fullName: string;
    documentType: 'DNI' | 'CUIT' | 'CUIL' | 'PASSPORT' | null;
    documentNumber: string | null;
    phone: string | null;
    address: string | null;
  } | null;
}

export interface BackendPublicLenderItem {
  lenderId: string;
  displayName: string;
  description: string | null;
  defaultInterestType: InterestType;
  defaultMonthlyInterestRate: number;
  allowedFrequencies: PaymentFrequency[];
  minCreditScore: number | null;
}

export const prestyApi = {
  // Identity
  login: (email: string, password: string) =>
    apiRequest<AuthResponse>('/api/v1/auth/login', {
      method: 'POST',
      body: { email, password },
      skipAuth: true
    }),

  register: (email: string, password: string, fullName: string) =>
    apiRequest<AuthResponse>('/api/v1/auth/register', {
      method: 'POST',
      body: { email, password, fullName },
      skipAuth: true
    }),

  // Portfolio (read-only)
  getPortfolioSummary: () => apiRequest<PortfolioSummaryView>('/api/v1/portfolio/summary'),

  getUpcomingDue: (days = 45) =>
    apiRequest<UpcomingDueInstallmentView[]>(`/api/v1/portfolio/upcoming-due?days=${days}`),

  // Loans
  listLoans: (scope?: 'lender' | 'borrower') =>
    apiRequest<BackendLoanView[]>(scope ? `/api/v1/loans?scope=${scope}` : '/api/v1/loans'),

  getLoanInstallments: (loanId: string) =>
    apiRequest<InstallmentView[]>(`/api/v1/loans/${loanId}/installments`),

  getLoanLedger: (loanId: string) =>
    apiRequest<LedgerEntryView[]>(`/api/v1/loans/${loanId}/ledger`),

  createDirectLoan: (payload: {
    borrowerUserId: string;
    principalAmount: number;
    interestType: InterestType;
    monthlyInterestRate: number;
    frequency: PaymentFrequency;
    installmentCount: number;
    firstDueDate: string;
    graceDays: number;
    dailyLateFeeRate: number;
  }) =>
    apiRequest<BackendLoanView>('/api/v1/loans', {
      method: 'POST',
      body: payload,
      idempotentPrefix: 'loan'
    }),

  // Payments
  recordDirectPayment: (
    loanId: string,
    payload: { amount: number; method: PaymentMethod; referenceCode: string; paymentDate: string }
  ) =>
    apiRequest(`/api/v1/loans/${loanId}/payments`, {
      method: 'POST',
      body: payload,
      idempotentPrefix: 'pay'
    }),

  reportPayment: (
    loanId: string,
    payload: { amount: number; method: PaymentMethod; referenceCode: string; receiptFileKey?: string }
  ) => apiRequest(`/api/v1/loans/${loanId}/payments/report`, { method: 'POST', body: payload }),

  confirmPayment: (paymentId: string) =>
    apiRequest(`/api/v1/payments/${paymentId}/confirm`, {
      method: 'POST',
      idempotentPrefix: 'confirm'
    }),

  rejectPayment: (paymentId: string, reason: string) =>
    apiRequest(`/api/v1/payments/${paymentId}/reject`, {
      method: 'POST',
      body: { reason }
    }),

  reversePaymentLifo: (paymentId: string, reason: string) =>
    apiRequest(`/api/v1/payments/${paymentId}/reverse`, {
      method: 'POST',
      body: { reason },
      idempotentPrefix: 'reverse'
    }),

  // Credit Profile
  getOwnCreditProfile: () => apiRequest<CreditProfileView>('/api/v1/credit-profiles/me'),

  getBorrowerCreditProfile: (userId: string) =>
    apiRequest<CreditProfileView>(`/api/v1/credit-profiles/${userId}`),

  // Lender Borrowers & Bridge
  listLenderBorrowers: () => apiRequest<BackendLenderBorrowerView[]>('/api/v1/lender/borrowers'),

  verifyBorrower: (userId: string, creditLimit: number) =>
    apiRequest(`/api/v1/lender/borrowers/${userId}/verify`, {
      method: 'POST',
      body: { creditLimit }
    }),

  patchBorrower: (userId: string, payload: { blocked?: boolean; blockedReason?: string | null }) =>
    apiRequest(`/api/v1/lender/borrowers/${userId}`, {
      method: 'PATCH',
      body: payload
    }),

  listBridgeDirectory: () => apiRequest<BackendPublicLenderItem[]>('/api/v1/lenders/directory'),

  requestBridgeVerification: (lenderId: string) =>
    apiRequest(`/api/v1/lenders/${lenderId}/verification-requests`, { method: 'POST' }),

  joinByInviteCode: (inviteCode: string) =>
    apiRequest('/api/v1/lenders/join-by-code', {
      method: 'POST',
      body: { inviteCode }
    })
};
