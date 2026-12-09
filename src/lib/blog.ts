/**
 * The blog's posts, in English (/blog) and Cantonese (/zh/blog). Every page, feed and sitemap
 * reads posts through this file only, so where posts come from is decided here.
 *
 * Source today: RankOwl (./rankowl.ts). Posts are moving to the Desk's blog API; switching means
 * rewriting the "Source" section below to return the same BlogPost shape, and nothing else.
 */

import * as rankowl from '@/lib/rankowl';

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
export const BLOG_CACHE_TAG = rankowl.RANKOWL_TAG;

// ── Source: RankOwl ─────────────────────────────────────────────────────────

/** A post's own language wins; until RankOwl sends one, its site's language decides. */
function langOf(
  article: rankowl.RankOwlArticle,
  site: rankowl.RankOwlSite | undefined
): BlogLang {
  const code = article.language ?? site?.language ?? 'en';
  return code.toLowerCase().startsWith('zh') ? 'zh' : 'en';
}

function toPost(
  article: rankowl.RankOwlArticle,
  site: rankowl.RankOwlSite | undefined
): BlogPost & { translationSlug: string | null } {
  return {
    id: article.id,
    slug: article.slug,
    lang: langOf(article, site),
    title: article.title,
    seoTitle: article.metaTitle || article.title,
    description: article.metaDescription || article.excerpt,
    excerpt: article.excerpt,
    html: article.html,
    markdown: article.markdown,
    cover: article.headerImage,
    publishedAt: article.publishedAt,
    updatedAt: article.updatedAt,
    translation: null,
    translationSlug: article.translationSlug ?? null,
  };
}

async function sourceList() {
  return (await rankowl.listArticles()).map(({ site, article }) =>
    toPost(article, site)
  );
}

async function sourcePreview(id: string) {
  const result = await rankowl.getPreview(id);
  return result
    ? { status: result.status, post: toPost(result.article, undefined) }
    : null;
}

// ── Reading ─────────────────────────────────────────────────────────────────

/** Every published post, newest first, with translations paired both ways. */
async function listAll(): Promise<BlogPost[]> {
  const all = await sourceList();
  const bySlug = new Map(all.map((post) => [post.slug, post]));
  for (const post of all) {
    const other = post.translationSlug
      ? bySlug.get(post.translationSlug)
      : undefined;
    // One side naming the other is enough; a "translation" in the same language is ignored.
    if (other && other.lang !== post.lang) {
      post.translation ??= other.slug;
      other.translation ??= post.slug;
    }
  }
  return all.map(({ translationSlug: _, ...post }) => post);
}

/** Published posts, newest first; with `lang`, only that language's. */
export async function listPosts(lang?: BlogLang): Promise<BlogPost[]> {
  const all = await listAll();
  return lang ? all.filter((post) => post.lang === lang) : all;
}

/** One published post, or null. */
export async function getPost(slug: string): Promise<BlogPost | null> {
  return (await listAll()).find((post) => post.slug === slug) ?? null;
}

/** An unpublished post for the private preview page; never cached. */
export function getPostPreview(
  id: string
): Promise<{ status: string; post: BlogPost } | null> {
  return sourcePreview(id);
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
