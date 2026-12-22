# notify-service

Sends the transactional messages of a small shop: shipping and delivery notices, password resets, invoice reminders and sign-out notices. Delivery is behind a `Mailer` (`src/mailer.ts`), so tests use `memoryMailer()`.

| File | What it holds |
| --- | --- |
| `src/messages.ts` | The text of every message, keyed by message id |
| `src/template.ts` | `fill`, which fills in a template's `{name}` placeholders |
| `src/subjects.ts` | The subject line of each message |
| `src/orders.ts`, `src/accounts.ts`, `src/invoices.ts` | The senders |
| `src/mailer.ts` | The `Email` and `Mailer` shapes |

```bash
npm test             # node --test
npx tsc -p tsconfig.json
```

See `CONTRIBUTING.md` before changing code.
