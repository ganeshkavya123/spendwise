export function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function moneyString(value: number): string {
  return roundMoney(value).toFixed(2);
}

export function budgetStatus(percent: number): 'ok' | 'warning' | 'over' {
  if (percent >= 100) return 'over';
  if (percent >= 80) return 'warning';
  return 'ok';
}
