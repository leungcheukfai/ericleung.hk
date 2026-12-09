import { BLOG_TEXT } from '@/content/blog';
import { blogFeed } from '@/lib/feed';

export const revalidate = 600;

/** The Cantonese blog's posts. */
export function GET() {
  const text = BLOG_TEXT.zh;
  return blogFeed({
    lang: 'zh',
    title: text.title,
    description: text.description,
    path: text.path,
    language: 'zh-HK',
  });
}
