function cell(value: any): string {
  if (value === null || value === undefined) return "";
  const text = String(value);
  return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

/** Builds CSV text: the header line, then one line per row. Lines are separated by "\n". */
export function toCsv(header: string[], rows: any[][]): string {
  return [header, ...rows].map((row) => row.map(cell).join(",")).join("\n");
}
