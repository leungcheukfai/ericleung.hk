import {
  defaultMetadata,
  ogMetadata,
  twitterMetadata,
} from '@/app/shared-metadata';
import ArticleCard from '@/components/site/article-card';
import ArticleView from '@/components/site/article-view';
import { BLOG_TEXT, HREFLANG, translationAlternates } from '@/content/blog';
import {
  type BlogLang,
  findTranslation,
  getPost,
  listPosts,
  postPath,
} from '@/lib/blog';
import { getSiteOrigin } from '@/lib/site-url';
import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';

export function blogIndexMetadata(lang: BlogLang): Metadata {
  const text = BLOG_TEXT[lang];
  return {
    ...defaultMetadata,
    title: text.title,
    description: text.description,
    alternates: {
      canonical: text.path,
      languages: {
        [HREFLANG.en]: BLOG_TEXT.en.path,
        [HREFLANG.zh]: BLOG_TEXT.zh.path,
        'x-default': BLOG_TEXT.en.path,
      },
      types: { 'application/rss+xml': text.feed },
    },
    openGraph: {
      ...ogMetadata,
      title: text.title,
      description: text.description,
      url: `${getSiteOrigin()}${text.path}`,
      locale: text.ogLocale,
    },
    twitter: {
      ...twitterMetadata,
      title: text.title,
      description: text.description,
    },
  };
}

export async function BlogIndex({ lang }: { lang: BlogLang }) {
  const text = BLOG_TEXT[lang];
  const articles = await listPosts(lang);
  return (
    <section className="flex animate-fade-in flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="font-cal text-4xl text-foreground md:text-5xl">
          {text.heading}
        </h1>
        <p className="text-muted-foreground">{text.description}</p>
      </div>
      {articles.length === 0 ? (
        <p className="rounded-2xl border border-border bg-card p-6 text-muted-foreground shadow-sm">
          {text.empty}
        </p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {articles.map((article) => (
            <li key={article.id}>
              <ArticleCard article={article} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export async function articleStaticParams(lang: BlogLang) {
  return (await listPosts(lang)).map((article) => ({ slug: article.slug }));
}

export async function articleMetadata(
  slug: string,
  lang: BlogLang
): Promise<Metadata> {
  const article = await getPost(slug);
  if (!article || article.lang !== lang) {
    return { ...defaultMetadata, title: 'Not found' };
  }
  const path = postPath(article);
  const title = article.seoTitle;
  const images = article.cover
    ? [{ url: article.cover.url, alt: article.cover.alt }]
    : undefined;
  const languages = translationAlternates(article);
  return {
    ...defaultMetadata,
    title,
    description: article.description,
    alternates: {
      canonical: path,
      ...(languages ? { languages } : {}),
      types: { 'application/rss+xml': BLOG_TEXT[lang].feed },
    },
    openGraph: {
      ...ogMetadata,
      type: 'article',
      title,
      description: article.description,
      url: `${getSiteOrigin()}${path}`,
      locale: BLOG_TEXT[lang].ogLocale,
      publishedTime: article.publishedAt ?? undefined,
      modifiedTime: article.updatedAt,
      ...(images ? { images } : {}),
    },
    twitter: {
      ...twitterMetadata,
      title,
      description: article.description,
      ...(images ? { images } : {}),
    },
  };
}

/** One post. A post asked for under the other language's path moves to its own. */
export async function BlogArticlePage({
  slug,
  lang,
}: {
  slug: string;
  lang: BlogLang;
}) {
  const [article, all] = await Promise.all([getPost(slug), listPosts()]);
  if (!article) {
    notFound();
  }
  if (article.lang !== lang) {
    permanentRedirect(postPath(article));
  }
  const text = BLOG_TEXT[lang];
  const translation = findTranslation(article, all);
  const more = all
    .filter((item) => item.lang === lang && item.slug !== article.slug)
    .slice(0, 4);
  return (
    <>
      <ArticleView
        article={article}
        lang={lang}
        translation={
          translation
            ? {
                href: postPath(translation),
                label: text.otherLanguage.label,
                lang: text.otherLanguage.lang,
              }
            : undefined
        }
      />
      {more.length > 0 ? (
        <section className="flex flex-col gap-4">
          <h2 className="font-cal text-2xl text-foreground">{text.more}</h2>
          <ul className="grid gap-4 sm:grid-cols-2">
            {more.map((item) => (
              <li key={item.id}>
                <ArticleCard article={item} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </>
  );
}
