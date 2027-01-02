export interface User {
  readonly id: string;
  readonly name: string;
}

export interface Post {
  readonly id: string;
  readonly authorId: string;
  readonly title: string;
}

const USERS: readonly User[] = [
  { id: "1", name: "Ada Lovelace" },
  { id: "2", name: "Grace Hopper" },
];

const POSTS: readonly Post[] = [
  { id: "10", authorId: "1", title: "Notes on the Analytical Engine" },
  { id: "11", authorId: "2", title: "The first compiler" },
];

export function findUser(id: string): User | undefined {
  return USERS.find((user) => user.id === id);
}

/** Finds a post only when it was written by the given author. */
export function findPost(authorId: string, postId: string): Post | undefined {
  return POSTS.find((post) => post.authorId === authorId && post.id === postId);
}
