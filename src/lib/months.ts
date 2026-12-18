export function lastMonths(count: number) {
  const now = new Date();
  return Array.from({ length: count }, (_, i) => {
    const date = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - (count - 1 - i), 1));
    return date.toISOString().slice(0, 7);
  });
}

export function fillMonths<T extends { month: string }>(rows: T[], keys: string[], count = 6) {
  const byMonth = new Map(rows.map((row) => [row.month, row]));
  return lastMonths(count).map((month) => {
    const row = byMonth.get(month) as Record<string, unknown> | undefined;
    return Object.fromEntries([["month", month], ...keys.map((key) => [key, Number(row?.[key] ?? 0)])]) as Record<string, number | string>;
  });
}
