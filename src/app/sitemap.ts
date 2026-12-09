import { HREFLANG, translationAlternates } from '@/content/blog';
import { type BlogLang, listPosts, postPath } from '@/lib/blog';
import { getSiteOrigin } from '@/lib/site-url';
import type { MetadataRoute } from 'next';

const BASE_URL = getSiteOrigin();

export const revalidate = 600;

function blogPath(lang: BlogLang) {
  return lang === 'zh' ? '/zh/blog' : '/blog';
}

const blogAlternates = {
  [HREFLANG.en]: `${BASE_URL}${blogPath('en')}`,
  [HREFLANG.zh]: `${BASE_URL}${blogPath('zh')}`,
};

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const articles = await listPosts();
  return [
    {
      url: `${BASE_URL}/`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 1,
      alternates: {
        languages: { en: `${BASE_URL}/`, 'zh-Hant-HK': `${BASE_URL}/zh` },
      },
    },
    {
      url: `${BASE_URL}/legal/privacy`,
      lastModified: new Date(),
      changeFrequency: 'yearly',
      priority: 0.3,
    },
    {
      url: `${BASE_URL}/legal/terms`,
      lastModified: new Date(),
      changeFrequency: 'yearly',
      priority: 0.3,
    },
    {
      url: `${BASE_URL}/zh`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.9,
      alternates: {
        languages: { en: `${BASE_URL}/`, 'zh-Hant-HK': `${BASE_URL}/zh` },
      },
    },
    ...(['en', 'zh'] as const).map((lang) => {
      const latest = articles.find((article) => article.lang === lang);
      return {
        url: `${BASE_URL}${blogPath(lang)}`,
        lastModified: latest ? new Date(latest.updatedAt) : new Date(),
        changeFrequency: 'daily' as const,
        priority: 0.7,
        alternates: { languages: blogAlternates },
      };
    }),
    ...articles.map((article) => {
      const languages = translationAlternates(article, BASE_URL);
      return {
        url: `${BASE_URL}${postPath(article)}`,
        lastModified: new Date(article.updatedAt),
        changeFrequency: 'weekly' as const,
        priority: 0.6,
        ...(languages ? { alternates: { languages } } : {}),
      };
    }),
  ];
}
