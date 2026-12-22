export function selectColumns(rows: Record<string, unknown>[], columns: string[]): Record<string, unknown>[] {
  return rows.map((row) => {
    const out: Record<string, unknown> = {};
    for (const column of columns) {
      out[column] = row[column];
    }
    return out;
  });
}

export function indexBy(rows: Record<string, unknown>[], key: string): Map<string | number, Record<string, unknown>> {
  const map = new Map<string | number, Record<string, unknown>>();
  for (const row of rows) {
    map.set(row[key] as string | number, row);
  }
  return map;
}
