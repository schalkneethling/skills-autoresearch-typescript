/** Groups items by the value of one of their properties. */
export function groupBy<T, K extends keyof T>(items: readonly T[], key: K): Record<string, T[]> {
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
