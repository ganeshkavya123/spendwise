import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertTriangle, PiggyBank, Plus } from 'lucide-react';
import { BudgetCard } from '../components/BudgetCard';
import { BudgetForm, type BudgetFormValues } from '../components/BudgetForm';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { ErrorState } from '../components/ErrorState';
import { LoadingState } from '../components/LoadingState';
import { Modal } from '../components/Modal';
import { useToast } from '../components/ToastProvider';
import { usePeriod } from '../context/PeriodContext';
import { createBudget, deleteBudget, getBudgets, getCategories, getCategoryBreakdown, updateBudget } from '../services/api';
import type { Budget, Category } from '../types';
import { errorMessage, formatCurrency } from '../utils/format';
import { periodLabel } from '../utils/period';

interface EditorState {
  budget: Budget | null;
  values: BudgetFormValues;
}

export function BudgetsPage() {
  const period = usePeriod();
  const { notify } = useToast();
  const [categories, setCategories] = useState<Category[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [totalSpent, setTotalSpent] = useState(0);
  const [spentByCategory, setSpentByCategory] = useState<Record<number, number>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editor, setEditor] = useState<EditorState | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Budget | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [categoryRows, budgetList, breakdown] = await Promise.all([
        getCategories('expense'),
        getBudgets(period.month, period.year),
        getCategoryBreakdown(period.month, period.year),
      ]);
      const spent: Record<number, number> = {};
      for (const item of breakdown.categories) spent[item.categoryId] = item.amount;
      setCategories(categoryRows);
      setBudgets(budgetList.budgets);
      setTotalSpent(budgetList.totalSpent);
      setSpentByCategory(spent);
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setLoading(false);
    }
  }, [period.month, period.year]);

  useEffect(() => {
    void load();
  }, [load]);

  const overall = budgets.find((budget) => budget.categoryId === null) ?? null;
  const byCategory = useMemo(() => {
    const map = new Map<number, Budget>();
    for (const budget of budgets) {
      if (budget.categoryId !== null) map.set(budget.categoryId, budget);
    }
    return map;
  }, [budgets]);
  const overCount = budgets.filter((budget) => budget.status === 'over').length;

  async function handleSave(values: BudgetFormValues) {
    setSaving(true);
    const payload = {
      categoryId: values.scope === 'overall' ? null : Number(values.categoryId),
      amount: Number(values.amount),
      month: period.month,
      year: period.year,
    };
    try {
      if (editor?.budget) await updateBudget(editor.budget.id, payload);
      else await createBudget(payload);
      notify('success', 'Budget saved');
      setEditor(null);
      await load();
    } catch (caught) {
      notify('error', errorMessage(caught));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!pendingDelete) return;
    setSaving(true);
    try {
      await deleteBudget(pendingDelete.id);
      notify('success', 'Budget deleted');
      setPendingDelete(null);
      await load();
    } catch (caught) {
      notify('error', errorMessage(caught));
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <LoadingState label="Loading budgets…" />;
  if (error) return <ErrorState message={error} onRetry={() => void load()} />;

  return (
    <div className="page">
      <div className="toolbar">
        <p className="toolbar-note">
          Spent {formatCurrency(totalSpent)} in {periodLabel(period)}. Category limits are separate from the overall limit.
        </p>
        <button
          type="button"
          className="btn primary"
          onClick={() => setEditor({ budget: null, values: { scope: 'overall', categoryId: '', amount: '' } })}
        >
          <Plus size={16} />
          Add budget
        </button>
      </div>
      {overCount > 0 ? (
        <div className="banner warning">
          <AlertTriangle size={18} />
          <p>
            {overCount} budget{overCount === 1 ? ' is' : 's are'} over the limit this month.
          </p>
        </div>
      ) : null}
      <BudgetCard
        title="Overall budget"
        icon="wallet"
        color="#0F6E6B"
        amount={overall?.amount ?? null}
        spent={totalSpent}
        remaining={overall?.remaining ?? null}
        percent={overall?.percentUsed ?? null}
        status={overall?.status}
        onCreate={overall ? undefined : () => setEditor({ budget: null, values: { scope: 'overall', categoryId: '', amount: '' } })}
        onEdit={
          overall
            ? () =>
                setEditor({
                  budget: overall,
                  values: { scope: 'overall', categoryId: '', amount: String(overall.amount) },
                })
            : undefined
        }
        onDelete={overall ? () => setPendingDelete(overall) : undefined}
      />
      <section>
        <h2 className="section-title">Category budgets</h2>
        <div className="budget-grid">
          {categories.map((category) => {
            const budget = byCategory.get(category.id);
            const spent = spentByCategory[category.id] ?? 0;
            return (
              <BudgetCard
                key={category.id}
                title={category.name}
                icon={category.icon}
                color={category.color}
                amount={budget?.amount ?? null}
                spent={budget?.spent ?? spent}
                remaining={budget?.remaining ?? null}
                percent={budget?.percentUsed ?? null}
                status={budget?.status}
                onCreate={
                  budget
                    ? undefined
                    : () =>
                        setEditor({
                          budget: null,
                          values: { scope: 'category', categoryId: String(category.id), amount: '' },
                        })
                }
                onEdit={
                  budget
                    ? () =>
                        setEditor({
                          budget,
                          values: { scope: 'category', categoryId: String(category.id), amount: String(budget.amount) },
                        })
                    : undefined
                }
                onDelete={budget ? () => setPendingDelete(budget) : undefined}
              />
            );
          })}
          {categories.length === 0 ? (
            <div className="card">
              <div className="state-block">
                <PiggyBank size={22} />
                <h3>No expense categories</h3>
                <p>Seed or create expense categories before setting category budgets.</p>
              </div>
            </div>
          ) : null}
        </div>
      </section>
      <Modal open={Boolean(editor)} title={editor?.budget ? 'Edit budget' : 'Set budget'} onClose={() => !saving && setEditor(null)}>
        {editor ? (
          <BudgetForm
            period={period}
            categories={categories}
            initial={editor.values}
            lockScope={Boolean(editor.budget) || editor.values.scope === 'category'}
            submitting={saving}
            onCancel={() => setEditor(null)}
            onSubmit={(values) => void handleSave(values)}
          />
        ) : null}
      </Modal>
      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete budget"
        message="Delete this budget? Past transactions stay exactly as they are."
        confirmLabel="Delete"
        busy={saving}
        onClose={() => setPendingDelete(null)}
        onConfirm={() => void handleDelete()}
      />
    </div>
  );
}
