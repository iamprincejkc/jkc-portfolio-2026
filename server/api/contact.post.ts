import type { H3Event } from 'h3'
import {
  autoReplySubject,
  enquiryGist,
  fallbackSender,
  formatReceived,
  isUnverifiedDomain,
  renderAutoReply,
  renderAutoReplyText,
  renderContactEmail,
  renderContactText,
  subjectSnippet,
  withSenderName,
  type ContactMessage,
} from '../utils/contact-email'
import { consume } from '../utils/rate-limit'
import { readBrief } from '../../utils/landing/brief'
import { renderNoScriptPage } from '../utils/form-result'
import { checkFormToken } from '../utils/form-token'

/**
 * Contact form submissions, handled directly.
 *
 * This replaces a Netlify outgoing webhook that never fired. The old path was
 * browser -> Netlify -> back to this server -> Resend, with a JWS handshake in
 * the middle and a delivery log we could not inspect. This is browser -> here
 * -> Resend, with storage in Netlify Forms as a side effect, so the whole
 * chain is testable from outside.
 *
 * The email is sent first and storage second: if archiving fails, the message
 * has still reached a human, which is the part that actually matters.
 */

const MAX_PER_WINDOW = 5
const WINDOW_SECONDS = 10 * 60

/** Deliberately loose - this is a sanity check, not address validation. */
const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+\.[^@\s]+$/

/** Also loose: an optional plus, then digits with the usual spaces, dashes and brackets. */
const PHONE_PATTERN = /^\+?[\d\s().-]{7,25}$/

/*
 * Both forms post JSON from Vue, with a token from /api/contact/token.
 *
 * A plain form post (urlencoded or multipart) is either a person with
 * JavaScript off or, far more often, spam software that parsed the HTML and
 * posted the fields itself. It never carries a token, so it is never sent:
 * it gets a short page pointing to email instead, which is honest to the
 * person and useless to the bot.
 */
export default defineEventHandler(async (event) => {
  const type = getRequestHeader(event, 'content-type') ?? ''
  if (!/application\/x-www-form-urlencoded|multipart\/form-data/i.test(type)) return handle(event)

  console.warn('[contact] Dropped a plain form post (no JavaScript, so no token).')
  setResponseHeader(event, 'content-type', 'text/html; charset=utf-8')
  return renderNoScriptPage()
})

async function handle(event: H3Event) {
  const config = useRuntimeConfig()

  // Coerced: Nuxt parses env with `destr`, so values are not guaranteed strings.
  const apiKey = String(config.resendApiKey ?? '')
  const to = String(config.contactToEmail ?? '')
  // Sent as "Jan Kevin <address>" so the inbox shows a person.
  const from = withSenderName(String(config.contactFromEmail ?? ''))

  if (!apiKey || !to || !from) {
    throw createError({ statusCode: 503, statusMessage: 'Contact is not configured.' })
  }

  const forwarded =
    getRequestHeader(event, 'x-nf-client-connection-ip') ||
    getRequestHeader(event, 'x-forwarded-for')
  const ip = forwarded?.split(',')[0]?.trim() || 'unknown'

  const limit = consume(`contact:${ip}`, MAX_PER_WINDOW, WINDOW_SECONDS)
  if (!limit.ok) {
    setResponseHeader(event, 'retry-after', String(limit.retryAfter))
    throw createError({
      statusCode: 429,
      statusMessage: 'Too many messages. Please try again shortly.',
    })
  }

  const body = await readBody<Record<string, unknown>>(event)
  const text = (value: unknown, max: number) =>
    typeof value === 'string' ? value.trim().slice(0, max) : ''

  // Honeypot: a human never sees this field, so anything in it is a bot.
  // Answer 200 so the bot believes it succeeded and does not retry.
  if (text(body?.['bot-field'], 100)) return { ok: true }

  /*
   * Proof the page sent it; see server/utils/form-token.ts. A bad or missing
   * token is a bot, so it gets the same quiet "ok" as the honeypot. Only an
   * expired one, which a real page left open for hours could hold, is told
   * so - and the forms fetch a fresh token before that can happen.
   */
  const token = checkFormToken(body?.token, apiKey)
  if (token === 'expired') {
    throw createError({ statusCode: 400, statusMessage: 'This page has been open a while. Please reload it and send again.' })
  }
  if (token !== 'ok') {
    // The reason only: never the sender's details, which may be a real person's.
    console.warn(`[contact] Dropped a submission: token ${token}.`)
    return { ok: true }
  }

  const name = text(body?.name, 200)
  const email = text(body?.email, 320)
  const message = text(body?.message, 5000)
  // A business owner may only want a call back, so a phone number can stand
  // in for the email. The business name is optional context.
  const phone = text(body?.phone, 40)
  const business = text(body?.business, 200)
  // The landing form's tap-to-answer questions. Only offered values survive.
  const brief = readBrief(body)

  if (!name) {
    throw createError({ statusCode: 400, statusMessage: 'Please add your name.' })
  }
  // The answers say what they need, so a message is optional when they gave them.
  if (!message && !brief.length) {
    throw createError({ statusCode: 400, statusMessage: 'Please add a short message.' })
  }
  if (!email && !phone) {
    throw createError({ statusCode: 400, statusMessage: 'Please leave an email or a phone number so I can reply.' })
  }
  if (email && !EMAIL_PATTERN.test(email)) {
    throw createError({ statusCode: 400, statusMessage: 'That email address looks wrong.' })
  }
  if (phone && !PHONE_PATTERN.test(phone)) {
    throw createError({ statusCode: 400, statusMessage: 'That phone number looks wrong.' })
  }

  const payload: ContactMessage = {
    name,
    email,
    message,
    brief,
    business,
    phone,
    // Rendered in JKC's own timezone; toUTCString would show GMT, which is
    // never the time he actually received it.
    receivedAt: formatReceived(new Date()),
    /*
     * The site the form was actually sent from - iamprincejkc.netlify.app or
     * iamprincejkc.pages.dev - rather than the canonical origin. That one stays
     * on Netlify for search engines, and named every message from the
     * Cloudflare copy as Netlify.
     */
    siteUrl: getRequestURL(event).origin,
  }

  // Netlify Forms only exists on the Netlify deploy, wherever the form was sent.
  const archiveUrl = String(config.public.siteUrl ?? 'https://iamprincejkc.netlify.app')

  const notify = (sender: string) =>
    $fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}` },
      body: {
        from: sender,
        to: [to],
        // Carry a snippet so the inbox list says what the message is about.
        subject: `${name}: ${subjectSnippet(enquiryGist(payload))}`,
        html: renderContactEmail(payload),
        text: renderContactText(payload),
        // Replying reaches the sender rather than our own address. With only a
        // phone number there is no one to reply to, and the email says so.
        ...(email ? { reply_to: email } : {}),
      },
    })

  /*
   * If the sending domain has lapsed, send from Resend's shared address
   * instead. Resend delivers from it only to the account owner - which is
   * exactly who this notification is for - so the message still reaches a
   * human while the domain is sorted out, with no settings to change on
   * either host.
   */
  let sender = from
  try {
    await notify(sender).catch(async (error) => {
      if (!isUnverifiedDomain(error)) throw error
      console.warn('[contact] Sending domain is not verified; using Resend\'s shared sender.')
      sender = fallbackSender(from)
      await notify(sender)
    })
  } catch (error: any) {
    // Translate rather than propagate: Resend answers a bad key with 401, and
    // surfacing that verbatim would tell the visitor they are unauthorised.
    // Resend's own explanation is in `data`; the log is where it is useful.
    console.error('[contact] Resend rejected the send:', error, error?.data)
    throw createError({
      statusCode: 502,
      statusMessage: 'Could not send your message. Please email me directly.',
    })
  }

  /*
   * Confirmation back to the sender. Best effort: they already got a "sent"
   * in the UI and the real message is delivered, so a failure here is not
   * worth turning into an error for either party.
   *
   * Skipped on the shared sender, which cannot reach anyone but the account
   * owner - attempting it would only add a refusal to the log.
   *
   * Note this is an unverified address - anyone can put someone else's email
   * in the form and cause one message from this domain. The per-IP limit above
   * is what keeps that from being useful for amplification.
   */
  if (sender === from && email) {
    try {
      await $fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${apiKey}` },
        body: {
          from,
          to: [email],
          subject: autoReplySubject(name),
          html: renderAutoReply(payload),
          text: renderAutoReplyText(payload),
          // If they reply to the confirmation, it should reach a person.
          reply_to: to,
        },
      })
    } catch (error) {
      console.error('[contact] Could not send the confirmation:', error)
    }
  }

  /*
   * Archive to Netlify Forms. Best effort and deliberately after the send -
   * the message is already with a human, so a storage failure must not be
   * reported to the visitor as a failure to send.
   */
  try {
    await $fetch(archiveUrl.replace(/\/$/, '') + '/forms.html', {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        'form-name': 'contact',
        name,
        business,
        email,
        phone,
        message,
        ...Object.fromEntries(brief.map((a) => [a.id, a.label])),
      }).toString(),
    })
  } catch (error) {
    console.error('[contact] Could not archive to Netlify Forms:', error)
  }

  return { ok: true }
}
