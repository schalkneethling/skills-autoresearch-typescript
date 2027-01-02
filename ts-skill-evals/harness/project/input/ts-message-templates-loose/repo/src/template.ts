/** Replaces `{key}` in a template with values[key]. */
export function fill(template: string, values: any): string {
  let result = template;
  for (const key of Object.keys(values)) {
    result = result.split("{" + key + "}").join(values[key]);
  }
  return result;
}
