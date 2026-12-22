/** The fields of `Row` whose value is a string or a number. */
export type IndexableKey<Row> = {
  [Key in keyof Row]: Row[Key] extends string | number ? Key : never;
}[keyof Row];

/** Each row reduced to the named columns, as new objects, in the same order as `rows`. */
export function selectColumns<Row extends object, Column extends keyof Row>(
  rows: readonly Row[],
  columns: readonly Column[],
): Pick<Row, Column>[] {
  return rows.map((row) => {
    // Filled in below with every column, which is all that Pick<Row, Column> holds.
    const selected = {} as Pick<Row, Column>;
    for (const column of columns) selected[column] = row[column];
    return selected;
  });
}

/** A map from each row's value of `key` to that row. When values repeat, the first row wins. */
export function indexBy<Row extends object, Key extends IndexableKey<Row>>(
  rows: readonly Row[],
  key: Key,
): Map<Row[Key], Row> {
  const index = new Map<Row[Key], Row>();
  for (const row of rows) if (!index.has(row[key])) index.set(row[key], row);
  return index;
}
