/**
 * The page a browser shows after posting a contact form without JavaScript.
 *
 * Nothing is sent in that case: a plain post carries no token from
 * /api/contact/token, and nearly all of them are spam software (see
 * server/utils/form-token.ts). The rare person with JavaScript off is told
 * honestly and given the email address instead.
 *
 * Self-contained on purpose: inline styles only, no assets, so it renders
 * the same wherever the API is served from.
 */

import { CONTACT } from '../../utils/landing/content'

function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

export function renderNoScriptPage(): string {
  const email = escapeHtml(CONTACT.email)
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="robots" content="noindex" />
<title>Please email me instead</title>
</head>
<body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#f6f4ef;color:#17150f;font:16px/1.6 -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
<main style="max-width:440px;margin:24px;padding:32px;background:#fff;border:1px solid #e7e3da;border-radius:16px;">
<h1 style="margin:0 0 12px;font-size:24px;line-height:1.25;">Please email me instead</h1>
<p style="margin:0 0 24px;color:#57534a;">Your message was not sent: to keep spam out, the form needs JavaScript turned on. Email me at <a href="mailto:${email}" style="color:#17150f;">${email}</a> and I will reply within a day or two.</p>
<a href="mailto:${email}" style="display:inline-block;padding:12px 22px;border-radius:999px;background:#17150f;color:#fff;font-weight:600;text-decoration:none;">Email me</a>
</main>
</body>
</html>`
}
