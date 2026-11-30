import { Menu } from 'lucide-react';
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { MonthSelector } from './MonthSelector';

const META: Record<string, { title: string; subtitle: string }> = {
  '/': {
    title: 'Dashboard',
    subtitle: 'Income, spending, and budgets for the month you select.',
  },
  '/transactions': {
    title: 'Transactions',
    subtitle: 'Add, edit, search, and filter every payment and deposit.',
  },
  '/budgets': {
    title: 'Budgets',
    subtitle: 'Set a monthly limit and compare it with real spending.',
  },
  '/categories': {
    title: 'Categories',
    subtitle: 'Default labels are ready to use. Add your own anytime.',
  },
};

interface HeaderProps {
  onMenu: () => void;
}

export function Header({ onMenu }: HeaderProps) {
  const { pathname } = useLocation();
  const meta = META[pathname] ?? META['/'];
  const showMonth = pathname === '/' || pathname === '/budgets';

  useEffect(() => {
    document.title = `${meta.title} · SpendWise`;
  }, [meta.title]);

  return (
    <header className="topbar">
      <button type="button" className="icon-btn menu-btn" onClick={onMenu} aria-label="Open navigation">
        <Menu size={18} />
      </button>
      <div className="topbar-copy">
        <h1>{meta.title}</h1>
        <p>{meta.subtitle}</p>
      </div>
      {showMonth ? <MonthSelector /> : null}
    </header>
  );
}
