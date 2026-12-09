import {
  BlogArticlePage,
  articleMetadata,
  articleStaticParams,
} from '@/components/site/blog-pages';
import type { Metadata } from 'next';

export const revalidate = 600;
// Articles published after the build are rendered on first visit, then cached.
export const dynamicParams = true;

export function generateStaticParams() {
  return articleStaticParams('en');
}

export async function generateMetadata({
  params,
}: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  return articleMetadata((await params).slug, 'en');
}

export default async function ArticlePage({
  params,
}: { params: Promise<{ slug: string }> }) {
  return <BlogArticlePage slug={(await params).slug} lang="en" />;
}
