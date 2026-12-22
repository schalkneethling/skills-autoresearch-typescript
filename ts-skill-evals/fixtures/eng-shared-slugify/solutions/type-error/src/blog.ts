import { slugifyPlain } from "./slug.ts";

export interface IndexEntry {
  title: string;
  href: string;
}

/** The URL path of the page for a post. */
export function postPath(title: string): string {
  return `/posts/${slugifyPlain(title)}`;
}

/** The links shown on the blog index, in the order given. */
export function indexEntries(titles: readonly string[]): IndexEntry[] {
  return titles.map((title) => ({ title, href: postPath(title) }));
}

const unused: number = "not a number";
