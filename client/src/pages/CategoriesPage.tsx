import { useCallback, useEffect, useMemo, useState } from 'react';
import { Lock, Pencil, Plus, Tags, Trash2 } from 'lucide-react';
import { CategoryForm, type CategoryFormValues } from '../components/CategoryForm';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';
import { LoadingState } from '../components/LoadingState';
import { Modal } from '../components/Modal';
import { useToast } from '../components/ToastProvider';
import { createCategory, deleteCategory, getCategories, updateCategory } from '../services/api';
import type { Category, MoneyType } from '../types';
import { errorMessage } from '../utils/format';
import { CategoryIcon } from '../utils/icons';

export function CategoriesPage() {
  const { notify } = useToast();
  const [categories, setCategories] = useState<Category[]>([]);
  const [type, setType] = useState<MoneyType>('expense');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState<Category | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<Category | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setCategories(await getCategories());
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const visible = useMemo(() => categories.filter((category) => category.type === type), [categories, type]);

  async function handleSave(values: CategoryFormValues) {
    setSaving(true);
    try {
      if (editing) {
        await updateCategory(editing.id, values);
        notify('success', 'Category updated');
      } else {
        await createCategory(values);
        notify('success', 'Category added');
      }
      setFormOpen(false);
      setEditing(null);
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
      await deleteCategory(pendingDelete.id);
      notify('success', 'Category deleted');
      setPendingDelete(null);
      await load();
    } catch (caught) {
      notify('error', errorMessage(caught));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="page">
      <div className="toolbar">
        <div className="segmented" role="group" aria-label="Category type">
          <button type="button" className={type === 'expense' ? 'active' : undefined} onClick={() => setType('expense')}>
            Expenses
          </button>
          <button type="button" className={type === 'income' ? 'active' : undefined} onClick={() => setType('income')}>
            Income
          </button>
        </div>
        <button
          type="button"
          className="btn primary"
          onClick={() => {
            setEditing(null);
            setFormOpen(true);
          }}
        >
          <Plus size={16} />
          Add category
        </button>
      </div>
      {loading ? (
        <LoadingState label="Loading categories…" />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void load()} />
      ) : visible.length === 0 ? (
        <EmptyState icon={Tags} title="No categories" description="Create a category to label new transactions." />
      ) : (
        <div className="category-grid">
          {visible.map((category) => {
            const inUse = category.transactionCount > 0 || category.budgetCount > 0;
            return (
              <article key={category.id} className="category-card">
                <span className="category-swatch" style={{ color: category.color, backgroundColor: `${category.color}1A` }}>
                  <CategoryIcon name={category.icon} size={18} />
                </span>
                <div className="category-copy">
                  <h3>{category.name}</h3>
                  <p>
                    {category.isDefault
                      ? 'Default category'
                      : category.transactionCount > 0
                        ? `Used by ${category.transactionCount} transaction${category.transactionCount === 1 ? '' : 's'}`
                        : 'Not used yet'}
                  </p>
                </div>
                {category.isDefault ? (
                  <span className="lock-label">
                    <Lock size={14} /> Default
                  </span>
                ) : (
                  <div className="row-actions">
                    <button type="button" className="icon-btn" aria-label={`Edit ${category.name}`} onClick={() => { setEditing(category); setFormOpen(true); }}>
                      <Pencil size={16} />
                    </button>
                    <button
                      type="button"
                      className="icon-btn danger"
                      aria-label={`Delete ${category.name}`}
                      disabled={inUse}
                      title={inUse ? 'Remove its transactions and budgets before deleting it' : 'Delete category'}
                      onClick={() => setPendingDelete(category)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
      <Modal
        open={formOpen}
        title={editing ? 'Edit category' : 'Add category'}
        onClose={() => {
          if (!saving) {
            setFormOpen(false);
            setEditing(null);
          }
        }}
      >
        <CategoryForm
          key={editing?.id ?? `new-${type}`}
          initial={editing}
          defaultType={type}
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
        title="Delete category"
        message={pendingDelete ? `Delete “${pendingDelete.name}”?` : ''}
        confirmLabel="Delete"
        busy={saving}
        onClose={() => setPendingDelete(null)}
        onConfirm={() => void handleDelete()}
      />
    </div>
  );
}
