import { BlogIndex, blogIndexMetadata } from '@/components/site/blog-pages';

export const revalidate = 600;

export const metadata = blogIndexMetadata('en');

export default function BlogPage() {
  return <BlogIndex lang="en" />;
}
