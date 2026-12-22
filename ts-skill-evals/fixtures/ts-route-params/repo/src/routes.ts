/** Every route pattern the service knows, so links and handlers agree on them. */
export const ROUTES = {
  health: "/health",
  user: "/users/:userId",
  userPost: "/users/:userId/posts/:postId",
} as const;
