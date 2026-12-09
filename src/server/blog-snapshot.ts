import { eq } from 'drizzle-orm';
import { db } from './db/db';
import { siteContent } from './db/schema';

/**
 * The last article list the blog read successfully, kept in `site_content` so the blog can
 * still be served when its source is down. Errors here are logged and swallowed: losing the
 * snapshot must never take the blog down with it.
 */
const KEY = 'blog-snapshot';

let lastSaved: string | null = null;

export async function saveBlogSnapshot(json: string): Promise<void> {
  if (json === lastSaved) {
    return;
  }
  try {
    const value = JSON.parse(json) as unknown;
    await db
      .insert(siteContent)
      .values({ key: KEY, value, updatedAt: new Date() })
      .onConflictDoUpdate({
        target: siteContent.key,
        set: { value, updatedAt: new Date() },
      });
    lastSaved = json;
  } catch (error) {
    console.error('[blog] could not save the snapshot', error);
  }
}

export async function readBlogSnapshot(): Promise<unknown | null> {
  try {
    const [row] = await db
      .select({ value: siteContent.value })
      .from(siteContent)
      .where(eq(siteContent.key, KEY))
      .limit(1);
    return row?.value ?? null;
  } catch (error) {
    console.error('[blog] could not read the snapshot', error);
    return null;
  }
}
