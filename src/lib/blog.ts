/**
 * The blog's posts, in English (/blog) and Cantonese (/zh/blog). Every page, feed and sitemap
 * reads posts through this file only, so where posts come from is decided here.
 *
 * Source: the Desk's public blog API (docs/blog-api.md in social-media-agent), at
 * DESK_BLOG_API_URL. The Desk calls /api/rankowl on every publish and unpublish, which
 * refreshes the cache tag below; the 10-minute revalidate is the fallback.
 */

export type BlogLang = 'en' | 'zh';

export type BlogPost = {
  id: string;
  slug: string;
  lang: BlogLang;
  title: string;
  /** Title for search results and link previews; falls back to `title`. */
  seoTitle: string;
  description: string;
  excerpt: string;
  /** The body as HTML, ready to render. */
  html: string;
  /** The body as markdown. */
  markdown: string;
  cover: {
    url: string;
    alt: string;
    width: number | null;
    height: number | null;
  } | null;
  publishedAt: string | null;
  updatedAt: string;
  /** Slug of the same post in the other language, when that one is published. */
  translation: string | null;
};

/** Cache tag for every post; revalidate it when a post publishes. */
export const BLOG_CACHE_TAG = 'blog';

// ── Source: the Desk ────────────────────────────────────────────────────────

/** An article as `GET /api/public/blog/articles` returns it. */
export type DeskArticle = {
  id: string;
  slug: string;
  language: 'zh-HK' | 'en';
  title: string;
  description: string;
  markdown: string;
  html: string;
  cover: { url: string; alt: string } | null;
  publishedAt: string;
  updatedAt: string;
  translationSlug: string | null;
};

const TRAILING_SLASH = /\/$/;

export function deskToPost(article: DeskArticle): BlogPost {
  return {
    id: article.id,
    slug: article.slug,
    lang: article.language === 'zh-HK' ? 'zh' : 'en',
    title: article.title,
    seoTitle: article.title,
    description: article.description,
    excerpt: article.description,
    html: article.html,
    markdown: article.markdown,
    cover: article.cover
      ? { ...article.cover, width: null, height: null }
      : null,
    publishedAt: article.publishedAt,
    updatedAt: article.updatedAt,
    translation: article.translationSlug,
  };
}

type DeskList = { articles: DeskArticle[] };

function isDeskList(value: unknown): value is DeskList {
  return Array.isArray((value as Partial<DeskList> | null)?.articles);
}

/** The Desk's published articles, or throws when they cannot be read. */
async function fetchDesk(base: string): Promise<string> {
  const response = await fetch(`${base}/api/public/blog/articles`, {
    next: { revalidate: 600, tags: [BLOG_CACHE_TAG] },
  });
  const text = await response.text();
  if (!(response.ok && isDeskList(JSON.parse(text)))) {
    throw new Error(`Desk blog API answered ${response.status}`);
  }
  return text;
}

/**
 * Every published post, newest first. Each good read is kept as a snapshot in the database;
 * when the Desk cannot be read, the blog serves that snapshot instead of going empty. With no
 * snapshot either, it throws, so a build fails (the last deployment stays live) rather than
 * publishing an empty blog. Not configured (local dev) is just empty.
 */
async function listAll(): Promise<BlogPost[]> {
  const base = process.env.DESK_BLOG_API_URL?.replace(TRAILING_SLASH, '');
  if (!base) {
    return [];
  }
  // Loaded here, not at the top: the rest of this file is used where no database is.
  const { readBlogSnapshot, saveBlogSnapshot } = await import(
    '@/server/blog-snapshot'
  );
  let list: unknown;
  try {
    const text = await fetchDesk(base);
    list = JSON.parse(text);
    await saveBlogSnapshot(text);
  } catch (error) {
    list = await readBlogSnapshot();
    if (!isDeskList(list)) {
      throw error;
    }
    console.error(
      '[blog] Desk unreachable, serving the last good snapshot',
      error
    );
  }
  return (list as DeskList).articles.map(deskToPost);
}

// ── Reading ─────────────────────────────────────────────────────────────────

/** Published posts, newest first; with `lang`, only that language's. */
export async function listPosts(lang?: BlogLang): Promise<BlogPost[]> {
  const all = await listAll();
  return lang ? all.filter((post) => post.lang === lang) : all;
}

/** One published post, or null. */
export async function getPost(slug: string): Promise<BlogPost | null> {
  return (await listAll()).find((post) => post.slug === slug) ?? null;
}

/** The other language's version of a post, if it is published. */
export function findTranslation(
  post: BlogPost,
  all: BlogPost[]
): BlogPost | null {
  return post.translation
    ? (all.find((other) => other.slug === post.translation) ?? null)
    : null;
}

/** The path a post lives at on this site. */
export function postPath(post: { slug: string; lang: BlogLang }) {
  return `${post.lang === 'zh' ? '/zh' : ''}/blog/${post.slug}`;
}
