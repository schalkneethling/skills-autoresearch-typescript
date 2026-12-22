// What callers of the router can and cannot write. Every handler below is written without type
// annotations, the way application code writes them, so its parameter types come from the router.
import { createRouter, NOT_FOUND, ROUTES, text, type Response } from "../src/index.ts";

const router = createRouter();

// One named segment: its value is a plain string, and no other name exists.
router.get("/users/:userId", ({ params, query }) => {
  const userId: string = params.userId;
  // @ts-expect-error the pattern has no :id segment
  const misspelt: unknown = params.id;
  const tab: string | null = query.get("tab");
  return text(200, `${userId} ${String(misspelt)} ${String(tab)}`);
});

// Two named segments, from a shared pattern constant.
router.get(ROUTES.userPost, ({ params }) => {
  const userId: string = params.userId;
  const postId: string = params.postId;
  // @ts-expect-error the pattern has no :id segment
  const misspelt: unknown = params.id;
  return text(200, `${userId} ${postId} ${String(misspelt)}`);
});

// No named segments: there is nothing to read.
router.get(ROUTES.health, ({ params }) => {
  // @ts-expect-error the pattern has no named segments
  const missing: unknown = params.userId;
  return text(200, String(missing));
});

// post gives handlers the same information as get.
router.post("/users/:userId/posts", ({ params }) => {
  const userId: string = params.userId;
  // @ts-expect-error the pattern has no :postId segment
  const misspelt: unknown = params.postId;
  return text(201, `${userId} ${String(misspelt)}`);
});

// A handler must return a Response.
// @ts-expect-error a handler returns a Response, not text
router.get("/text", () => "ok");
// @ts-expect-error a handler returns a Response, not nothing
router.get("/nothing", () => {});

// handle takes an IncomingRequest and returns a Response.
const response: Response = router.handle({ method: "GET", url: "/users/1" });
// @ts-expect-error the service answers only GET and POST
router.handle({ method: "PATCH", url: "/users/1" });
void [response, NOT_FOUND];
