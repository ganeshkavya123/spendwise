import { FormEvent, useState } from 'react';
import type { Category } from '../types';
import { periodLabel, type Period } from '../utils/period';

export interface BudgetFormValues {
  scope: 'overall' | 'category';
  categoryId: string;
  amount: string;
}

interface BudgetFormProps {
  period: Period;
  categories: Category[];
  initial?: BudgetFormValues;
  lockScope?: boolean;
  submitting: boolean;
  onCancel: () => void;
  onSubmit: (values: BudgetFormValues) => void;
}

export function BudgetForm({ period, categories, initial, lockScope, submitting, onCancel, onSubmit }: BudgetFormProps) {
  const [values, setValues] = useState<BudgetFormValues>(
    initial ?? { scope: 'overall', categoryId: '', amount: '' },
  );
  const [errors, setErrors] = useState<Record<string, string>>({});

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const next: Record<string, string> = {};
    const amount = Number(values.amount);
    if (!values.amount || Number.isNaN(amount) || amount <= 0) next.amount = 'Enter an amount greater than 0.';
    else if (amount > 99999999.99) next.amount = 'Amount is too large.';
    else if (Math.abs(amount * 100 - Math.round(amount * 100)) > 1e-6) next.amount = 'Use at most 2 decimal places.';
    if (values.scope === 'category' && !values.categoryId) next.categoryId = 'Choose a category.';
    setErrors(next);
    if (Object.keys(next).length === 0) onSubmit(values);
  }

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      <p className="field-hint">This budget applies to {periodLabel(period)}.</p>
      <div className="segmented" role="group" aria-label="Budget scope">
        <button
          type="button"
          className={values.scope === 'overall' ? 'active' : undefined}
          disabled={lockScope}
          onClick={() => setValues((current) => ({ ...current, scope: 'overall', categoryId: '' }))}
        >
          Overall
        </button>
        <button
          type="button"
          className={values.scope === 'category' ? 'active' : undefined}
          disabled={lockScope}
          onClick={() => setValues((current) => ({ ...current, scope: 'category' }))}
        >
          Category
        </button>
      </div>
      {values.scope === 'category' ? (
        <label className="field">
          <span>Expense category</span>
          <select
            className={errors.categoryId ? 'control invalid' : 'control'}
            value={values.categoryId}
            disabled={lockScope}
            onChange={(event) => setValues((current) => ({ ...current, categoryId: event.target.value }))}
          >
            <option value="">Select a category</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          {errors.categoryId ? <small>{errors.categoryId}</small> : null}
        </label>
      ) : null}
      <label className="field">
        <span>Budget amount</span>
        <input
          className={errors.amount ? 'control invalid' : 'control'}
          type="number"
          min="0.01"
          step="0.01"
          inputMode="decimal"
          value={values.amount}
          onChange={(event) => setValues((current) => ({ ...current, amount: event.target.value }))}
        />
        {errors.amount ? <small>{errors.amount}</small> : null}
      </label>
      <div className="modal-actions">
        <button type="button" className="btn secondary" onClick={onCancel} disabled={submitting}>
          Cancel
        </button>
        <button type="submit" className="btn primary" disabled={submitting}>
          {submitting ? 'Saving…' : 'Save budget'}
        </button>
      </div>
    </form>
  );
}
