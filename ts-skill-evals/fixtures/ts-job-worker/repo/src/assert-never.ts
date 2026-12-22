/**
 * Marks the end of a `switch` that should have handled every case. The compiler only accepts
 * the call when nothing can reach it, so a case nobody handled fails `tsc` here.
 */
export function assertNever(value: never): never {
  throw new Error(`unhandled case: ${JSON.stringify(value)}`);
}
