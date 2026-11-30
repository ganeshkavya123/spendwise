import type {
  Budget,
  BudgetList,
  BudgetPayload,
  Category,
  CategoryBreakdown,
  CategoryPayload,
  DashboardSummary,
  MoneyType,
  MonthlyFlow,
  SpendingPoint,
  Transaction,
  TransactionPayload,
  TransactionQuery,
} from '../types';

const BASE = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${BASE}${path}`, {
      ...init,
      headers: {
        Accept: 'application/json',
        ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
        ...(init?.headers ?? {}),
      },
    });
  } catch {
    throw new ApiError('Cannot reach the server. Start the API and try again.', 0);
  }

  const text = await response.text();
  let body: { success?: boolean; data?: T; error?: { message?: string } } | null = null;
  if (text) {
    try {
      body = JSON.parse(text) as { success?: boolean; data?: T; error?: { message?: string } };
    } catch {
      body = null;
    }
  }

  if (!response.ok || !body?.success) {
    throw new ApiError(body?.error?.message || 'Something went wrong. Please try again.', response.status);
  }

  return body.data as T;
}

function queryString(params: object): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') search.set(key, String(value));
  }
  const text = search.toString();
  return text ? `?${text}` : '';
}

export function getCategories(type?: MoneyType) {
  return request<Category[]>(`/api/categories${queryString({ type })}`);
}

export function createCategory(payload: CategoryPayload) {
  return request<Category>('/api/categories', { method: 'POST', body: JSON.stringify(payload) });
}

export function updateCategory(id: number, payload: CategoryPayload) {
  return request<Category>(`/api/categories/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
}

export function deleteCategory(id: number) {
  return request<{ id: number }>(`/api/categories/${id}`, { method: 'DELETE' });
}

export function getTransactions(query: TransactionQuery = {}) {
  return request<Transaction[]>(`/api/transactions${queryString(query)}`);
}

export function createTransaction(payload: TransactionPayload) {
  return request<Transaction>('/api/transactions', { method: 'POST', body: JSON.stringify(payload) });
}

export function updateTransaction(id: number, payload: TransactionPayload) {
  return request<Transaction>(`/api/transactions/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
}

export function deleteTransaction(id: number) {
  return request<{ id: number }>(`/api/transactions/${id}`, { method: 'DELETE' });
}

export function getBudgets(month: number, year: number) {
  return request<BudgetList>(`/api/budgets${queryString({ month, year })}`);
}

export function createBudget(payload: BudgetPayload) {
  return request<Budget>('/api/budgets', { method: 'POST', body: JSON.stringify(payload) });
}

export function updateBudget(id: number, payload: BudgetPayload) {
  return request<Budget>(`/api/budgets/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
}

export function deleteBudget(id: number) {
  return request<{ id: number }>(`/api/budgets/${id}`, { method: 'DELETE' });
}

export function getDashboardSummary(month: number, year: number) {
  return request<DashboardSummary>(`/api/dashboard/summary${queryString({ month, year })}`);
}

export function getIncomeExpense(month: number, year: number) {
  return request<MonthlyFlow[]>(`/api/dashboard/income-expense${queryString({ month, year })}`);
}

export function getCategoryBreakdown(month: number, year: number) {
  return request<CategoryBreakdown>(`/api/dashboard/category-breakdown${queryString({ month, year })}`);
}

export function getSpendingTrend(month: number, year: number) {
  return request<SpendingPoint[]>(`/api/dashboard/spending-trend${queryString({ month, year })}`);
}
