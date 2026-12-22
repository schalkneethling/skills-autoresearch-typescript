# workshop-bookings

Accepts the forms submitted on a pottery studio's website. It has no HTTP server of its own: the host process parses each request body and calls the handler for that form, then sends back the `Response` the handler returns.

| File | What it holds |
| --- | --- |
| `src/bookings.ts` | `handleBooking`, for the workshop booking form |
| `src/contact.ts` | `handleContact`, for the contact form |
| `src/validate.ts` | The checks each form's fields must pass |
| `src/studio.ts` | Seat prices and contact inboxes |
| `src/http.ts` | The response shape and the `json` helper |

A handler answers `400` with `{ "errors": { "<field>": "<message>" } }` when a field is wrong.

```bash
npm test             # node --test
npx tsc -p tsconfig.json
```

See `CONTRIBUTING.md` before changing code.
