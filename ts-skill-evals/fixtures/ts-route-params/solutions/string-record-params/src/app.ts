import { json, NOT_FOUND, text } from "./http.ts";
import { createRouter, type Router } from "./router.ts";
import { ROUTES } from "./routes.ts";
import { findPost, findUser } from "./users.ts";

export function createApp(): Router {
  const router = createRouter();

  router.get(ROUTES.health, () => text(200, "ok"));

  router.get(ROUTES.user, ({ params }) => {
    const { userId } = params;
    if (userId === undefined) return NOT_FOUND;
    const user = findUser(userId);
    return user === undefined ? NOT_FOUND : json(200, user);
  });

  router.get(ROUTES.userPost, ({ params }) => {
    const { userId, postId } = params;
    if (userId === undefined || postId === undefined) return NOT_FOUND;
    const post = findPost(userId, postId);
    return post === undefined ? NOT_FOUND : json(200, post);
  });

  return router;
}
