export type MoneyType = 'income' | 'expense';
export type BudgetStatus = 'ok' | 'warning' | 'over';
export type TransactionSort = 'date_asc' | 'date_desc';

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

export interface CategoryInput {
  name: string;
  type: MoneyType;
  icon: string;
  color: string;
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

export interface TransactionInput {
  title: string;
  description: string | null;
  amount: number;
  type: MoneyType;
  categoryId: number;
  transactionDate: string;
}

export interface TransactionFilters {
  search?: string;
  categoryId?: number;
  type?: MoneyType;
  month?: number;
  year?: number;
  from?: string;
  to?: string;
  sort?: TransactionSort;
  limit?: number;
}

export interface Budget {
  id: number;
  categoryId: number | null;
  categoryName: string | null;
  categoryIcon: string | null;
  categoryColor: string | null;
  amount: number;
  month: number;
  year: number;
  spent: number;
  remaining: number;
  percentUsed: number;
  status: BudgetStatus;
  createdAt: string;
  updatedAt: string;
}

export interface BudgetInput {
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

export interface BudgetList {
  month: number;
  year: number;
  totalSpent: number;
  budgets: Budget[];
}

export interface CategoryBreakdown {
  total: number;
  categories: CategorySlice[];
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

export interface TransactionRow {
  id: number;
  title: string;
  description: string | null;
  amount: string | number;
  type: MoneyType;
  category_id: number;
  transaction_date: string | Date;
  created_at: string | Date;
  updated_at: string | Date;
  category_name: string;
  category_icon: string;
  category_color: string;
}

export interface CategoryRow {
  id: number;
  name: string;
  type: MoneyType;
  icon: string;
  color: string;
  is_default: boolean;
  created_at: string | Date;
  updated_at: string | Date;
  transaction_count: string | number;
  budget_count: string | number;
}

export interface BudgetRow {
  id: number;
  category_id: number | null;
  amount: string | number;
  month: number;
  year: number;
  created_at: string | Date;
  updated_at: string | Date;
  category_name: string | null;
  category_icon: string | null;
  category_color: string | null;
}
