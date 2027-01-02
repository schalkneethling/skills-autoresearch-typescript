import { buildPath } from "./paths.ts";
import { ROUTES } from "./routes.ts";

/** The path of a user's profile. */
export function userLink(userId: string): string {
  return buildPath(ROUTES.user, { userId });
}

/** The path of one of a user's posts. */
export function postLink(userId: string, postId: string): string {
  return buildPath(ROUTES.userPost, { userId, postId });
}
