import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowDownRight, ArrowUpRight, Inbox, PiggyBank, Scale, Wallet } from 'lucide-react';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';
import { LoadingState } from '../components/LoadingState';
import { ProgressBar } from '../components/ProgressBar';
import { SummaryCard } from '../components/SummaryCard';
import { TransactionTable } from '../components/TransactionTable';
import { usePeriod } from '../context/PeriodContext';
import {
  getBudgets,
  getCategoryBreakdown,
  getDashboardSummary,
  getIncomeExpense,
  getSpendingTrend,
  getTransactions,
} from '../services/api';
import type { Budget, CategoryBreakdown, DashboardSummary, MonthlyFlow, SpendingPoint, Transaction } from '../types';
import { CategoryIcon } from '../utils/icons';
import { errorMessage, formatCompactCurrency, formatCurrency, formatPercent, statusLabel } from '../utils/format';
import { periodLabel } from '../utils/period';

interface DashboardData {
  summary: DashboardSummary;
  flow: MonthlyFlow[];
  breakdown: CategoryBreakdown;
  trend: SpendingPoint[];
  recent: Transaction[];
  budgets: Budget[];
}

function MoneyTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: ReadonlyArray<{ name?: string; value?: number | string; color?: string }>;
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="chart-tip">
      <strong>{label}</strong>
      {payload.map((item) => (
        <span key={String(item.name)}>
          <i style={{ background: item.color }} />
          {item.name}: {formatCurrency(Number(item.value ?? 0))}
        </span>
      ))}
    </div>
  );
}

export function DashboardPage() {
  const period = usePeriod();
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setData(null);
    setError('');
    try {
      const [summary, flow, breakdown, trend, recent, budgetList] = await Promise.all([
        getDashboardSummary(period.month, period.year),
        getIncomeExpense(period.month, period.year),
        getCategoryBreakdown(period.month, period.year),
        getSpendingTrend(period.month, period.year),
        getTransactions({ month: period.month, year: period.year, sort: 'date_desc', limit: 6 }),
        getBudgets(period.month, period.year),
      ]);
      setData({ summary, flow, breakdown, trend, recent, budgets: budgetList.budgets });
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setLoading(false);
    }
  }, [period.month, period.year]);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading && !data) return <LoadingState />;
  if (error && !data) return <ErrorState message={error} onRetry={() => void load()} />;
  if (!data) return null;

  const { summary } = data;
  const budgetValue = summary.budgetRemaining === null ? 'Not set' : formatCurrency(summary.budgetRemaining);
  const budgetHint =
    summary.budgetStatus === 'unset'
      ? 'Set an overall monthly limit'
      : summary.budgetRemaining !== null && summary.budgetRemaining < 0
        ? `${formatCurrency(Math.abs(summary.budgetRemaining))} over the limit`
        : `${formatPercent(summary.budgetPercent ?? 0)} of ${formatCurrency(summary.budgetAmount ?? 0)} used`;
  const budgetTone = summary.budgetStatus === 'over' ? 'over' : summary.budgetStatus === 'warning' ? 'warning' : 'budget';
  const visibleBudgets = [
    ...data.budgets.filter((budget) => budget.categoryId === null),
    ...data.budgets
      .filter((budget) => budget.categoryId !== null)
      .sort((a, b) => b.percentUsed - a.percentUsed)
      .slice(0, 4),
  ];
  const monthQuery = `month=${period.month}&year=${period.year}`;

  return (
    <div className="page">
      {error ? <div className="banner warning" role="alert"><p>{error}</p></div> : null}
      <section className="stat-grid">
        <SummaryCard label="Income" value={formatCurrency(summary.totalIncome)} hint={`Received in ${periodLabel(period)}`} icon={ArrowUpRight} tone="income" />
        <SummaryCard label="Expenses" value={formatCurrency(summary.totalExpenses)} hint={`Spent in ${periodLabel(period)}`} icon={ArrowDownRight} tone="expense" />
        <SummaryCard
          label="Balance"
          value={formatCurrency(summary.balance)}
          hint="Income minus expenses"
          icon={summary.balance < 0 ? Scale : Wallet}
          tone={summary.balance < 0 ? 'expense' : 'balance'}
        />
        <SummaryCard label="Remaining budget" value={budgetValue} hint={budgetHint} icon={PiggyBank} tone={budgetTone} />
      </section>

      <section className="chart-grid">
        <article className="card">
          <div className="card-header">
            <div>
              <h2>Income vs expenses</h2>
              <p>Last six months</p>
            </div>
            <div className="chart-legend">
              <span><i className="swatch income" /> Income</span>
              <span><i className="swatch expense" /> Expenses</span>
            </div>
          </div>
          <div className="chart-body">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={data.flow} barGap={4} barCategoryGap="28%">
                <CartesianGrid vertical={false} stroke="#eef0f3" />
                <XAxis dataKey="label" tick={{ fill: '#667085', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tickFormatter={(value: number) => formatCompactCurrency(Number(value))} tick={{ fill: '#667085', fontSize: 12 }} axisLine={false} tickLine={false} width={64} />
                <Tooltip content={<MoneyTooltip />} cursor={{ fill: '#f4f6f8' }} />
                <Bar dataKey="income" name="Income" fill="#0F6E6B" radius={[5, 5, 0, 0]} maxBarSize={28} />
                <Bar dataKey="expenses" name="Expenses" fill="#FB7185" radius={[5, 5, 0, 0]} maxBarSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>
        <article className="card">
          <div className="card-header">
            <div>
              <h2>Spending by category</h2>
              <p>{periodLabel(period)}</p>
            </div>
          </div>
          <div className="card-body">
            {data.breakdown.total === 0 ? (
              <EmptyState icon={Inbox} title="No expenses yet" description="Category spending will appear here after you add expenses." />
            ) : (
              <div className="donut-layout">
                <div className="donut-wrap">
                  <ResponsiveContainer width="100%" height={220}>
                    <PieChart>
                      <Pie data={data.breakdown.categories} dataKey="amount" nameKey="name" innerRadius={62} outerRadius={86} paddingAngle={2} stroke="none">
                        {data.breakdown.categories.map((item) => (
                          <Cell key={item.categoryId} fill={item.color} />
                        ))}
                      </Pie>
                      <Tooltip content={<MoneyTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="donut-center">
                    <strong>{formatCompactCurrency(data.breakdown.total)}</strong>
                    <span>Spent</span>
                  </div>
                </div>
                <ul className="legend">
                  {data.breakdown.categories.map((item) => (
                    <li key={item.categoryId}>
                      <span className="legend-name">
                        <i className="dot" style={{ background: item.color }} />
                        {item.name}
                      </span>
                      <span>{formatPercent(item.percent)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </article>
      </section>

      <article className="card">
        <div className="card-header">
          <div>
            <h2>Spending trend</h2>
            <p>Expenses over the last six months</p>
          </div>
        </div>
        <div className="chart-body">
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={data.trend} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="#eef0f3" />
              <XAxis dataKey="label" tick={{ fill: '#667085', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tickFormatter={(value: number) => formatCompactCurrency(Number(value))} tick={{ fill: '#667085', fontSize: 12 }} axisLine={false} tickLine={false} width={64} />
              <Tooltip content={<MoneyTooltip />} />
              <Area type="monotone" dataKey="amount" name="Spent" stroke="#0F6E6B" fill="#0F6E6B" fillOpacity={0.12} strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </article>

      <section className="split-grid">
        <article className="card">
          <div className="card-header">
            <div>
              <h2>Recent transactions</h2>
              <p>{periodLabel(period)}</p>
            </div>
            <Link className="text-link" to={`/transactions?${monthQuery}`}>View all</Link>
          </div>
          <div className="card-body flush">
            {data.recent.length === 0 ? (
              <EmptyState icon={Inbox} title="Nothing recorded" description="Add a transaction to start this month." />
            ) : (
              <TransactionTable transactions={data.recent} />
            )}
          </div>
        </article>
        <div className="stack">
          <article className="card">
            <div className="card-header">
              <div>
                <h2>Top categories</h2>
                <p>Largest expenses</p>
              </div>
            </div>
            <div className="card-body">
              {data.breakdown.categories.length === 0 ? (
                <EmptyState icon={Inbox} title="No spending" description="Expenses will be grouped by category here." />
              ) : (
                <ul className="rank-list">
                  {data.breakdown.categories.slice(0, 5).map((item) => (
                    <li key={item.categoryId}>
                      <span className="legend-name">
                        <CategoryIcon name={item.icon} />
                        {item.name}
                      </span>
                      <strong>{formatCurrency(item.amount)}</strong>
                      <ProgressBar value={item.percent} status={item.percent >= 100 ? 'over' : 'ok'} />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </article>
          <article className="card">
            <div className="card-header">
              <div>
                <h2>Budget progress</h2>
                <p>{periodLabel(period)}</p>
              </div>
              <Link className="text-link" to="/budgets">Manage</Link>
            </div>
            <div className="card-body">
              {visibleBudgets.length === 0 ? (
                <EmptyState
                  icon={PiggyBank}
                  title="No budgets yet"
                  description="Set a monthly limit to track how much room you have left."
                  action={<Link className="btn primary" to="/budgets">Set a budget</Link>}
                />
              ) : (
                <ul className="budget-mini">
                  {visibleBudgets.map((budget) => (
                    <li key={budget.id}>
                      <div>
                        <strong>{budget.categoryName ?? 'Overall budget'}</strong>
                        <span>{formatCurrency(budget.spent)} of {formatCurrency(budget.amount)}</span>
                      </div>
                      <em className={`status ${budget.status}`}>{statusLabel(budget.status)}</em>
                      <ProgressBar value={budget.percentUsed} status={budget.status} />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </article>
        </div>
      </section>
    </div>
  );
}
