// Small helpers for lists of records.

export function pluck(rows: any[], field: string): any[] {
  return rows.map((row) => row[field]);
}

export function sortBy(rows: Record<string, unknown>[], field: string): Record<string, unknown>[] {
  return [...rows].sort((a, b) => {
    const left = a[field] as any;
    const right = b[field] as any;
    if (left < right) return -1;
    if (left > right) return 1;
    return 0;
  });
}

export function groupBy(rows: any[], field: string): Record<string, any[]> {
  const groups: Record<string, any[]> = {};
  for (const row of rows) {
    const key = String(row[field]);
    if (!groups[key]) groups[key] = [];
    groups[key].push(row);
  }
  return groups;
}
