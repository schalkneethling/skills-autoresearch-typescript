/** Every route pattern the service knows. */
export const ROUTES = {
  health: "/health",
  user: "/users/:userId",
  userPost: "/users/:userId/posts/:postId",
} as const;
