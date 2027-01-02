import { slugify } from "./slug.ts";

/**
 * The key a rendered post is cached under on disk.
 *
 * The cache directory is kept between releases. An entry written by an
 * earlier release is found again only while the key for the same title stays
 * the same; a different key orphans the entry and the post is rendered again.
 */
export function cacheKey(title: string): string {
  return `post-${slugify(title)}`;
}
