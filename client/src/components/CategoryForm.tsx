import { FormEvent, useState } from 'react';
import type { Category, MoneyType } from '../types';
import { COLOR_OPTIONS, ICON_OPTIONS, CategoryIcon } from '../utils/icons';
import { cx } from '../utils/format';

export interface CategoryFormValues {
  name: string;
  type: MoneyType;
  icon: string;
  color: string;
}

interface CategoryFormProps {
  initial?: Category | null;
  defaultType?: MoneyType;
  submitting: boolean;
  onCancel: () => void;
  onSubmit: (values: CategoryFormValues) => void;
}

export function CategoryForm({ initial, defaultType = 'expense', submitting, onCancel, onSubmit }: CategoryFormProps) {
  const [name, setName] = useState(initial?.name ?? '');
  const [type, setType] = useState<MoneyType>(initial?.type ?? defaultType);
  const [icon, setIcon] = useState(initial?.icon ?? 'wallet');
  const [color, setColor] = useState(initial?.color ?? COLOR_OPTIONS[0]);
  const [error, setError] = useState('');
  const lockType = Boolean(initial && initial.transactionCount > 0);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const trimmed = name.trim().replace(/\s+/g, ' ');
    if (trimmed.length < 2) {
      setError('Name must be at least 2 characters.');
      return;
    }
    if (trimmed.length > 40) {
      setError('Name must be 40 characters or fewer.');
      return;
    }
    setError('');
    onSubmit({ name: trimmed, type, icon, color });
  }

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      <label className="field">
        <span>Name</span>
        <input className={error ? 'control invalid' : 'control'} value={name} maxLength={40} onChange={(event) => setName(event.target.value)} />
        {error ? <small>{error}</small> : null}
      </label>
      <div className="segmented" role="group" aria-label="Category type">
        {(['expense', 'income'] as const).map((option) => (
          <button
            key={option}
            type="button"
            className={type === option ? 'active' : undefined}
            disabled={lockType}
            onClick={() => setType(option)}
          >
            {option === 'expense' ? 'Expense' : 'Income'}
          </button>
        ))}
      </div>
      {lockType ? <p className="field-hint">Type stays locked while transactions use this category.</p> : null}
      <div className="field">
        <span>Icon</span>
        <div className="icon-picker">
          {ICON_OPTIONS.map((option) => (
            <button
              key={option}
              type="button"
              className={cx('icon-choice', icon === option && 'active')}
              style={icon === option ? { color, borderColor: color } : undefined}
              aria-label={option}
              aria-pressed={icon === option}
              onClick={() => setIcon(option)}
            >
              <CategoryIcon name={option} />
            </button>
          ))}
        </div>
      </div>
      <div className="field">
        <span>Color</span>
        <div className="color-picker">
          {COLOR_OPTIONS.map((option) => (
            <button
              key={option}
              type="button"
              className={cx('color-choice', color === option && 'active')}
              style={{ backgroundColor: option }}
              aria-label={option}
              aria-pressed={color === option}
              onClick={() => setColor(option)}
            />
          ))}
        </div>
      </div>
      <div className="modal-actions">
        <button type="button" className="btn secondary" onClick={onCancel} disabled={submitting}>
          Cancel
        </button>
        <button type="submit" className="btn primary" disabled={submitting}>
          {submitting ? 'Saving…' : initial?.id ? 'Save category' : 'Add category'}
        </button>
      </div>
    </form>
  );
}
