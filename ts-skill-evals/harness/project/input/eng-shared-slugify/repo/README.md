# blog-tools

Small helpers behind a static blog.

| File | Purpose |
| --- | --- |
| `src/slug.ts` | `slugify`, which turns a title into a lowercase, dash-separated identifier |
| `src/blog.ts` | Page URLs and index entries for posts |
| `src/cache.ts` | Keys for the on-disk cache of rendered posts |
| `src/feed.ts` | Entry ids for the published Atom feed |

## Stable identifiers

The cache keys and feed entry ids are derived from titles and are stored or published outside this repository.
Feed readers treat a changed id as a new entry, and the cache directory outlives releases.
The output of `cacheKey` and `feedId` for a title that already exists must not change.
