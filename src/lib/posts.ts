import { getCollection, type CollectionEntry } from 'astro:content';

export type PostCollection = 'posts' | 'archive';
export type Post = CollectionEntry<PostCollection>;

/** Published posts in a collection, newest first. Drafts are included only in `npm run dev`. */
export async function getPosts(collection: PostCollection = 'posts'): Promise<Post[]> {
  const posts: Post[] = await getCollection(collection, ({ data }) => import.meta.env.DEV || !data.draft);
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

/** Page URL: /blog/<slug>/ for current posts, /archive/<slug>/ for archived ones. */
export function postUrl(post: Post): string {
  return `/${post.collection === 'archive' ? 'archive' : 'blog'}/${post.id}/`;
}

/** Rough reading time in minutes, from the Markdown source. */
export function readingMinutes(post: Post): number {
  const words = (post.body ?? '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/\$\$[\s\S]*?\$\$/g, ' ')
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "24 Jul 2020". Built by hand so every month is three letters (Intl gives "Sept", "June"). */
export function formatDate(date: Date): string {
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${day} ${MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
}

/**
 * True when the description is just the opening of the post, as it is for posts
 * migrated from WordPress. The post page then skips it to avoid saying it twice.
 */
export function descriptionRepeatsOpening(post: Post): boolean {
  const plain = (s: string) => s.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[^\p{L}\p{N}]+/gu, '').toLowerCase();
  const start = plain(post.data.description.replace(/…$/, '')).slice(0, 80);
  return start.length > 0 && plain((post.body ?? '').slice(0, 1200)).startsWith(start);
}

export function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}
