import { apiRequest } from './httpClient';
import type {
  AuthResponse,
  CreditProfileView,
  InterestType,
  PaymentFrequency,
  PaymentMethod,
  PortfolioSummaryView,
  UpcomingDueInstallmentView
} from '../types/presty';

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

  getUpcomingDue: (days = 30) =>
    apiRequest<UpcomingDueInstallmentView[]>(`/api/v1/portfolio/upcoming-due?days=${days}`),

  // Loans
  simulateLoan: (payload: {
    principalAmount: number;
    interestType: InterestType;
    monthlyInterestRate: number;
    frequency: PaymentFrequency;
    installmentCount: number;
    firstDueDate: string;
  }) => apiRequest('/api/v1/loans/simulate', { method: 'POST', body: payload }),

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
    apiRequest('/api/v1/loans', {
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

  // Bridge & Lender
  joinByInviteCode: (inviteCode: string) =>
    apiRequest('/api/v1/lenders/join-by-code', {
      method: 'POST',
      body: { inviteCode }
    })
};
