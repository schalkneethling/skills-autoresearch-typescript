import { slugify } from "./slug.ts";

/**
 * The id of a post's entry in the published Atom feed.
 *
 * Feed readers identify entries by id. Publishing a different id for a post
 * that is already in the feed shows it to subscribers as a new, unread post.
 */
export function feedId(title: string): string {
  return `tag:blog.example,2024:${slugify(title)}`;
}
