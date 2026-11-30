const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export interface MonthPoint {
  year: number;
  month: number;
  label: string;
  fullLabel: string;
}

export function monthBounds(year: number, month: number): { start: string; end: string } {
  const start = new Date(Date.UTC(year, month - 1, 1));
  const end = new Date(Date.UTC(year, month, 1));
  return {
    start: start.toISOString().slice(0, 10),
    end: end.toISOString().slice(0, 10),
  };
}

export function lastSixMonths(year: number, month: number): MonthPoint[] {
  const points: Array<{ year: number; month: number }> = [];

  for (let offset = 5; offset >= 0; offset -= 1) {
    const date = new Date(Date.UTC(year, month - 1 - offset, 1));
    points.push({ year: date.getUTCFullYear(), month: date.getUTCMonth() + 1 });
  }

  const spansYears = points.some((point) => point.year !== points[0].year);
  const formatter = new Intl.DateTimeFormat('en-US', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });

  return points.map((point) => ({
    ...point,
    label: spansYears
      ? `${SHORT_MONTHS[point.month - 1]} '${String(point.year).slice(2)}`
      : SHORT_MONTHS[point.month - 1],
    fullLabel: formatter.format(new Date(Date.UTC(point.year, point.month - 1, 1))),
  }));
}

export function toDateString(value: string | Date): string {
  if (value instanceof Date) {
    const year = value.getFullYear();
    const month = String(value.getMonth() + 1).padStart(2, '0');
    const day = String(value.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
  return String(value).slice(0, 10);
}

export function toIsoDateTime(value: string | Date): string {
  const date = value instanceof Date ? value : new Date(value);
  return date.toISOString();
}
