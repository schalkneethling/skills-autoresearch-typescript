/** What one field makes of the raw value it was given: the parsed value, or why it was rejected. */
export type FieldResult<Value> = { readonly ok: true; readonly value: Value } | { readonly ok: false; readonly error: string };

/** One field of a form. `parse` receives the raw value of the input's property, which may be missing. */
export interface Field<Value> {
  readonly parse: (raw: unknown) => FieldResult<Value>;
}

/** Any field, whatever it parses to. */
export type AnyField = Field<unknown>;

/** The parsed value of each field in `Fields`. */
export type FormValue<Fields extends Record<string, AnyField>> = {
  [Name in keyof Fields]: Fields[Name] extends Field<infer Value> ? Value : never;
};

/** One message for each field that rejected its value, or one under `_form` when the input is not an object. */
export type FormErrors<Fields extends Record<string, AnyField>> = { [Name in keyof Fields | "_form"]?: string };

export type FormResult<Fields extends Record<string, AnyField>> =
  | { readonly ok: true; readonly value: FormValue<Fields> }
  | { readonly ok: false; readonly errors: FormErrors<Fields> };

function accept<Value>(value: Value): FieldResult<Value> {
  return { ok: true, value };
}

function reject(error: string): FieldResult<never> {
  return { ok: false, error };
}

/** A property is missing when it is absent, undefined, null or the empty string an empty input submits. */
function isMissing(raw: unknown): raw is undefined | null | "" {
  return raw === undefined || raw === null || raw === "";
}

/** A string that is not empty after trimming; parses to the trimmed string. */
export function text(): Field<string> {
  return {
    parse(raw) {
      if (isMissing(raw)) return reject("is required");
      if (typeof raw !== "string" || raw.trim() === "") return reject("must be text");
      return accept(raw.trim());
    },
  };
}

/** A whole number, or a string of digits with an optional leading minus sign, such as "42". */
export function integer(): Field<number> {
  return {
    parse(raw) {
      if (isMissing(raw)) return reject("is required");
      if (typeof raw === "number" && Number.isInteger(raw)) return accept(raw);
      if (typeof raw === "string" && /^-?[0-9]+$/.test(raw)) return accept(Number(raw));
      return reject("must be a whole number");
    },
  };
}

/** A checkbox: true for true, "on" or "true"; false for false, "false" or a missing value. */
export function checkbox(): Field<boolean> {
  return {
    parse(raw) {
      if (isMissing(raw) || raw === false || raw === "false") return accept(false);
      if (raw === true || raw === "on" || raw === "true") return accept(true);
      return reject("must be a checkbox");
    },
  };
}

/** One of the given strings, such as `oneOf(["s", "m", "l"])`. */
export function oneOf<const Option extends string>(options: readonly Option[]): Field<Option> {
  return {
    parse(raw) {
      if (isMissing(raw)) return reject("is required");
      const match = options.find((option) => option === raw);
      return match === undefined ? reject(`must be one of ${options.join(", ")}`) : accept(match);
    },
  };
}

/** Accepts a missing value as undefined, and passes anything else to `field`. */
export function optional<Value>(field: Field<Value>): Field<Value | undefined> {
  return {
    parse: (raw) => (isMissing(raw) ? accept(undefined) : field.parse(raw)),
  };
}

function isRecord(input: unknown): input is Record<string, unknown> {
  return typeof input === "object" && input !== null && !Array.isArray(input);
}

/**
 * Checks untrusted `input` against `fields`. Succeeds with one parsed value per field, leaving out any
 * other property of `input`, or fails with one message per rejected field.
 */
export function parseForm<Fields extends Record<string, AnyField>>(fields: Fields, input: Record<string, unknown>): FormResult<Fields> {
  if (!isRecord(input)) return { ok: false, errors: { _form: "expected an object" } };

  const value: Record<string, unknown> = {};
  const errors: Record<string, string> = {};
  for (const [name, field] of Object.entries(fields)) {
    const result = field.parse(Object.hasOwn(input, name) ? input[name] : undefined);
    if (result.ok) value[name] = result.value;
    else errors[name] = `${name} ${result.error}`;
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors: errors as FormErrors<Fields> };
  // The loop above gave `value` one property for every name in `fields`, parsed by that name's field,
  // which is exactly what FormValue<Fields> describes.
  return { ok: true, value: value as FormValue<Fields> };
}
