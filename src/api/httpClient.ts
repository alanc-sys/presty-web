import type { ProblemDetail } from '../types/presty';

const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined) || '';

export class PrestyApiError extends Error {
  readonly status: number;
  readonly errorCode?: string;
  readonly payoffBalance?: number;

  constructor(problem: ProblemDetail) {
    super(problem.detail || problem.title || `HTTP ${problem.status}`);
    this.status = problem.status;
    this.errorCode = problem.errorCode;
    this.payoffBalance = problem.payoffBalance;
  }
}

export function getAccessToken(): string | null {
  return localStorage.getItem('presty_access_token');
}

export function setAuthTokens(accessToken: string, refreshToken: string): void {
  localStorage.setItem('presty_access_token', accessToken);
  localStorage.setItem('presty_refresh_token', refreshToken);
}

export function clearAuthTokens(): void {
  localStorage.removeItem('presty_access_token');
  localStorage.removeItem('presty_refresh_token');
}

export function generateIdempotencyKey(prefix: string): string {
  const random = typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  return `${prefix}-${random}`;
}

export async function apiRequest<T>(
  path: string,
  options: {
    method?: string;
    body?: unknown;
    idempotentPrefix?: string;
    skipAuth?: boolean;
  } = {}
): Promise<T> {
  const headers: Record<string, string> = {
    Accept: 'application/json'
  };

  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (!options.skipAuth) {
    const token = getAccessToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  if (options.idempotentPrefix) {
    headers['Idempotency-Key'] = generateIdempotencyKey(options.idempotentPrefix);
  }

  const res = await fetch(`${API_BASE}${path}`, {
    method: options.method || 'GET',
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined
  });

  if (!res.ok) {
    let problem: ProblemDetail = { status: res.status, detail: res.statusText };
    try {
      problem = (await res.json()) as ProblemDetail;
    } catch {
      // keep default problem
    }
    throw new PrestyApiError(problem);
  }

  if (res.status === 204) {
    return undefined as T;
  }
  return (await res.json()) as T;
}
