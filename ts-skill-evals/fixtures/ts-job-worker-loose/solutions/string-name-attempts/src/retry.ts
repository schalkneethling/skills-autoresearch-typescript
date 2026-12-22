/** How many attempts a job gets in total before it is given up. */
export function maxAttempts(name: string): number {
  switch (name) {
    case "send-welcome-email":
      return 5;
    case "resize-image":
      return 3;
    case "purge-cache":
      return 1;
    default:
      return 1;
  }
}
