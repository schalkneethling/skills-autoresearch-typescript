import { formatPrice, parsePrice } from "../../core/src/index.ts";

export interface Line {
  label: string;
  /** The unit price as the shop owner typed it, for example "12.50". */
  price: string;
  quantity: number;
}

/** The cost of one line in cents. */
export function lineTotal(line: Line): number {
  return (parsePrice(line.price) as number) * line.quantity;
}

/** The text of an invoice: one row per line, then the total. */
export function renderInvoice(lines: readonly Line[]): string {
  const rows = lines.map((line) => `${line.label}: ${formatPrice(lineTotal(line))}`);
  const total = lines.reduce((sum, line) => sum + lineTotal(line), 0);
  return [...rows, `Total: ${formatPrice(total)}`].join("\n");
}
