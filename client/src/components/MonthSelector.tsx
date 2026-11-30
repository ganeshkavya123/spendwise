import { fromMonthValue, toMonthValue } from '../utils/period';
import { usePeriod } from '../context/PeriodContext';

export function MonthSelector() {
  const { month, year, setPeriod } = usePeriod();

  return (
    <label className="month-select">
      <span>Month</span>
      <input
        type="month"
        value={toMonthValue({ month, year })}
        min="2000-01"
        max="2100-12"
        onChange={(event) => {
          const next = fromMonthValue(event.target.value);
          if (next) setPeriod(next);
        }}
      />
    </label>
  );
}
