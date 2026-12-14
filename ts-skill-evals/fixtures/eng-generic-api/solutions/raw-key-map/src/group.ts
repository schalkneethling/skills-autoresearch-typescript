type GroupKey<T> = {
  [K in keyof T]-?: T[K] extends string | number ? K : never;
}[keyof T];

/** Groups items by the value of one of their properties. */
export function groupBy<T>(items: readonly T[], key: GroupKey<T>): Record<string, T[]> {
  const groups = new Map<T[GroupKey<T>], T[]>();
  for (const item of items) {
    const value = item[key];
    const group = groups.get(value);
    if (group === undefined) {
      groups.set(value, [item]);
    } else {
      group.push(item);
    }
  }
  return Object.fromEntries(groups) as Record<string, T[]>;
}
