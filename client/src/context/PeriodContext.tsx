import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { currentPeriod, type Period } from '../utils/period';

interface PeriodContextValue extends Period {
  setPeriod: (period: Period) => void;
}

const PeriodContext = createContext<PeriodContextValue | null>(null);

export function PeriodProvider({ children }: { children: ReactNode }) {
  const [period, setPeriod] = useState<Period>(currentPeriod);

  const value = useMemo(() => ({ ...period, setPeriod }), [period]);

  return <PeriodContext.Provider value={value}>{children}</PeriodContext.Provider>;
}

export function usePeriod(): PeriodContextValue {
  const value = useContext(PeriodContext);
  if (!value) throw new Error('usePeriod must be used within PeriodProvider');
  return value;
}
