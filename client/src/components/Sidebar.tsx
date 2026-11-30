import { ArrowLeftRight, LayoutDashboard, PieChart, Tags, Wallet } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { cx } from '../utils/format';

const NAV = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/transactions', label: 'Transactions', icon: ArrowLeftRight, end: false },
  { to: '/budgets', label: 'Budgets', icon: PieChart, end: false },
  { to: '/categories', label: 'Categories', icon: Tags, end: false },
];

interface SidebarProps {
  open: boolean;
  onNavigate: () => void;
}

export function Sidebar({ open, onNavigate }: SidebarProps) {
  return (
    <aside className={cx('sidebar', open && 'open')}>
      <NavLink to="/" className="brand" end onClick={onNavigate}>
        <span className="brand-mark">
          <Wallet size={18} />
        </span>
        <span>
          <strong>SpendWise</strong>
          <small>Personal finance</small>
        </span>
      </NavLink>
      <nav className="side-nav" aria-label="Primary">
        {NAV.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) => cx('nav-link', isActive && 'active')}
            onClick={onNavigate}
          >
            <item.icon size={18} strokeWidth={1.75} />
            {item.label}
          </NavLink>
        ))}
      </nav>
      <p className="side-note">Your numbers stay in your own database.</p>
    </aside>
  );
}
