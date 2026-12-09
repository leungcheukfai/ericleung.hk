import { createHmac, timingSafeEqual } from 'node:crypto';

/**
 * Checks a blog webhook's `sha256=<hex HMAC-SHA256 of the raw body>` signature, sent as
 * `X-Desk-Signature` by the Desk and `X-RankOwl-Signature` by RankOwl (the Desk sends both).
 */
export function hasValidSignature(
  headers: Headers,
  body: string,
  key: string
): boolean {
  const expected = Buffer.from(
    `sha256=${createHmac('sha256', key).update(body).digest('hex')}`
  );
  return ['x-desk-signature', 'x-rankowl-signature'].some((name) => {
    const given = Buffer.from(headers.get(name) ?? '');
    return given.length === expected.length && timingSafeEqual(given, expected);
  });
}
