import { Pencil, Plus, Trash2 } from 'lucide-react';
import type { BudgetStatus } from '../types';
import { formatCurrency, formatPercent, statusLabel } from '../utils/format';
import { CategoryIcon } from '../utils/icons';
import { ProgressBar } from './ProgressBar';

interface BudgetCardProps {
  title: string;
  icon?: string | null;
  color?: string | null;
  amount: number | null;
  spent: number;
  remaining: number | null;
  percent: number | null;
  status?: BudgetStatus;
  onEdit?: () => void;
  onDelete?: () => void;
  onCreate?: () => void;
}

export function BudgetCard({
  title,
  icon,
  color,
  amount,
  spent,
  remaining,
  percent,
  status = 'ok',
  onEdit,
  onDelete,
  onCreate,
}: BudgetCardProps) {
  const unset = amount === null;

  return (
    <article className={`budget-card ${unset ? 'is-empty' : `is-${status}`}`}>
      <header>
        <div className="budget-identity">
          <span className="budget-icon" style={color ? { color, backgroundColor: `${color}1A` } : undefined}>
            <CategoryIcon name={icon || 'wallet'} size={16} />
          </span>
          <div>
            <h3>{title}</h3>
            <p>{unset ? 'No limit set' : statusLabel(status)}</p>
          </div>
        </div>
        <div className="row-actions">
          {onCreate ? (
            <button type="button" className="icon-btn" aria-label={`Set budget for ${title}`} onClick={onCreate}>
              <Plus size={16} />
            </button>
          ) : null}
          {onEdit ? (
            <button type="button" className="icon-btn" aria-label={`Edit ${title} budget`} onClick={onEdit}>
              <Pencil size={16} />
            </button>
          ) : null}
          {onDelete ? (
            <button type="button" className="icon-btn danger" aria-label={`Delete ${title} budget`} onClick={onDelete}>
              <Trash2 size={16} />
            </button>
          ) : null}
        </div>
      </header>
      {unset ? (
        <p className="budget-empty">Spent {formatCurrency(spent)} this month.</p>
      ) : (
        <>
          <div className="budget-figures">
            <div>
              <span>Budget</span>
              <strong>{formatCurrency(amount)}</strong>
            </div>
            <div>
              <span>Spent</span>
              <strong>{formatCurrency(spent)}</strong>
            </div>
            <div>
              <span>Remaining</span>
              <strong className={remaining !== null && remaining < 0 ? 'negative' : undefined}>
                {formatCurrency(remaining ?? 0)}
              </strong>
            </div>
          </div>
          <ProgressBar value={percent ?? 0} status={status} />
          <p className="budget-percent">{formatPercent(percent ?? 0)} used</p>
        </>
      )}
    </article>
  );
}
