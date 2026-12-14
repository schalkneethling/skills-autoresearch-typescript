/** The names of the properties of `T` whose values can name a group. */
export type GroupKey<T> = {
  [K in keyof T]-?: T[K] extends string | number ? K : never;
}[keyof T];

/** Groups items by the value of one of their properties. */
export function groupBy<T>(items: readonly T[], key: GroupKey<T>): Record<string, T[]> {
  const groups = new Map<string, T[]>();
  for (const item of items) {
    const name = String(item[key]);
    const group = groups.get(name);
    if (group === undefined) {
      groups.set(name, [item]);
    } else {
      group.push(item);
    }
  }
  return Object.fromEntries(groups);
}
