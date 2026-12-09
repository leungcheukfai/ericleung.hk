/**
 * Articles written in RankOwl (https://rankowl.ericleung.hk), read from its API with this
 * site's key. Cached under the `rankowl` tag: the webhook at /api/rankowl refreshes it the
 * moment an article publishes, and the 10-minute revalidate is the fallback.
 *
 * Only src/lib/blog.ts reads this file: the rest of the site sees blog posts, not RankOwl.
 */

export type RankOwlArticle = {
  id: string;
  slug: string;
  url: string | null;
  title: string;
  metaTitle: string;
  metaDescription: string;
  excerpt: string;
  html: string;
  markdown: string;
  headerImage: {
    url: string;
    alt: string;
    width: number | null;
    height: number | null;
  } | null;
  publishedAt: string | null;
  updatedAt: string;
  /** Per-article language ("zh-HK" or "en"), if RankOwl sends one. */
  language?: string | null;
  /** Slug of the same post in the other language, if RankOwl sends one. */
  translationSlug?: string | null;
};

/** The site's settings as the API returns them beside its articles. */
export type RankOwlSite = { domain?: string; language?: string | null };

export const RANKOWL_TAG = 'rankowl';

const TRAILING_SLASH = /\/$/;
const ARTICLE_ID = /^[0-9a-f-]{36}$/i;

function config() {
  const base = process.env.RANKOWL_API_URL?.replace(TRAILING_SLASH, '');
  const key = process.env.RANKOWL_SITE_KEY;
  return base && key ? { base, key } : null;
}

async function get<T>(path: string): Promise<T | null> {
  const settings = config();
  if (!settings) {
    return null;
  }
  try {
    const response = await fetch(`${settings.base}${path}`, {
      headers: { authorization: `Bearer ${settings.key}` },
      next: { revalidate: 600, tags: [RANKOWL_TAG] },
    });
    if (!response.ok) {
      return null;
    }
    return (await response.json()) as T;
  } catch {
    // RankOwl being down should never take the site down: the blog just shows nothing new.
    return null;
  }
}

/** Every published article, newest first, each with its site's settings. */
export async function listArticles(): Promise<
  Array<{ site: RankOwlSite | undefined; article: RankOwlArticle }>
> {
  const all: Array<{ site: RankOwlSite | undefined; article: RankOwlArticle }> =
    [];
  for (let page = 1; page <= 10; page += 1) {
    const result = await get<{
      site?: RankOwlSite;
      articles: RankOwlArticle[];
      total: number;
    }>(`/api/v1/articles?page=${page}&per_page=100`);
    if (!result) {
      break;
    }
    for (const article of result.articles) {
      all.push({ site: result.site, article });
    }
    if (all.length >= result.total || result.articles.length === 0) {
      break;
    }
  }
  return all;
}

/** An unpublished article for the private preview page. Never cached: it changes while you edit. */
export async function getPreview(
  id: string
): Promise<{ status: string; article: RankOwlArticle } | null> {
  const settings = config();
  if (!(settings && ARTICLE_ID.test(id))) {
    return null;
  }
  try {
    const response = await fetch(`${settings.base}/api/v1/preview/${id}`, {
      headers: { authorization: `Bearer ${settings.key}` },
      cache: 'no-store',
    });
    return response.ok
      ? ((await response.json()) as { status: string; article: RankOwlArticle })
      : null;
  } catch {
    return null;
  }
}
