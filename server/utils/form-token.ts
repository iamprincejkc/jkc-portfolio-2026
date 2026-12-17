import { createHmac, timingSafeEqual } from 'node:crypto'

/**
 * Proof that a contact form submission came from the page, not from a bot
 * that read the HTML and posted the fields itself.
 *
 * The spam this stops (December 2026: "Hi, I wanted to know your price" in a
 * different language every time, "from Apple / FBI / Nokia", the first answer
 * of every question picked) comes from form-filling software that parses the
 * HTML and submits it without running the page's JavaScript. The page asks
 * /api/contact/token for a signed timestamp once someone starts on the form,
 * and the server only sends mail for a submission carrying one that is:
 *
 *  - signed by this server (it cannot be made up),
 *  - at least MIN_AGE_MS old (a person takes longer than that to fill it in),
 *  - at most MAX_AGE_MS old (an old token copied once is not reusable forever).
 *
 * A bot that drives a real browser can still get through; that is what a
 * CAPTCHA such as Cloudflare Turnstile is for, if it ever comes to that.
 *
 * The signing key is derived from the Resend API key, which every deploy that
 * can send mail already has, so there is no new secret to configure. Rotating
 * that key simply invalidates tokens on pages already open.
 */

export const MIN_AGE_MS = 3_000
export const MAX_AGE_MS = 6 * 60 * 60 * 1000

export type TokenCheck = 'ok' | 'missing' | 'forged' | 'too-fast' | 'expired'

function key(secret: string): Buffer {
  return createHmac('sha256', secret).update('contact-form-token/v1').digest()
}

function sign(issuedAt: string, secret: string): string {
  return createHmac('sha256', key(secret)).update(issuedAt).digest('base64url')
}

export function issueFormToken(secret: string, now = Date.now()): string {
  const issuedAt = now.toString(36)
  return `${issuedAt}.${sign(issuedAt, secret)}`
}

export function checkFormToken(token: unknown, secret: string, now = Date.now()): TokenCheck {
  if (typeof token !== 'string' || !token) return 'missing'
  const [issuedAt, signature, ...rest] = token.split('.')
  if (!issuedAt || !signature || rest.length || !/^[0-9a-z]{1,12}$/.test(issuedAt)) return 'forged'

  const expected = Buffer.from(sign(issuedAt, secret))
  const given = Buffer.from(signature)
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return 'forged'

  const age = now - parseInt(issuedAt, 36)
  if (age < MIN_AGE_MS) return 'too-fast'
  if (age > MAX_AGE_MS) return 'expired'
  return 'ok'
}
