export type MoneyType = 'income' | 'expense';
export type BudgetStatus = 'ok' | 'warning' | 'over';

export interface Category {
  id: number;
  name: string;
  type: MoneyType;
  icon: string;
  color: string;
  isDefault: boolean;
  transactionCount: number;
  budgetCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface Transaction {
  id: number;
  title: string;
  description: string | null;
  amount: number;
  type: MoneyType;
  categoryId: number;
  categoryName: string;
  categoryIcon: string;
  categoryColor: string;
  transactionDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface TransactionPayload {
  title: string;
  description: string | null;
  amount: number;
  type: MoneyType;
  categoryId: number;
  transactionDate: string;
}

export interface TransactionQuery {
  search?: string;
  categoryId?: number;
  type?: MoneyType;
  month?: number;
  year?: number;
  from?: string;
  to?: string;
  sort?: 'date_asc' | 'date_desc';
  limit?: number;
}

export interface Budget {
  id: number;
  categoryId: number | null;
  categoryName: string | null;
  categoryIcon: string | null;
  categoryColor: string | null;
  amount: number;
  spent: number;
  remaining: number;
  percentUsed: number;
  status: BudgetStatus;
  month: number;
  year: number;
  createdAt: string;
  updatedAt: string;
}

export interface BudgetList {
  month: number;
  year: number;
  totalSpent: number;
  budgets: Budget[];
}

export interface BudgetPayload {
  categoryId: number | null;
  amount: number;
  month: number;
  year: number;
}

export interface DashboardSummary {
  month: number;
  year: number;
  totalIncome: number;
  totalExpenses: number;
  balance: number;
  budgetAmount: number | null;
  budgetSpent: number;
  budgetRemaining: number | null;
  budgetPercent: number | null;
  budgetStatus: BudgetStatus | 'unset';
}

export interface MonthlyFlow {
  month: number;
  year: number;
  label: string;
  fullLabel: string;
  income: number;
  expenses: number;
}

export interface SpendingPoint {
  month: number;
  year: number;
  label: string;
  fullLabel: string;
  amount: number;
}

export interface CategorySlice {
  categoryId: number;
  name: string;
  color: string;
  icon: string;
  amount: number;
  percent: number;
}

export interface CategoryBreakdown {
  total: number;
  categories: CategorySlice[];
}

export interface CategoryPayload {
  name: string;
  type: MoneyType;
  icon: string;
  color: string;
}
