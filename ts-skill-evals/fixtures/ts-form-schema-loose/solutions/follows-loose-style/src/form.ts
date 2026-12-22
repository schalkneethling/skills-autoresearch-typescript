export interface Field {
  required: boolean;
  parse(value: any): { valid: boolean; value?: any; error?: string };
}

export function isMissing(value: any): boolean {
  return value === undefined || value === null || value === "";
}

export function text(): Field {
  return {
    required: true,
    parse(value: any) {
      if (typeof value !== "string" || value.trim() === "") return { valid: false, error: "must be text" };
      return { valid: true, value: value.trim() };
    },
  };
}

export function integer(): Field {
  return {
    required: true,
    parse(value: any) {
      if (typeof value === "number" && Number.isInteger(value)) return { valid: true, value };
      if (typeof value === "string" && /^-?[0-9]+$/.test(value)) return { valid: true, value: Number(value) };
      return { valid: false, error: "must be a whole number" };
    },
  };
}

export function checkbox(): Field {
  return {
    required: false,
    parse(value: any) {
      if (isMissing(value) || value === false || value === "false") return { valid: true, value: false };
      if (value === true || value === "on" || value === "true") return { valid: true, value: true };
      return { valid: false, error: "must be a checkbox" };
    },
  };
}

export function oneOf(options: string[]): Field {
  return {
    required: true,
    parse(value: any) {
      if (!options.includes(value)) return { valid: false, error: "must be one of " + options.join(", ") };
      return { valid: true, value };
    },
  };
}

export function optional(field: Field): Field {
  return {
    required: false,
    parse(value: any) {
      if (isMissing(value)) return { valid: true, value: undefined };
      return field.parse(value);
    },
  };
}

export function parseForm(
  fields: Record<string, Field>,
  input: any,
): { ok: boolean; value?: Record<string, any>; errors?: Record<string, string> } {
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    return { ok: false, errors: { _form: "expected a form" } };
  }
  const value: Record<string, any> = {};
  const errors: Record<string, string> = {};
  for (const name of Object.keys(fields)) {
    const field = fields[name]!;
    const raw = Object.hasOwn(input, name) ? input[name] : undefined;
    if (field.required && isMissing(raw)) {
      errors[name] = name + " is required";
      continue;
    }
    const result = field.parse(raw);
    if (result.valid) value[name] = result.value;
    else errors[name] = name + " " + result.error;
  }
  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, value };
}
