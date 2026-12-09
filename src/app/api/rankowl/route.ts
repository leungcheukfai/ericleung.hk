import { BLOG_CACHE_TAG } from '@/lib/blog';
import { hasValidSignature } from '@/lib/webhook-signature';
import { revalidatePath, revalidateTag } from 'next/cache';

/**
 * The blog's publish webhook: the Desk calls it on every publish and unpublish, signed with
 * `X-Desk-Signature` (and `X-RankOwl-Signature`, so the path and key carry over from RankOwl).
 * Refreshes the blog at once.
 */
export async function POST(request: Request) {
  const key = process.env.RANKOWL_SITE_KEY;
  if (!key) {
    return Response.json({ error: 'not configured' }, { status: 503 });
  }
  const body = await request.text();
  if (!hasValidSignature(request.headers, body, key)) {
    return Response.json({ error: 'bad signature' }, { status: 401 });
  }
  const payload = JSON.parse(body) as { article?: { slug?: string } };
  // Readers should see the change now, not a stale page while it refreshes.
  revalidateTag(BLOG_CACHE_TAG, { expire: 0 });
  // A post can move between blogs, so refresh the slug under both.
  for (const prefix of ['', '/zh']) {
    revalidatePath(`${prefix}/blog`);
    revalidatePath(`${prefix}/feed.xml`);
    if (payload.article?.slug) {
      revalidatePath(`${prefix}/blog/${payload.article.slug}`);
    }
  }
  revalidatePath('/sitemap.xml');
  return Response.json({ ok: true });
}
