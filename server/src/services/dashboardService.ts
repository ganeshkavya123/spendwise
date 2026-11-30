import { db } from '../database/connection';
import type { CategoryBreakdown, DashboardSummary, MonthlyFlow, SpendingPoint } from '../types';
import { lastSixMonths, monthBounds } from '../utils/dates';
import { budgetStatus, roundMoney } from '../utils/money';

interface TotalsRow {
  income: number | string | null;
  expenses: number | string | null;
}

interface PeriodRow {
  period: string;
  income: number | string | null;
  expenses: number | string | null;
}

interface BreakdownRow {
  id: number;
  name: string;
  color: string;
  icon: string;
  amount: number | string | null;
}

async function periodTotals(year: number, month: number): Promise<{ income: number; expenses: number }> {
  const range = monthBounds(year, month);
  const row = (await db('transactions')
    .where('transaction_date', '>=', range.start)
    .where('transaction_date', '<', range.end)
    .select(
      db.raw("coalesce(sum(amount) filter (where type = 'income'), 0) as income"),
      db.raw("coalesce(sum(amount) filter (where type = 'expense'), 0) as expenses"),
    )
    .first()) as TotalsRow | undefined;

  return {
    income: roundMoney(Number(row?.income ?? 0)),
    expenses: roundMoney(Number(row?.expenses ?? 0)),
  };
}

export async function summary(month: number, year: number): Promise<DashboardSummary> {
  const [totals, overall] = await Promise.all([
    periodTotals(year, month),
    db('budgets').where({ month, year }).whereNull('category_id').first<{ amount: number | string }>(),
  ]);

  const budgetAmount = overall ? roundMoney(Number(overall.amount)) : null;
  const budgetPercent =
    budgetAmount === null || budgetAmount === 0 ? null : roundMoney((totals.expenses / budgetAmount) * 100);

  return {
    month,
    year,
    totalIncome: totals.income,
    totalExpenses: totals.expenses,
    balance: roundMoney(totals.income - totals.expenses),
    budgetAmount,
    budgetSpent: totals.expenses,
    budgetRemaining: budgetAmount === null ? null : roundMoney(budgetAmount - totals.expenses),
    budgetPercent,
    budgetStatus: budgetPercent === null ? 'unset' : budgetStatus(budgetPercent),
  };
}

export async function incomeExpense(month: number, year: number): Promise<MonthlyFlow[]> {
  const months = lastSixMonths(year, month);
  const start = monthBounds(months[0].year, months[0].month).start;
  const end = monthBounds(months[months.length - 1].year, months[months.length - 1].month).end;
  const rows = (await db('transactions')
    .where('transaction_date', '>=', start)
    .where('transaction_date', '<', end)
    .select(
      db.raw("to_char(transaction_date, 'YYYY-MM') as period"),
      db.raw("coalesce(sum(amount) filter (where type = 'income'), 0) as income"),
      db.raw("coalesce(sum(amount) filter (where type = 'expense'), 0) as expenses"),
    )
    .groupByRaw("to_char(transaction_date, 'YYYY-MM')")) as PeriodRow[];

  const byPeriod = new Map(rows.map((row) => [row.period, row]));

  return months.map((item) => {
    const key = `${item.year}-${String(item.month).padStart(2, '0')}`;
    const row = byPeriod.get(key);
    return {
      month: item.month,
      year: item.year,
      label: item.label,
      fullLabel: item.fullLabel,
      income: roundMoney(Number(row?.income ?? 0)),
      expenses: roundMoney(Number(row?.expenses ?? 0)),
    };
  });
}

export async function categoryBreakdown(month: number, year: number): Promise<CategoryBreakdown> {
  const range = monthBounds(year, month);
  const rows = (await db('transactions as t')
    .innerJoin('categories as c', 'c.id', 't.category_id')
    .where('t.type', 'expense')
    .where('t.transaction_date', '>=', range.start)
    .where('t.transaction_date', '<', range.end)
    .groupBy('c.id', 'c.name', 'c.color', 'c.icon')
    .select('c.id', 'c.name', 'c.color', 'c.icon')
    .sum({ amount: 't.amount' })
    .orderBy('amount', 'desc')) as BreakdownRow[];

  const total = roundMoney(rows.reduce((sum, row) => sum + Number(row.amount ?? 0), 0));
  return {
    total,
    categories: rows.map((row) => {
      const amount = roundMoney(Number(row.amount ?? 0));
      return {
        categoryId: row.id,
        name: row.name,
        color: row.color,
        icon: row.icon,
        amount,
        percent: total === 0 ? 0 : roundMoney((amount / total) * 100),
      };
    }),
  };
}

export async function spendingTrend(month: number, year: number): Promise<SpendingPoint[]> {
  const series = await incomeExpense(month, year);
  return series.map((item) => ({
    month: item.month,
    year: item.year,
    label: item.label,
    fullLabel: item.fullLabel,
    amount: item.expenses,
  }));
}

export const getSummary = summary;
export const getIncomeExpense = incomeExpense;
export const getCategoryBreakdown = categoryBreakdown;
export const getSpendingTrend = spendingTrend;
