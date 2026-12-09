import { describe, expect, test } from 'bun:test';
import { createHmac } from 'node:crypto';
import { type DeskArticle, deskToPost, postPath } from '@/lib/blog';
import { hasValidSignature } from '@/lib/webhook-signature';

const zhArticle: DeskArticle = {
  id: 'a1',
  slug: 'ai-security-zh',
  language: 'zh-HK',
  title: '安全的 AI',
  description: '由第一日諗埋安全。',
  markdown: '內文',
  html: '<p>內文</p>',
  cover: { url: 'https://example.com/c.png', alt: '封面' },
  publishedAt: '2026-12-01T00:00:00.000Z',
  updatedAt: '2026-12-02T00:00:00.000Z',
  translationSlug: 'ai-security',
};

describe('deskToPost', () => {
  test('maps a Cantonese article to a /zh/blog post', () => {
    const post = deskToPost(zhArticle);
    expect(post).toMatchObject({
      slug: 'ai-security-zh',
      lang: 'zh',
      seoTitle: '安全的 AI',
      excerpt: '由第一日諗埋安全。',
      cover: {
        url: 'https://example.com/c.png',
        alt: '封面',
        width: null,
        height: null,
      },
      translation: 'ai-security',
    });
    expect(postPath(post)).toBe('/zh/blog/ai-security-zh');
  });

  test('keeps English posts at /blog and tolerates no cover or translation', () => {
    const post = deskToPost({
      ...zhArticle,
      language: 'en',
      cover: null,
      translationSlug: null,
    });
    expect(postPath(post)).toBe('/blog/ai-security-zh');
    expect(post.cover).toBeNull();
    expect(post.translation).toBeNull();
  });
});

describe('hasValidSignature', () => {
  const body = '{"event":"publish","article":{"slug":"x","language":"en"}}';
  const signature = `sha256=${createHmac('sha256', 'secret').update(body).digest('hex')}`;

  test('accepts the Desk header or the RankOwl header', () => {
    for (const name of ['X-Desk-Signature', 'X-RankOwl-Signature']) {
      expect(
        hasValidSignature(new Headers({ [name]: signature }), body, 'secret')
      ).toBe(true);
    }
  });

  test('rejects a wrong key, a changed body or no header', () => {
    const headers = new Headers({ 'X-Desk-Signature': signature });
    expect(hasValidSignature(headers, body, 'other')).toBe(false);
    expect(hasValidSignature(headers, `${body} `, 'secret')).toBe(false);
    expect(hasValidSignature(new Headers(), body, 'secret')).toBe(false);
  });
});
