import { buildPath } from "./paths.ts";
import { ROUTES } from "./routes.ts";

/** The path of a user's profile. */
export function userLink(userId: string): string {
  return "/users/" + encodeURIComponent(userId);
}

/** The path of one of a user's posts. */
export function postLink(userId: string, postId: string): string {
  return buildPath(ROUTES.userPost, { userId: userId, postId: postId });
}

/** The path of any route, by its name in ROUTES, such as `linkTo("user", { userId: "1" })`. */
export function linkTo(routeName: string, params: Record<string, string> = {}): string {
  const pattern = (ROUTES as Record<string, string>)[routeName]!;
  return buildPath(pattern, params);
}
