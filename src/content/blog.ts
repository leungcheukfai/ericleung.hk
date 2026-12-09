import { siteConfig } from '@/content/site';
import { zhProfile, zhTitle } from '@/content/site-zh';
import { type BlogLang, type BlogPost, postPath } from '@/lib/blog';

/** hreflang codes, matching the home pages' alternates. */
export const HREFLANG = {
  en: 'en',
  zh: 'zh-Hant-HK',
} as const satisfies Record<BlogLang, string>;

/** The blog's own words in each language; the posts themselves come from the Desk. */
export const BLOG_TEXT = {
  en: {
    path: '/blog',
    feed: '/feed.xml',
    title: `Blog · ${siteConfig.title}`,
    heading: 'Blog',
    description: `${siteConfig.profile.name} on taking products from idea to launch, building AI securely, and leading the work.`,
    empty: 'No articles yet.',
    more: 'More from the blog',
    otherLanguage: { label: '閱讀中文版', lang: HREFLANG.zh },
    role: siteConfig.profile.role,
    name: siteConfig.profile.name,
    dateLocale: 'en-HK',
    ogLocale: 'en_HK',
  },
  zh: {
    path: '/zh/blog',
    feed: '/zh/feed.xml',
    title: `網誌 · ${zhTitle}`,
    heading: '網誌',
    description: `${zhProfile.name}寫產品點樣由構思去到上線、AI 點樣安全咁做，同埋點樣帶團隊。`,
    empty: '暫時未有文章。',
    more: '更多文章',
    otherLanguage: { label: 'Read in English', lang: HREFLANG.en },
    role: zhProfile.role,
    name: zhProfile.name,
    dateLocale: 'zh-HK',
    ogLocale: 'zh_HK',
  },
} as const;

/** hreflang links between a post and its translation; undefined when it has none. `origin` makes them absolute. */
export function translationAlternates(
  article: BlogPost,
  origin = ''
): Record<string, string> | undefined {
  if (!article.translation) {
    return;
  }
  const other: BlogLang = article.lang === 'en' ? 'zh' : 'en';
  const paths = {
    [article.lang]: postPath(article),
    [other]: postPath({ slug: article.translation, lang: other }),
  } as Record<BlogLang, string>;
  return {
    [HREFLANG.en]: `${origin}${paths.en}`,
    [HREFLANG.zh]: `${origin}${paths.zh}`,
    'x-default': `${origin}${paths.en}`,
  };
}
