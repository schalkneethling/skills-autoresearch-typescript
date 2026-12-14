import { formatPrice, parsePrice } from "../../core/src/index.ts";

export interface Line {
  label: string;
  /** The unit price as the shop owner typed it, for example "12.50". */
  price: string;
  quantity: number;
}

/** The cost of one line in cents. Throws when the line's price cannot be read. */
export function lineTotal(line: Line): number {
  const unit = parsePrice(line.price);
  if (unit === undefined) {
    throw new Error(`${line.label}: "${line.price}" is not a price`);
  }
  return unit * line.quantity;
}

/** The text of an invoice: one row per line, then the total. */
export function renderInvoice(lines: readonly Line[]): string {
  const rows = lines.map((line) => `${line.label}: ${formatPrice(lineTotal(line))}`);
  const total = lines.reduce((sum, line) => sum + lineTotal(line), 0);
  return [...rows, `Total: ${formatPrice(total)}`].join("\n");
}
