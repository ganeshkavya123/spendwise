import type { BudgetStatus } from '../types';
import { cx } from '../utils/format';

interface ProgressBarProps {
  value: number;
  status: BudgetStatus;
}

export function ProgressBar({ value, status }: ProgressBarProps) {
  const width = Math.max(0, Math.min(value, 100));
  return (
    <div
      className={cx('progress', `is-${status}`)}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(value)}
    >
      <span style={{ width: `${width}%` }} />
    </div>
  );
}
