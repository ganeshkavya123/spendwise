import { FormEvent, useMemo, useState } from 'react';
import type { Category, MoneyType, Transaction } from '../types';
import { formatRecorded } from '../utils/format';
import { todayInput } from '../utils/period';

export interface TransactionFormValues {
  title: string;
  description: string;
  amount: string;
  type: MoneyType;
  categoryId: string;
  transactionDate: string;
}

interface TransactionFormProps {
  categories: Category[];
  initial?: Transaction | null;
  submitting: boolean;
  onCancel: () => void;
  onSubmit: (values: TransactionFormValues) => void;
}

function emptyValues(): TransactionFormValues {
  return {
    title: '',
    description: '',
    amount: '',
    type: 'expense',
    categoryId: '',
    transactionDate: todayInput(),
  };
}

function fromTransaction(transaction: Transaction): TransactionFormValues {
  return {
    title: transaction.title,
    description: transaction.description ?? '',
    amount: String(transaction.amount),
    type: transaction.type,
    categoryId: String(transaction.categoryId),
    transactionDate: transaction.transactionDate.slice(0, 10),
  };
}

function validate(values: TransactionFormValues): Record<string, string> {
  const errors: Record<string, string> = {};
  const title = values.title.trim();
  if (!title) errors.title = 'Title is required.';
  else if (title.length > 120) errors.title = 'Title must be 120 characters or fewer.';
  if (values.description.trim().length > 500) errors.description = 'Description must be 500 characters or fewer.';
  const amount = Number(values.amount);
  if (!values.amount || Number.isNaN(amount) || amount <= 0) errors.amount = 'Enter an amount greater than 0.';
  else if (amount > 99999999.99) errors.amount = 'Amount is too large.';
  else if (Math.abs(amount * 100 - Math.round(amount * 100)) > 1e-6) errors.amount = 'Use at most 2 decimal places.';
  if (!values.categoryId) errors.categoryId = 'Choose a category.';
  if (!values.transactionDate) errors.transactionDate = 'Choose a date.';
  return errors;
}

export function TransactionForm({ categories, initial, submitting, onCancel, onSubmit }: TransactionFormProps) {
  const [values, setValues] = useState<TransactionFormValues>(initial ? fromTransaction(initial) : emptyValues());
  const [errors, setErrors] = useState<Record<string, string>>({});
  const matching = useMemo(
    () => categories.filter((category) => category.type === values.type),
    [categories, values.type],
  );

  function update<K extends keyof TransactionFormValues>(key: K, value: TransactionFormValues[K]) {
    setValues((current) => {
      const next = { ...current, [key]: value };
      if (key === 'type') {
        const stillValid = categories.some((category) => category.type === value && String(category.id) === current.categoryId);
        if (!stillValid) next.categoryId = '';
      }
      return next;
    });
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const nextErrors = validate(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) onSubmit(values);
  }

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      <label className="field">
        <span>Title</span>
        <input
          className={errors.title ? 'control invalid' : 'control'}
          value={values.title}
          maxLength={120}
          onChange={(event) => update('title', event.target.value)}
        />
        {errors.title ? <small>{errors.title}</small> : null}
      </label>
      <label className="field">
        <span>Description</span>
        <textarea
          className={errors.description ? 'control invalid' : 'control'}
          value={values.description}
          maxLength={500}
          rows={3}
          onChange={(event) => update('description', event.target.value)}
        />
        {errors.description ? <small>{errors.description}</small> : null}
      </label>
      <div className="form-grid">
        <label className="field">
          <span>Amount</span>
          <input
            className={errors.amount ? 'control invalid' : 'control'}
            type="number"
            min="0.01"
            step="0.01"
            inputMode="decimal"
            value={values.amount}
            onChange={(event) => update('amount', event.target.value)}
          />
          {errors.amount ? <small>{errors.amount}</small> : null}
        </label>
        <label className="field">
          <span>Date</span>
          <input
            className={errors.transactionDate ? 'control invalid' : 'control'}
            type="date"
            value={values.transactionDate}
            onChange={(event) => update('transactionDate', event.target.value)}
          />
          {errors.transactionDate ? <small>{errors.transactionDate}</small> : null}
        </label>
      </div>
      <div className="segmented" role="group" aria-label="Transaction type">
        {(['expense', 'income'] as const).map((type) => (
          <button
            key={type}
            type="button"
            className={values.type === type ? 'active' : undefined}
            onClick={() => update('type', type)}
          >
            {type === 'expense' ? 'Expense' : 'Income'}
          </button>
        ))}
      </div>
      <label className="field">
        <span>Category</span>
        <select
          className={errors.categoryId ? 'control invalid' : 'control'}
          value={values.categoryId}
          onChange={(event) => update('categoryId', event.target.value)}
        >
          <option value="">Select a category</option>
          {matching.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
        {errors.categoryId ? <small>{errors.categoryId}</small> : null}
      </label>
      {initial ? <p className="field-hint">Added {formatRecorded(initial.createdAt)}</p> : null}
      <div className="modal-actions">
        <button type="button" className="btn secondary" onClick={onCancel} disabled={submitting}>
          Cancel
        </button>
        <button type="submit" className="btn primary" disabled={submitting}>
          {submitting ? 'Saving…' : initial ? 'Save changes' : 'Add transaction'}
        </button>
      </div>
    </form>
  );
}
