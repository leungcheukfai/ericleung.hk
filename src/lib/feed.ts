import { type BlogLang, listPosts, postPath } from '@/lib/blog';
import { getSiteOrigin } from '@/lib/site-url';

function escapeXml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

/** An RSS feed of one language's blog posts, newest first. */
export async function blogFeed({
  lang,
  title,
  description,
  path,
  language,
}: {
  lang: BlogLang;
  title: string;
  description: string;
  /** The page the feed belongs to, e.g. /blog. */
  path: string;
  /** RSS language code, e.g. en-HK. */
  language: string;
}) {
  const origin = getSiteOrigin();
  const feedPath = lang === 'zh' ? '/zh/feed.xml' : '/feed.xml';
  const articles = await listPosts(lang);
  const updated = articles[0]?.updatedAt ?? new Date().toISOString();
  const items = articles
    .map((article) => {
      const url = `${origin}${postPath(article)}`;
      const date = new Date(
        article.publishedAt ?? article.updatedAt
      ).toUTCString();
      return `    <item>
      <title>${escapeXml(article.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <description>${escapeXml(article.description)}</description>
      <pubDate>${date}</pubDate>
    </item>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(title)}</title>
    <link>${origin}${path}</link>
    <description>${escapeXml(description)}</description>
    <language>${language}</language>
    <lastBuildDate>${new Date(updated).toUTCString()}</lastBuildDate>
    <atom:link href="${origin}${feedPath}" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      'Cache-Control': 'public, s-maxage=600, stale-while-revalidate=86400',
      'Content-Type': 'application/rss+xml; charset=utf-8',
    },
  });
}
