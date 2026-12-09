import { formatDate } from '@/components/site/article-card';
import { HREFLANG } from '@/content/blog';
import { siteConfig } from '@/content/site';
import { zhProfile } from '@/content/site-zh';
import { type BlogLang, type BlogPost, postPath } from '@/lib/blog';
import { getSiteOrigin } from '@/lib/site-url';
import Image from 'next/image';
import Link from 'next/link';

/** One article as the blog shows it, with its schema.org BlogPosting for search engines. */
export default function ArticleView({
  article,
  lang = 'en',
  translation,
}: {
  article: BlogPost;
  lang?: BlogLang;
  /** The same post in the other language, when it is published. */
  translation?: { href: string; label: string; lang: string };
}) {
  const profile = lang === 'zh' ? zhProfile : siteConfig.profile;
  const origin = getSiteOrigin();
  const posting = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: article.title,
    description: article.description,
    url: `${origin}${postPath(article)}`,
    inLanguage: HREFLANG[article.lang],
    datePublished: article.publishedAt ?? undefined,
    dateModified: article.updatedAt,
    image: article.cover?.url,
    author: { '@id': `${origin}/#person` },
  };
  return (
    <article className="flex animate-fade-in flex-col gap-6">
      <script
        type="application/ld+json"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: JSON with "<" escaped, so it cannot close the tag
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(posting).replaceAll('<', '\\u003c'),
        }}
      />
      <header className="flex flex-col gap-4">
        <h1 className="font-cal text-4xl text-foreground leading-tight md:text-5xl">
          {article.title}
        </h1>
        <div className="flex flex-wrap items-center gap-3 text-muted-foreground text-sm">
          {profile.avatar ? (
            <Image
              src={profile.avatar}
              alt=""
              width={32}
              height={32}
              sizes="32px"
              className="h-8 w-8 rounded-full object-cover"
            />
          ) : null}
          <span>
            <Link
              href={lang === 'zh' ? '/zh' : '/'}
              className="font-medium text-foreground hover:underline"
            >
              {profile.name}
            </Link>
            {profile.role ? ` · ${profile.role}` : null}
            {article.publishedAt ? (
              <>
                {' · '}
                <time dateTime={article.publishedAt}>
                  {formatDate(article.publishedAt, 'long', lang)}
                </time>
              </>
            ) : null}
          </span>
          {translation ? (
            <Link
              href={translation.href}
              hrefLang={translation.lang}
              lang={translation.lang}
              className="ml-auto inline-flex h-8 items-center rounded-full border border-border bg-background/80 px-3 text-foreground transition-all hover:border-primary"
            >
              {translation.label}
            </Link>
          ) : null}
        </div>
      </header>
      {article.cover ? (
        // biome-ignore lint/nursery/noImgElement: remote cover images from the Desk
        <img
          src={article.cover.url}
          alt={article.cover.alt}
          width={article.cover.width ?? 1536}
          height={article.cover.height ?? 1024}
          className="h-auto w-full rounded-2xl border border-border shadow-sm"
        />
      ) : null}
      {/* The Desk's rendered HTML (raw HTML escaped there), rendered on the server so crawlers see all of it. */}
      <div
        className="flex max-w-none flex-col gap-5 rounded-2xl border border-border bg-card p-6 text-base text-muted-foreground leading-relaxed shadow-sm md:p-10 [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-4 [&_blockquote]:border-border [&_blockquote]:border-l-4 [&_blockquote]:pl-4 [&_blockquote]:text-foreground [&_figcaption]:mt-2 [&_figcaption]:text-sm [&_h2]:mt-6 [&_h2]:scroll-mt-24 [&_h2]:font-cal [&_h2]:text-2xl [&_h2]:text-foreground [&_h3]:mt-4 [&_h3]:font-semibold [&_h3]:text-foreground [&_h3]:text-lg [&_iframe]:aspect-video [&_iframe]:h-auto [&_iframe]:w-full [&_iframe]:rounded-2xl [&_img]:h-auto [&_img]:w-full [&_img]:rounded-2xl [&_li]:pl-1 [&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:pl-6 [&_strong]:text-foreground [&_table]:w-full [&_table]:border-collapse [&_table]:text-sm [&_td]:border [&_td]:border-border [&_td]:p-2 [&_th]:border [&_th]:border-border [&_th]:p-2 [&_th]:text-left [&_th]:text-foreground [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: the Desk escapes raw HTML and allows only http(s)/mailto links
        dangerouslySetInnerHTML={{ __html: article.html }}
      />
    </article>
  );
}
