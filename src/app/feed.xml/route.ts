import { BLOG_TEXT } from '@/content/blog';
import { blogFeed } from '@/lib/feed';

export const revalidate = 600;

/** The English blog's posts. */
export function GET() {
  const text = BLOG_TEXT.en;
  return blogFeed({
    lang: 'en',
    title: text.title,
    description: text.description,
    path: text.path,
    language: 'en-HK',
  });
}
