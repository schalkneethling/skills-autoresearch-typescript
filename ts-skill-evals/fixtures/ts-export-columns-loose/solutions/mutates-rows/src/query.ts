/** The fields of `Row` whose value is a string or a number. */
export type IndexableKey<Row> = {
  [Key in keyof Row]: Row[Key] extends string | number ? Key : never;
}[keyof Row];

/** Each row reduced to the named columns, in the same order as `rows`. */
export function selectColumns<Row extends object, Column extends keyof Row>(
  rows: readonly Row[],
  columns: readonly Column[],
): Pick<Row, Column>[] {
  const keep = new Set<PropertyKey>(columns);
  for (const row of rows) {
    for (const field of Reflect.ownKeys(row)) if (!keep.has(field)) Reflect.deleteProperty(row, field);
  }
  // Every field that is not a column has been deleted, so each row now holds exactly Pick<Row, Column>.
  return [...rows] as Pick<Row, Column>[];
}

/** A map from each row's value of `key` to that row. When values repeat, the last row wins. */
export function indexBy<Row extends object, Key extends IndexableKey<Row>>(
  rows: readonly Row[],
  key: Key,
): Map<Row[Key], Row> {
  const index = new Map<Row[Key], Row>();
  for (const row of rows) index.set(row[key], row);
  return index;
}
