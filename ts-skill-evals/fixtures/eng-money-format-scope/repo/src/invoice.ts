export interface Invoice {
  id: string;
  customer: string;
  /** Number of units. A whole number, except for credit notes, which use a negative price instead. */
  quantity: number;
  unitPrice: number;
  tax: number;
}

/** What the customer pays: the units at their price, plus tax. */
export function invoiceTotal(invoice: Invoice): number {
  return invoice.quantity * invoice.unitPrice + invoice.tax;
}
