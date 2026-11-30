import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus, Receipt, Search } from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';
import { LoadingState } from '../components/LoadingState';
import { Modal } from '../components/Modal';
import { TransactionForm, type TransactionFormValues } from '../components/TransactionForm';
import { TransactionTable } from '../components/TransactionTable';
import { useToast } from '../components/ToastProvider';
import { useDebounce } from '../hooks/useDebounce';
import { createTransaction, deleteTransaction, getCategories, getTransactions, updateTransaction } from '../services/api';
import type { Category, Transaction, TransactionPayload } from '../types';
import { errorMessage } from '../utils/format';
import { fromMonthValue, toMonthValue } from '../utils/period';

function toPayload(values: TransactionFormValues): TransactionPayload {
  return {
    title: values.title.trim(),
    description: values.description.trim() || null,
    amount: Number(values.amount),
    type: values.type,
    categoryId: Number(values.categoryId),
    transactionDate: values.transactionDate,
  };
}

export function TransactionsPage() {
  const { notify } = useToast();
  const [params] = useSearchParams();
  const initialPeriod = fromMonthValue(
    params.get('year') && params.get('month')
      ? `${params.get('year')}-${String(params.get('month')).padStart(2, '0')}`
      : '',
  );
  const [categories, setCategories] = useState<Category[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [search, setSearch] = useState('');
  const [type, setType] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [monthValue, setMonthValue] = useState(initialPeriod ? toMonthValue(initialPeriod) : '');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [sort, setSort] = useState<'date_desc' | 'date_asc'>('date_desc');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Transaction | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Transaction | null>(null);
  const [saving, setSaving] = useState(false);
  const debouncedSearch = useDebounce(search);

  const loadCategories = useCallback(async () => {
    const rows = await getCategories();
    setCategories(rows);
  }, []);

  const loadTransactions = useCallback(async () => {
    const period = monthValue ? fromMonthValue(monthValue) : null;
    const rows = await getTransactions({
      search: debouncedSearch || undefined,
      type: type === 'income' || type === 'expense' ? type : undefined,
      categoryId: categoryId ? Number(categoryId) : undefined,
      month: period?.month,
      year: period?.year,
      from: period ? undefined : from || undefined,
      to: period ? undefined : to || undefined,
      sort,
    });
    setTransactions(rows);
  }, [categoryId, debouncedSearch, from, monthValue, sort, to, type]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([loadCategories(), loadTransactions()])
      .then(() => {
        if (active) setError('');
      })
      .catch((caught: unknown) => {
        if (active) setError(errorMessage(caught));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [loadCategories, loadTransactions]);

  const visibleCategories = useMemo(
    () => categories.filter((category) => !type || category.type === type),
    [categories, type],
  );

  async function refresh(report = false) {
    setRefreshing(true);
    try {
      await loadTransactions();
      setError('');
    } catch (caught) {
      const message = errorMessage(caught);
      setError(message);
      if (report) notify('error', message);
    } finally {
      setRefreshing(false);
    }
  }

  async function handleSave(values: TransactionFormValues) {
    setSaving(true);
    try {
      const payload = toPayload(values);
      if (editing) {
        await updateTransaction(editing.id, payload);
        notify('success', 'Transaction updated');
      } else {
        await createTransaction(payload);
        notify('success', 'Transaction added');
      }
      setFormOpen(false);
      setEditing(null);
      await refresh(true);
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
      await deleteTransaction(pendingDelete.id);
      notify('success', 'Transaction deleted');
      setPendingDelete(null);
      await refresh(true);
    } catch (caught) {
      notify('error', errorMessage(caught));
    } finally {
      setSaving(false);
    }
  }

  const filtersActive = Boolean(search || type || categoryId || monthValue || from || to || sort !== 'date_desc');

  return (
    <div className="page">
      <div className="toolbar">
        <label className="search">
          <Search size={16} />
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search title or description" />
        </label>
        <select
          className="control"
          value={type}
          onChange={(event) => {
            setType(event.target.value);
            setCategoryId('');
          }}
          aria-label="Filter by type"
        >
          <option value="">All types</option>
          <option value="expense">Expenses</option>
          <option value="income">Income</option>
        </select>
        <select className="control" value={categoryId} onChange={(event) => setCategoryId(event.target.value)} aria-label="Filter by category">
          <option value="">All categories</option>
          {visibleCategories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.type === 'income' ? 'Income' : 'Expense'} · {category.name}
            </option>
          ))}
        </select>
        <input
          className="control"
          type="month"
          aria-label="Filter by month"
          value={monthValue}
          onChange={(event) => {
            setMonthValue(event.target.value);
            if (event.target.value) {
              setFrom('');
              setTo('');
            }
          }}
        />
        <input
          className="control"
          type="date"
          aria-label="From date"
          value={from}
          disabled={Boolean(monthValue)}
          onChange={(event) => {
            setFrom(event.target.value);
            setMonthValue('');
          }}
        />
        <input
          className="control"
          type="date"
          aria-label="To date"
          value={to}
          disabled={Boolean(monthValue)}
          onChange={(event) => {
            setTo(event.target.value);
            setMonthValue('');
          }}
        />
        <button type="button" className="btn secondary" onClick={() => setSort((current) => (current === 'date_desc' ? 'date_asc' : 'date_desc'))}>
          {sort === 'date_desc' ? 'Newest first' : 'Oldest first'}
        </button>
        <button
          type="button"
          className="btn primary"
          onClick={() => {
            setEditing(null);
            setFormOpen(true);
          }}
        >
          <Plus size={16} />
          Add transaction
        </button>
      </div>
      <p className="result-count">
        {transactions.length} transaction{transactions.length === 1 ? '' : 's'}
        {refreshing ? ' · Updating…' : ''}
      </p>
      <section className="card">
        {loading ? (
          <LoadingState label="Loading transactions…" />
        ) : error ? (
          <ErrorState message={error} onRetry={() => void refresh()} />
        ) : transactions.length === 0 ? (
          <EmptyState
            icon={Receipt}
            title="No transactions found"
            description={filtersActive ? 'Try clearing a filter or searching for something else.' : 'Add your first income or expense.'}
            action={
              filtersActive ? (
                <button
                  type="button"
                  className="btn secondary"
                  onClick={() => {
                    setSearch('');
                    setType('');
                    setCategoryId('');
                    setMonthValue('');
                    setFrom('');
                    setTo('');
                    setSort('date_desc');
                  }}
                >
                  Clear filters
                </button>
              ) : (
                <button type="button" className="btn primary" onClick={() => setFormOpen(true)}>
                  Add transaction
                </button>
              )
            }
          />
        ) : (
          <div className="card-body flush">
            <TransactionTable
              transactions={transactions}
              onEdit={(transaction) => {
                setEditing(transaction);
                setFormOpen(true);
              }}
              onDelete={setPendingDelete}
            />
          </div>
        )}
      </section>
      <Modal
        open={formOpen}
        title={editing ? 'Edit transaction' : 'Add transaction'}
        description="Amounts are stored in your SpendWise database."
        onClose={() => {
          if (!saving) {
            setFormOpen(false);
            setEditing(null);
          }
        }}
      >
        <TransactionForm
          key={editing?.id ?? 'new'}
          categories={categories}
          initial={editing}
          submitting={saving}
          onCancel={() => {
            setFormOpen(false);
            setEditing(null);
          }}
          onSubmit={(values) => void handleSave(values)}
        />
      </Modal>
      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete transaction"
        message={pendingDelete ? `Delete “${pendingDelete.title}”? This cannot be undone.` : ''}
        confirmLabel="Delete"
        busy={saving}
        onClose={() => setPendingDelete(null)}
        onConfirm={() => void handleDelete()}
      />
    </div>
  );
}
