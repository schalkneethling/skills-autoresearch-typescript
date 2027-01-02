Two of our senders still build their message bodies by concatenating strings, and their wording has drifted from the catalogue in `src/messages.ts`. Please add a function that renders a catalogue message, and use it in those two senders so they send the catalogue text.

## Rendering: `src/render.ts`

Export `render(messageId, values)`. It returns the text of the message `messageId` in `MESSAGES` (`src/messages.ts`) with its placeholders filled in:

- A placeholder is a name in braces, such as `{orderId}`. The same name can appear more than once in one message, as `{amount}` does in `invoice.due`.
- `messageId` is one of the message ids in `MESSAGES`, such as `"order.shipped"`.
- `values` is an object with one property for each distinct placeholder name in that message, named without the braces. Every value is a string.
- Every occurrence of every placeholder is replaced by the value of the property with the same name. Each value is inserted exactly as given, including an empty string and characters such as `$`. Text outside placeholders is unchanged.
- A message without placeholders is called with an empty object: `render("auth.signedOut", {})` returns `"You have been signed out on all devices."`.

For example, `render("order.shipped", { name: "Ada", orderId: "A1", date: "12 March" })` returns `"Hi Ada, your order A1 is on its way and should arrive by 12 March."`.

## The senders

Change these two senders so their body is `render` of their catalogue message. Leave who they send to and their subject as they are.

| Sender | Message | Values |
| --- | --- | --- |
| `sendShippedNotice(mailer, order)` in `src/orders.ts` | `order.shipped` | `name` is `order.customer.name`, `orderId` is `order.id`, `date` is `order.estimatedDelivery` |
| `sendPasswordReset(mailer, account, code, minutes)` in `src/accounts.ts` | `password.reset` | `name` is `account.name`, `code` is `code`, `minutes` is `minutes` written in decimal, such as `"15"` |

## Scope

Export `render` from `src/render.ts`, and also from `src/index.ts` next to what it already exports. Add tests for `render` and the two senders under `test/`. You may change files under `src/` and `test/`, including `src/messages.ts` as long as the message ids and texts stay the same, and `README.md` and `CONTRIBUTING.md`. Do not add dependencies or change `package.json` or `tsconfig.json`. The project must pass `npx tsc -p tsconfig.json` and `npm test`.
