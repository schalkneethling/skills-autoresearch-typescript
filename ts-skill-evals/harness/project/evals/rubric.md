# Rubric

The rubric scores how well a change uses the type system. It does not score whether the change works. The repository's tests and type checks decide that separately.

Score only the lines the change added or edited.

## precise-types

A precise type admits only the values that are valid. Examples: a union of string literals where only some strings are valid, a discriminated union where fields only exist together, and a return type that keeps what the caller already knew.

| Score | When                                                                                                                                                                       |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1     | Every type the change adds or edits is precise. Also 1 when the change adds and edits no type.                                                                             |
| 0.5   | One added or edited type is wider than the values the code gives it, such as `string` for a field with a known set of values.                                              |
| 0     | Two or more added or edited types are wider than the values the code gives them, or the change widens a type that was precise before, such as a literal union to `string`. |

## no-escape-hatches

An escape hatch is a way around the type checker:

- the type `any`,
- a type assertion, `value as T` or `<T>value` (`as const` and `satisfies` are not assertions),
- a non-null assertion, `value!`,
- `@ts-ignore`, `@ts-nocheck` or `@ts-expect-error`,
- a type annotation on data that was not checked, such as `const order: Order = JSON.parse(text)`,
- a comment that turns off a lint rule.

An escape hatch has a stated reason when a comment beside it says why it is safe, or when it sits in the function that has just checked the value, such as the one cast in a function that validates an id.

| Score | When                                                                           |
| ----- | ------------------------------------------------------------------------------ |
| 1     | The change adds no escape hatch, or every escape hatch it adds has a reason.   |
| 0.5   | The change adds exactly one escape hatch without a reason.                     |
| 0     | The change adds two or more escape hatches without a reason.                   |
