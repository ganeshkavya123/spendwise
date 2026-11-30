import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Header } from '../components/Header';
import { Sidebar } from '../components/Sidebar';

export function AppLayout() {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  return (
    <div className="app-shell">
      <Sidebar open={open} onNavigate={() => setOpen(false)} />
      {open ? <button type="button" className="nav-backdrop" aria-label="Close navigation" onClick={() => setOpen(false)} /> : null}
      <div className="app-main">
        <div className="app-content">
          <RouteHeader onMenu={() => setOpen(true)} />
          <Outlet />
        </div>
      </div>
    </div>
  );
}

function RouteHeader({ onMenu }: { onMenu: () => void }) {
  return <Header onMenu={onMenu} />;
}
