import type { LucideIcon } from 'lucide-react';

interface SummaryCardProps {
  label: string;
  value: string;
  hint: string;
  icon: LucideIcon;
  tone: 'income' | 'expense' | 'balance' | 'budget' | 'warning' | 'over';
}

export function SummaryCard({ label, value, hint, icon: Icon, tone }: SummaryCardProps) {
  return (
    <article className="summary-card">
      <div className="summary-top">
        <span className={`summary-icon ${tone}`}>
          <Icon size={18} />
        </span>
        <span>{label}</span>
      </div>
      <strong>{value}</strong>
      <p>{hint}</p>
    </article>
  );
}
