/** Groups items by the value of one of their properties. */
export function groupBy<T extends Record<string, any>>(items: readonly T[], key: string): Record<string, any[]> {
  const groups = new Map<string, any[]>();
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
