import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  TODAY_AR,
  applyWaterfallToLoan,
  computeCreditProfile,
  computePortfolioSummary,
  formatARS,
  round2,
  simulateLoanSchedule
} from '../lib/engines';
import { clearAuthTokens, getAccessToken, setAuthTokens } from '../api/httpClient';
import { prestyApi } from '../api/prestyApi';
import type {
  CreditProfileView,
  InterestType,
  LenderBorrowerView,
  LoanView,
  PaymentFrequency,
  PaymentMethod,
  PaymentView,
  PortfolioSummaryView,
  PublicLenderView,
  UserRole
} from '../types/presty';

export interface ToastMessage {
  id: string;
  text: string;
  meta?: string;
}

interface AppContextValue {
  demoMode: boolean;
  setDemoMode: (v: boolean) => void;
  role: UserRole;
  setRole: (role: UserRole) => void;
  authenticated: boolean;
  loadingLive: boolean;
  actorName: string;
  actorSubtitle: string;
  lenderInviteCode: string;
  activeBorrowerId: string;
  borrowers: LenderBorrowerView[];
  loans: LoanView[];
  payments: PaymentView[];
  publicLenders: PublicLenderView[];
  portfolioSummary: PortfolioSummaryView;
  toasts: ToastMessage[];
  notify: (text: string, meta?: string) => void;
  refreshLiveData: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, fullName: string, requestedRole: 'BORROWER' | 'LENDER') => Promise<void>;
  enterDemo: (role: 'LENDER' | 'BORROWER') => void;
  logout: () => void;
  createLoan: (input: {
    borrowerUserId: string;
    principalAmount: number;
    interestType: InterestType;
    monthlyInterestRate: number;
    frequency: PaymentFrequency;
    installmentCount: number;
    firstDueDate: string;
    graceDays: number;
    dailyLateFeeRate: number;
  }) => void;
  recordDirectPayment: (loanId: string, amount: number, method: PaymentMethod, referenceCode: string) => string | null;
  reportPayment: (loanId: string, amount: number, referenceCode: string) => void;
  confirmPayment: (paymentId: string) => string | null;
  rejectPayment: (paymentId: string) => void;
  reversePaymentLifo: (paymentId: string) => void;
  verifyBorrower: (borrowerUserId: string) => void;
  toggleBlockBorrower: (borrowerUserId: string) => void;
  requestBridgeVerification: (lenderId: string) => void;
  joinByInviteCode: (code: string) => void;
  getCreditProfile: (borrowerUserId: string) => CreditProfileView;
}

const INITIAL_BORROWERS: LenderBorrowerView[] = [
  {
    borrowerUserId: 'usr-maria',
    fullName: 'María Gómez',
    email: 'maria.gomez@mail.ar',
    phone: '+54 9 11 4444-5555',
    documentType: 'CUIL',
    documentNumber: '27-35111222-4',
    address: 'Av. Santa Fe 1540, CABA',
    status: 'ACTIVE',
    origin: 'DIRECT',
    creditLimit: 500000,
    blocked: false,
    blockedReason: null,
    externalPaidOffLoans: 1,
    externalOnTimePaid: 4,
    externalLatePaid: 0,
    bcra: {
      cuitCuil: '27-35111222-4',
      worstSituation: 1,
      totalDebtThousands: 180.5,
      bouncedChecksCount: 0,
      entitiesCount: 2,
      fetchStatus: 'SUCCESS',
      errorMessage: null,
      cached: true
    }
  },
  {
    borrowerUserId: 'usr-lucas',
    fullName: 'Lucas Fernández',
    email: 'lucas.f@mail.ar',
    phone: '+54 9 11 6123-9800',
    documentType: 'CUIL',
    documentNumber: '20-38901234-9',
    address: 'Calle 48 820, La Plata',
    status: 'ACTIVE',
    origin: 'INVITE_LINK',
    creditLimit: 300000,
    blocked: false,
    blockedReason: null,
    externalPaidOffLoans: 0,
    externalOnTimePaid: 2,
    externalLatePaid: 1,
    bcra: {
      cuitCuil: '20-38901234-9',
      worstSituation: 2,
      totalDebtThousands: 450.0,
      bouncedChecksCount: 1,
      entitiesCount: 3,
      fetchStatus: 'SUCCESS',
      errorMessage: null,
      cached: true
    }
  },
  {
    borrowerUserId: 'usr-sofia',
    fullName: 'Sofía Pereyra',
    email: 'sofia.pereyra@mail.ar',
    phone: '+54 9 351 502-1190',
    documentType: 'DNI',
    documentNumber: '40.812.334',
    address: 'Bv. San Juan 410, Córdoba',
    status: 'PENDING_VERIFICATION',
    origin: 'BRIDGE',
    creditLimit: null,
    blocked: false,
    blockedReason: null,
    externalPaidOffLoans: 2,
    externalOnTimePaid: 8,
    externalLatePaid: 0,
    bcra: {
      cuitCuil: null,
      worstSituation: null,
      totalDebtThousands: null,
      bouncedChecksCount: 0,
      entitiesCount: 0,
      fetchStatus: 'NOT_FOUND',
      errorMessage: 'Sin CUIT/CUIL registrado para consulta BCRA',
      cached: false
    }
  }
];

const INITIAL_LOANS: LoanView[] = [
  {
    id: 'LN-1042',
    lenderId: 'lnd-alfa',
    borrowerUserId: 'usr-maria',
    currency: 'ARS',
    principalAmount: 200000,
    interestType: 'FRENCH_AMORTIZATION',
    monthlyInterestRate: 0.08,
    frequency: 'MONTHLY',
    installmentCount: 3,
    graceDays: 2,
    dailyLateFeeRate: 0.01,
    totalInterestExpected: 32820.1,
    totalAmountExpected: 232820.1,
    firstDueDate: '2026-11-05',
    disbursedAt: '2026-10-05',
    status: 'ACTIVE',
    installments: [
      { id: 'inst-1042-1', loanId: 'LN-1042', installmentNumber: 1, dueDate: '2026-11-05', principalDue: 61606.7, interestDue: 16000, lateFeeDue: 0, principalPaid: 61606.7, interestPaid: 16000, lateFeePaid: 0, lateFeeWaived: 0, status: 'PAID', paidLate: false },
      { id: 'inst-1042-2', loanId: 'LN-1042', installmentNumber: 2, dueDate: '2026-12-05', principalDue: 66535.24, interestDue: 11071.46, lateFeeDue: 0, principalPaid: 0, interestPaid: 0, lateFeePaid: 0, lateFeeWaived: 0, status: 'PENDING', paidLate: false },
      { id: 'inst-1042-3', loanId: 'LN-1042', installmentNumber: 3, dueDate: '2027-01-05', principalDue: 71858.06, interestDue: 5748.64, lateFeeDue: 0, principalPaid: 0, interestPaid: 0, lateFeePaid: 0, lateFeeWaived: 0, status: 'PENDING', paidLate: false }
    ],
    ledger: [
      { id: 'LE-01', loanId: 'LN-1042', entryType: 'DISBURSEMENT', amount: 200000, balanceAfter: 200000, notes: 'Desembolso LN-1042', createdAt: '2026-10-05' },
      { id: 'LE-02', loanId: 'LN-1042', entryType: 'INTEREST_SCHEDULED', amount: 32820.1, balanceAfter: 232820.1, notes: 'Interés sistema francés (3 cuotas)', createdAt: '2026-10-05' },
      { id: 'LE-03', loanId: 'LN-1042', entryType: 'PAYMENT_INTEREST', amount: -16000, balanceAfter: 216820.1, notes: 'Pago PAY-880 · Cuota #1', createdAt: '2026-11-04' },
      { id: 'LE-04', loanId: 'LN-1042', entryType: 'PAYMENT_PRINCIPAL', amount: -61606.7, balanceAfter: 155213.4, notes: 'Pago PAY-880 · Cuota #1', createdAt: '2026-11-04' }
    ]
  },
  {
    id: 'LN-1039',
    lenderId: 'lnd-alfa',
    borrowerUserId: 'usr-lucas',
    currency: 'ARS',
    principalAmount: 100000,
    interestType: 'FLAT_SIMPLE',
    monthlyInterestRate: 0.1,
    frequency: 'MONTHLY',
    installmentCount: 2,
    graceDays: 2,
    dailyLateFeeRate: 0.01,
    totalInterestExpected: 20000,
    totalAmountExpected: 120000,
    firstDueDate: '2026-11-25',
    disbursedAt: '2026-10-25',
    status: 'DELINQUENT',
    installments: [
      { id: 'inst-1039-1', loanId: 'LN-1039', installmentNumber: 1, dueDate: '2026-11-25', principalDue: 50000, interestDue: 10000, lateFeeDue: 1800, principalPaid: 0, interestPaid: 0, lateFeePaid: 0, lateFeeWaived: 0, status: 'OVERDUE', paidLate: false },
      { id: 'inst-1039-2', loanId: 'LN-1039', installmentNumber: 2, dueDate: '2026-12-25', principalDue: 50000, interestDue: 10000, lateFeeDue: 0, principalPaid: 0, interestPaid: 0, lateFeePaid: 0, lateFeeWaived: 0, status: 'PENDING', paidLate: false }
    ],
    ledger: [
      { id: 'LE-10', loanId: 'LN-1039', entryType: 'DISBURSEMENT', amount: 100000, balanceAfter: 100000, notes: 'Desembolso LN-1039', createdAt: '2026-10-25' },
      { id: 'LE-11', loanId: 'LN-1039', entryType: 'INTEREST_SCHEDULED', amount: 20000, balanceAfter: 120000, notes: 'Interés directo 10% mensual', createdAt: '2026-10-25' },
      { id: 'LE-12', loanId: 'LN-1039', entryType: 'LATE_FEE_ACCRUED', amount: 1800, balanceAfter: 121800, notes: 'Punitorios devengados (3 días post-gracia)', createdAt: '2026-12-01' }
    ]
  },
  {
    id: 'LN-1018',
    lenderId: 'lnd-alfa',
    borrowerUserId: 'usr-maria',
    currency: 'ARS',
    principalAmount: 120000,
    interestType: 'FLAT_SIMPLE',
    monthlyInterestRate: 0.08,
    frequency: 'MONTHLY',
    installmentCount: 2,
    graceDays: 2,
    dailyLateFeeRate: 0.01,
    totalInterestExpected: 19200,
    totalAmountExpected: 139200,
    firstDueDate: '2026-08-10',
    disbursedAt: '2026-07-10',
    status: 'PAID_OFF',
    installments: [
      { id: 'inst-1018-1', loanId: 'LN-1018', installmentNumber: 1, dueDate: '2026-08-10', principalDue: 60000, interestDue: 9600, lateFeeDue: 0, principalPaid: 60000, interestPaid: 9600, lateFeePaid: 0, lateFeeWaived: 0, status: 'PAID', paidLate: false },
      { id: 'inst-1018-2', loanId: 'LN-1018', installmentNumber: 2, dueDate: '2026-09-10', principalDue: 60000, interestDue: 9600, lateFeeDue: 0, principalPaid: 60000, interestPaid: 9600, lateFeePaid: 0, lateFeeWaived: 0, status: 'PAID', paidLate: false }
    ],
    ledger: [
      { id: 'LE-20', loanId: 'LN-1018', entryType: 'DISBURSEMENT', amount: 120000, balanceAfter: 120000, notes: 'Desembolso LN-1018', createdAt: '2026-07-10' },
      { id: 'LE-21', loanId: 'LN-1018', entryType: 'INTEREST_SCHEDULED', amount: 19200, balanceAfter: 139200, notes: 'Interés directo 8% mensual', createdAt: '2026-07-10' },
      { id: 'LE-22', loanId: 'LN-1018', entryType: 'PAYMENT_INTEREST', amount: -19200, balanceAfter: 120000, notes: 'Cancelación total interés', createdAt: '2026-09-09' },
      { id: 'LE-23', loanId: 'LN-1018', entryType: 'PAYMENT_PRINCIPAL', amount: -120000, balanceAfter: 0, notes: 'Cancelación total capital', createdAt: '2026-09-09' }
    ]
  }
];

const INITIAL_PAYMENTS: PaymentView[] = [
  {
    id: 'PAY-904',
    loanId: 'LN-1042',
    borrowerUserId: 'usr-maria',
    amount: 77606.7,
    method: 'TRANSFER',
    referenceCode: 'MP-99482104',
    reportedAt: '2026-12-02 09:14',
    status: 'PENDING_VERIFICATION',
    ocr: { status: 'COMPLETED', extractedAmount: 77606.7, amountMatches: true, confidenceScore: 0.97, extractedDestination: 'CVU Financiera Alfa', duplicateReferenceFlag: false }
  },
  {
    id: 'PAY-901',
    loanId: 'LN-1039',
    borrowerUserId: 'usr-lucas',
    amount: 30000,
    method: 'TRANSFER',
    referenceCode: 'GAL-440129',
    reportedAt: '2026-12-02 08:40',
    status: 'PENDING_VERIFICATION',
    ocr: { status: 'COMPLETED', extractedAmount: 30000, amountMatches: true, confidenceScore: 0.94, extractedDestination: 'Alias ALFA.CREDITOS', duplicateReferenceFlag: false }
  },
  {
    id: 'PAY-880',
    loanId: 'LN-1042',
    borrowerUserId: 'usr-maria',
    amount: 77606.7,
    method: 'TRANSFER',
    referenceCode: 'MP-88120933',
    reportedAt: '2026-11-04 16:22',
    status: 'CONFIRMED',
    ocr: { status: 'COMPLETED', extractedAmount: 77606.7, amountMatches: true, confidenceScore: 0.99, extractedDestination: 'CVU Financiera Alfa', duplicateReferenceFlag: false },
    allocations: [{ installmentNumber: 1, lateFee: 0, interest: 16000, principal: 61606.7 }]
  }
];

const INITIAL_PUBLIC_LENDERS: PublicLenderView[] = [
  { lenderId: 'lnd-alfa', displayName: 'Financiera Alfa', description: 'Préstamos personales transparentes con acreditación en el día y cronograma congelado.', indicativeRate: '8% – 10% mensual', minCreditScore: 520, allowedFrequencies: ['MONTHLY', 'BIWEEKLY'], linked: true },
  { lenderId: 'lnd-sur', displayName: 'Crédito Sur Capital', description: 'Líneas en pesos argentinos para relación de dependencia y monotributistas.', indicativeRate: '9.5% mensual', minCreditScore: 600, allowedFrequencies: ['MONTHLY'], linked: false },
  { lenderId: 'lnd-puente', displayName: 'Puente Federal', description: 'Cuotas semanales y quincenales con evaluación crediticia ágil.', indicativeRate: '11% mensual', minCreditScore: 480, allowedFrequencies: ['WEEKLY', 'BIWEEKLY', 'MONTHLY'], linked: false }
];

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [demoMode, setDemoMode] = useState<boolean>(
    (import.meta.env.VITE_DEMO_MODE as string | undefined) !== 'false'
  );
  const [authenticated, setAuthenticated] = useState<boolean>(true);
  const [loadingLive, setLoadingLive] = useState<boolean>(false);
  const [role, setRole] = useState<UserRole>('LENDER');
  const [liveUser, setLiveUser] = useState<{ id: string; fullName: string; email: string } | null>(null);
  const [livePortfolio, setLivePortfolio] = useState<PortfolioSummaryView | null>(null);
  const [liveProfiles, setLiveProfiles] = useState<Record<string, CreditProfileView>>({});

  const [borrowers, setBorrowers] = useState<LenderBorrowerView[]>(INITIAL_BORROWERS);
  const [loans, setLoans] = useState<LoanView[]>(INITIAL_LOANS);
  const [payments, setPayments] = useState<PaymentView[]>(INITIAL_PAYMENTS);
  const [publicLenders, setPublicLenders] = useState<PublicLenderView[]>(INITIAL_PUBLIC_LENDERS);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const notify = useCallback((text: string, meta?: string) => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, text, meta }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  const refreshLiveData = useCallback(async () => {
    if (demoMode || !getAccessToken()) return;
    setLoadingLive(true);
    try {
      const scope = role === 'BORROWER' ? 'borrower' : 'lender';
      const rawLoans = await prestyApi.listLoans(scope);
      const hydratedLoans: LoanView[] = await Promise.all(
        rawLoans.map(async (l) => {
          const [installments, ledger] = await Promise.all([
            prestyApi.getLoanInstallments(l.id).catch(() => []),
            prestyApi.getLoanLedger(l.id).catch(() => [])
          ]);
          return {
            ...l,
            disbursedAt: l.disbursedAt ? l.disbursedAt.slice(0, 10) : l.firstDueDate,
            installments,
            ledger
          };
        })
      );
      setLoans(hydratedLoans);

      if (role === 'LENDER' || role === 'ADMIN') {
        const [summary, rawBorrowers] = await Promise.all([
          prestyApi.getPortfolioSummary().catch(() => null),
          prestyApi.listLenderBorrowers().catch(() => [])
        ]);
        if (summary) setLivePortfolio(summary);
        setBorrowers(
          rawBorrowers.map((rb) => ({
            borrowerUserId: rb.borrowerUserId,
            fullName: rb.borrowerProfile?.fullName || 'Usuario Presty',
            email: rb.borrowerProfile?.email || '',
            phone: rb.borrowerProfile?.phone || 'Sin teléfono',
            documentType: rb.borrowerProfile?.documentType || 'DNI',
            documentNumber: rb.borrowerProfile?.documentNumber || '—',
            address: rb.borrowerProfile?.address || '—',
            status: rb.status,
            origin: rb.origin,
            creditLimit: rb.creditLimit,
            blocked: rb.status === 'BLOCKED',
            blockedReason: rb.blockedReason,
            externalPaidOffLoans: 0,
            externalOnTimePaid: 0,
            externalLatePaid: 0,
            bcra: {
              cuitCuil: rb.borrowerProfile?.documentNumber || null,
              worstSituation: null,
              totalDebtThousands: null,
              bouncedChecksCount: 0,
              entitiesCount: 0,
              fetchStatus: 'UNAVAILABLE',
              errorMessage: null,
              cached: false
            }
          }))
        );
      } else {
        const [ownProfile, dir] = await Promise.all([
          prestyApi.getOwnCreditProfile().catch(() => null),
          prestyApi.listBridgeDirectory().catch(() => [])
        ]);
        if (ownProfile) {
          setLiveProfiles((prev) => ({ ...prev, [ownProfile.userId]: ownProfile }));
        }
        setPublicLenders(
          dir.map((d) => ({
            lenderId: d.lenderId,
            displayName: d.displayName,
            description: d.description || 'Prestamista aprobado en Presty Bridge.',
            indicativeRate: `${(d.defaultMonthlyInterestRate * 100).toFixed(1)}% mensual`,
            minCreditScore: d.minCreditScore ?? 500,
            allowedFrequencies: d.allowedFrequencies,
            linked: false
          }))
        );
      }
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Error sincronizando con backend Presty', 'Live API');
    } finally {
      setLoadingLive(false);
    }
  }, [demoMode, role, notify]);

  useEffect(() => {
    if (!demoMode && authenticated && getAccessToken()) {
      void refreshLiveData();
    }
  }, [demoMode, authenticated, role, refreshLiveData]);

  const portfolioSummary = useMemo(
    () => (!demoMode && livePortfolio ? livePortfolio : computePortfolioSummary('lnd-alfa', loans)),
    [demoMode, livePortfolio, loans]
  );

  const login = async (email: string, password: string) => {
    if (!demoMode) {
      const res = await prestyApi.login(email, password);
      setAuthTokens(res.accessToken, res.refreshToken);
      setRole(res.user.role);
      setLiveUser({ id: res.user.id, fullName: res.user.fullName, email: res.user.email });
      setAuthenticated(true);
      notify(`Sesión live iniciada como ${res.user.fullName}`, 'POST /api/v1/auth/login · JWT HS256');
      return;
    }
    setAuthenticated(true);
    notify('Sesión Demo iniciada correctamente', `Modo interactivo · ${email}`);
  };

  const register = async (
    email: string,
    password: string,
    fullName: string,
    requestedRole: 'BORROWER' | 'LENDER'
  ) => {
    if (!demoMode) {
      const res = await prestyApi.register(email, password, fullName);
      setAuthTokens(res.accessToken, res.refreshToken);
      setRole(res.user.role);
      setLiveUser({ id: res.user.id, fullName: res.user.fullName, email: res.user.email });
      setAuthenticated(true);
      notify(`Cuenta creada en backend para ${res.user.fullName}`, 'POST /api/v1/auth/register · 201');
      return;
    }
    setRole(requestedRole);
    setAuthenticated(true);
    notify(`Cuenta Demo creada para ${fullName}`, `Rol: ${requestedRole}`);
  };

  const enterDemo = (targetRole: 'LENDER' | 'BORROWER') => {
    setDemoMode(true);
    setRole(targetRole);
    setAuthenticated(true);
    setBorrowers(INITIAL_BORROWERS);
    setLoans(INITIAL_LOANS);
    setPayments(INITIAL_PAYMENTS);
    setPublicLenders(INITIAL_PUBLIC_LENDERS);
  };

  const logout = () => {
    clearAuthTokens();
    setLiveUser(null);
    setLivePortfolio(null);
    setAuthenticated(false);
    notify('Sesión cerrada');
  };

  const createLoan: AppContextValue['createLoan'] = (input) => {
    if (!demoMode) {
      void prestyApi
        .createDirectLoan(input)
        .then(() => {
          notify(`Préstamo desembolsado por ${formatARS(input.principalAmount)}`, 'POST /api/v1/loans · 201 Live');
          return refreshLiveData();
        })
        .catch((err: Error) => notify(err.message, 'POST /api/v1/loans'));
      return;
    }

    const sim = simulateLoanSchedule(
      input.principalAmount,
      input.monthlyInterestRate,
      input.installmentCount,
      input.interestType,
      input.frequency,
      input.firstDueDate
    );
    const id = `LN-${1043 + loans.length}`;
    const newLoan: LoanView = {
      id,
      lenderId: 'lnd-alfa',
      borrowerUserId: input.borrowerUserId,
      currency: 'ARS',
      principalAmount: input.principalAmount,
      interestType: input.interestType,
      monthlyInterestRate: input.monthlyInterestRate,
      frequency: input.frequency,
      installmentCount: input.installmentCount,
      graceDays: input.graceDays,
      dailyLateFeeRate: input.dailyLateFeeRate,
      totalInterestExpected: sim.totalInterest,
      totalAmountExpected: sim.totalAmount,
      firstDueDate: input.firstDueDate,
      disbursedAt: TODAY_AR,
      status: 'ACTIVE',
      installments: sim.rows.map((r) => ({
        id: `inst-${id}-${r.installmentNumber}`,
        loanId: id,
        installmentNumber: r.installmentNumber,
        dueDate: r.dueDate,
        principalDue: r.principalDue,
        interestDue: r.interestDue,
        lateFeeDue: 0,
        principalPaid: 0,
        interestPaid: 0,
        lateFeePaid: 0,
        lateFeeWaived: 0,
        status: 'PENDING',
        paidLate: false
      })),
      ledger: [
        { id: `LE-${Date.now()}-1`, loanId: id, entryType: 'DISBURSEMENT', amount: input.principalAmount, balanceAfter: input.principalAmount, notes: `Desembolso ${id}`, createdAt: TODAY_AR },
        { id: `LE-${Date.now()}-2`, loanId: id, entryType: 'INTEREST_SCHEDULED', amount: sim.totalInterest, balanceAfter: sim.totalAmount, notes: `Interés ${input.interestType} (${input.installmentCount} cuotas)`, createdAt: TODAY_AR }
      ]
    };

    setLoans((prev) => [newLoan, ...prev]);
    notify(`Préstamo ${id} desembolsado por ${formatARS(input.principalAmount)}`, 'POST /api/v1/loans · Idempotency-Key OK');
  };

  const recordDirectPayment: AppContextValue['recordDirectPayment'] = (loanId, amount, method, referenceCode) => {
    if (!demoMode) {
      void prestyApi
        .recordDirectPayment(loanId, { amount, method, referenceCode, paymentDate: TODAY_AR })
        .then(() => {
          notify(`Pago registrado en backend por ${formatARS(amount)}`, `POST /api/v1/loans/${loanId}/payments`);
          return refreshLiveData();
        })
        .catch((err: Error) => notify(err.message, 'Error al registrar pago'));
      return null;
    }

    const loan = loans.find((l) => l.id === loanId);
    if (!loan) return 'Préstamo no encontrado';
    const payId = `PAY-${905 + payments.length}`;
    const res = applyWaterfallToLoan(loan, amount, payId);
    if (res.error || !res.updatedLoan) return res.error || 'Error al aplicar pago';

    setLoans((prev) => prev.map((l) => (l.id === loanId ? res.updatedLoan! : l)));
    setPayments((prev) => [
      {
        id: payId,
        loanId,
        borrowerUserId: loan.borrowerUserId,
        amount,
        method,
        referenceCode,
        reportedAt: `${TODAY_AR} 11:05`,
        status: 'CONFIRMED',
        ocr: { status: 'COMPLETED', extractedAmount: amount, amountMatches: true, confidenceScore: 1, extractedDestination: 'Directo', duplicateReferenceFlag: false },
        allocations: res.allocations
      },
      ...prev
    ]);
    notify(`Pago ${payId} registrado por ${formatARS(amount)}`, `POST /api/v1/loans/${loanId}/payments · FOR UPDATE`);
    return null;
  };

  const reportPayment: AppContextValue['reportPayment'] = (loanId, amount, referenceCode) => {
    if (!demoMode) {
      void prestyApi
        .reportPayment(loanId, { amount, method: 'TRANSFER', referenceCode })
        .then(() => notify('Comprobante enviado al backend para OCR y revisión', `POST /api/v1/loans/${loanId}/payments/report`))
        .catch((err: Error) => notify(err.message, 'Error reportando pago'));
      return;
    }

    const payId = `PAY-${905 + payments.length}`;
    setPayments((prev) => [
      {
        id: payId,
        loanId,
        borrowerUserId: 'usr-maria',
        amount,
        method: 'TRANSFER',
        referenceCode,
        reportedAt: `${TODAY_AR} 11:18`,
        status: 'PENDING_VERIFICATION',
        ocr: { status: 'COMPLETED', extractedAmount: amount, amountMatches: true, confidenceScore: 0.96, extractedDestination: 'CVU Financiera Alfa', duplicateReferenceFlag: false }
      },
      ...prev
    ]);
    notify(`Comprobante ${payId} enviado con OCR completado`, `POST /api/v1/loans/${loanId}/payments/report`);
  };

  const confirmPayment = (paymentId: string): string | null => {
    if (!demoMode) {
      void prestyApi
        .confirmPayment(paymentId)
        .then(() => {
          notify(`Pago ${paymentId} confirmado en backend`, `POST /api/v1/payments/${paymentId}/confirm`);
          return refreshLiveData();
        })
        .catch((err: Error) => notify(err.message, 'Error confirmando pago'));
      return null;
    }

    const p = payments.find((x) => x.id === paymentId);
    if (!p) return 'Pago no encontrado';
    const loan = loans.find((l) => l.id === p.loanId);
    if (!loan) return 'Préstamo no encontrado';

    const res = applyWaterfallToLoan(loan, p.amount, p.id);
    if (res.error || !res.updatedLoan) {
      notify(res.error || 'Sobrepago rechazado', 'HTTP 422 OVERPAYMENT_NOT_ALLOWED');
      return res.error || 'Error';
    }

    setLoans((prev) => prev.map((l) => (l.id === loan.id ? res.updatedLoan! : l)));
    setPayments((prev) =>
      prev.map((x) => (x.id === paymentId ? { ...x, status: 'CONFIRMED', allocations: res.allocations } : x))
    );
    notify(`Pago ${paymentId} confirmado y aplicado por waterfall`, `POST /api/v1/payments/${paymentId}/confirm`);
    return null;
  };

  const rejectPayment = (paymentId: string) => {
    if (!demoMode) {
      void prestyApi
        .rejectPayment(paymentId, 'Rechazado por el prestamista')
        .then(() => notify(`Comprobante ${paymentId} rechazado`, `POST /api/v1/payments/${paymentId}/reject`))
        .catch((err: Error) => notify(err.message));
      return;
    }
    setPayments((prev) => prev.map((x) => (x.id === paymentId ? { ...x, status: 'REJECTED' } : x)));
    notify(`Comprobante ${paymentId} rechazado sin mutar el ledger`, `POST /api/v1/payments/${paymentId}/reject`);
  };

  const reversePaymentLifo = (paymentId: string) => {
    if (!demoMode) {
      void prestyApi
        .reversePaymentLifo(paymentId, 'Reversión LIFO desde Presty Web')
        .then(() => {
          notify(`Pago ${paymentId} revertido LIFO`, `POST /api/v1/payments/${paymentId}/reverse`);
          return refreshLiveData();
        })
        .catch((err: Error) => notify(err.message));
      return;
    }

    const payment = payments.find((p) => p.id === paymentId);
    if (!payment || payment.status !== 'CONFIRMED' || !payment.allocations) return;
    const loan = loans.find((l) => l.id === payment.loanId);
    if (!loan) return;

    const nextLoan: LoanView = {
      ...loan,
      installments: loan.installments.map((i) => ({ ...i })),
      ledger: [...loan.ledger]
    };

    let bal = nextLoan.ledger[nextLoan.ledger.length - 1].balanceAfter;
    for (const al of payment.allocations) {
      const inst = nextLoan.installments.find((i) => i.installmentNumber === al.installmentNumber);
      if (!inst) continue;
      if (al.lateFee > 0) {
        inst.lateFeePaid = round2(inst.lateFeePaid - al.lateFee);
        bal = round2(bal + al.lateFee);
        nextLoan.ledger.push({ id: `LE-${Date.now()}-RL`, loanId: nextLoan.id, entryType: 'REVERSAL_LATE_FEE', amount: al.lateFee, balanceAfter: bal, notes: `Reversión LIFO ${payment.id}`, createdAt: TODAY_AR });
      }
      if (al.interest > 0) {
        inst.interestPaid = round2(inst.interestPaid - al.interest);
        bal = round2(bal + al.interest);
        nextLoan.ledger.push({ id: `LE-${Date.now()}-RI`, loanId: nextLoan.id, entryType: 'REVERSAL_INTEREST', amount: al.interest, balanceAfter: bal, notes: `Reversión LIFO ${payment.id}`, createdAt: TODAY_AR });
      }
      if (al.principal > 0) {
        inst.principalPaid = round2(inst.principalPaid - al.principal);
        bal = round2(bal + al.principal);
        nextLoan.ledger.push({ id: `LE-${Date.now()}-RP`, loanId: nextLoan.id, entryType: 'REVERSAL_PRINCIPAL', amount: al.principal, balanceAfter: bal, notes: `Reversión LIFO ${payment.id}`, createdAt: TODAY_AR });
      }
      const paidAny = inst.lateFeePaid + inst.interestPaid + inst.principalPaid > 0;
      inst.status = TODAY_AR > inst.dueDate ? 'OVERDUE' : paidAny ? 'PARTIAL' : 'PENDING';
    }
    nextLoan.status = nextLoan.installments.some((i) => i.status === 'OVERDUE') ? 'DELINQUENT' : 'ACTIVE';

    setLoans((prev) => prev.map((l) => (l.id === loan.id ? nextLoan : l)));
    setPayments((prev) => prev.map((p) => (p.id === paymentId ? { ...p, status: 'REVERSED' } : p)));
    notify(`Pago ${paymentId} revertido en orden estricto LIFO`, 'REVERSAL_* append-only en ledger_entries');
  };

  const verifyBorrower = (borrowerUserId: string) => {
    if (!demoMode) {
      void prestyApi
        .verifyBorrower(borrowerUserId, 250000)
        .then(() => {
          notify('Prestatario verificado en backend', `POST /api/v1/lender/borrowers/${borrowerUserId}/verify`);
          return refreshLiveData();
        })
        .catch((err: Error) => notify(err.message));
      return;
    }
    setBorrowers((prev) =>
      prev.map((b) =>
        b.borrowerUserId === borrowerUserId ? { ...b, status: 'ACTIVE', creditLimit: 250000 } : b
      )
    );
    notify('Prestatario verificado con límite inicial $ 250.000,00', `POST /api/v1/lender/borrowers/${borrowerUserId}/verify`);
  };

  const toggleBlockBorrower = (borrowerUserId: string) => {
    const target = borrowers.find((b) => b.borrowerUserId === borrowerUserId);
    const nextBlocked = !(target?.blocked);
    if (!demoMode) {
      void prestyApi
        .patchBorrower(borrowerUserId, {
          blocked: nextBlocked,
          blockedReason: nextBlocked ? 'Bloqueo preventivo del prestamista' : null
        })
        .then(() => {
          notify('Estado de bloqueo actualizado en backend', `PATCH /api/v1/lender/borrowers/${borrowerUserId}`);
          return refreshLiveData();
        })
        .catch((err: Error) => notify(err.message));
      return;
    }
    setBorrowers((prev) =>
      prev.map((b) =>
        b.borrowerUserId === borrowerUserId
          ? { ...b, blocked: nextBlocked, status: nextBlocked ? 'BLOCKED' : 'ACTIVE', blockedReason: nextBlocked ? 'Bloqueo local del prestamista' : null }
          : b
      )
    );
    notify('Estado de bloqueo local actualizado (impacto ±150 pts en score)', `PATCH /api/v1/lender/borrowers/${borrowerUserId}`);
  };

  const requestBridgeVerification = (lenderId: string) => {
    if (!demoMode) {
      void prestyApi
        .requestBridgeVerification(lenderId)
        .then(() => {
          notify('Solicitud Bridge enviada al backend', `POST /api/v1/lenders/${lenderId}/verification-requests`);
          return refreshLiveData();
        })
        .catch((err: Error) => notify(err.message));
      return;
    }
    setPublicLenders((prev) => prev.map((pl) => (pl.lenderId === lenderId ? { ...pl, linked: true } : pl)));
    notify('Perfil documental enviado al prestamista para verificación KYC', `POST /api/v1/lenders/${lenderId}/verification-requests`);
  };

  const joinByInviteCode = (code: string) => {
    if (!demoMode) {
      void prestyApi
        .joinByInviteCode(code)
        .then(() => notify(`Solicitud enviada con código ${code}`, 'POST /api/v1/lenders/join-by-code · 201'))
        .catch((err: Error) => notify(err.message));
      return;
    }
    notify(`Solicitud enviada con código ${code}`, 'POST /api/v1/lenders/join-by-code');
  };

  const activeBorrowerId = !demoMode && liveUser ? liveUser.id : 'usr-maria';

  const getCreditProfile = (borrowerUserId: string): CreditProfileView => {
    if (!demoMode && liveProfiles[borrowerUserId]) {
      return liveProfiles[borrowerUserId];
    }
    const b = borrowers.find((x) => x.borrowerUserId === borrowerUserId) || borrowers[0];
    return computeCreditProfile(b, loans);
  };

  const activeBorrower = borrowers.find((b) => b.borrowerUserId === activeBorrowerId) || borrowers[0];

  return (
    <AppContext.Provider
      value={{
        demoMode,
        setDemoMode,
        role,
        setRole,
        authenticated,
        loadingLive,
        actorName: !demoMode && liveUser ? liveUser.fullName : role === 'LENDER' ? 'Financiera Alfa' : activeBorrower.fullName,
        actorSubtitle: !demoMode && liveUser
          ? `${liveUser.email} · ${role}`
          : role === 'LENDER'
            ? 'Alan Cruz · LENDER'
            : `${activeBorrower.documentType} ${activeBorrower.documentNumber}`,
        lenderInviteCode: 'PRESTY-ALFA-2026',
        activeBorrowerId,
        borrowers,
        loans,
        payments,
        publicLenders,
        portfolioSummary,
        toasts,
        notify,
        refreshLiveData,
        login,
        register,
        enterDemo,
        logout,
        createLoan,
        recordDirectPayment,
        reportPayment,
        confirmPayment,
        rejectPayment,
        reversePaymentLifo,
        verifyBorrower,
        toggleBlockBorrower,
        requestBridgeVerification,
        joinByInviteCode,
        getCreditProfile
      }}
    >
      {children}
      <div className="toast-host" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className="toast">
            <span>{t.text}</span>
            {t.meta && <span className="toast-meta">{t.meta}</span>}
          </div>
        ))}
      </div>
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
