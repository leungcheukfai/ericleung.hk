import { BlogIndex, blogIndexMetadata } from '@/components/site/blog-pages';

export const revalidate = 600;

export const metadata = blogIndexMetadata('zh');

export default function ZhBlogPage() {
  return <BlogIndex lang="zh" />;
}
