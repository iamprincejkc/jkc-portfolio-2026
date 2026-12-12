/**
 * The page a visitor sees after sending the landing page's contact form with
 * JavaScript off, when the browser posts the form itself and shows whatever
 * comes back. With JavaScript on, the form posts over fetch and never sees
 * this.
 *
 * Self-contained on purpose: inline styles only, no assets, so it renders
 * the same wherever the API is served from.
 */

import { CONTACT } from '../../utils/landing/content'

function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

export function renderFormResult(result: { ok: true } | { ok: false; message: string }): string {
  const title = result.ok ? "Thanks, it's on its way." : 'That did not send.'
  const body = result.ok
    ? 'I read every enquiry myself and will get back to you within a day or two.'
    : `${escapeHtml(result.message)} Go back and try again, or email me at ${escapeHtml(CONTACT.email)}.`
  // Back to the form itself on a failure; the browser's Back button keeps what they typed.
  const back = result.ok ? 'Back to the site' : 'Back to the form'
  const href = result.ok ? '/' : '/#contact'

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="robots" content="noindex" />
<title>${title}</title>
</head>
<body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#f6f4ef;color:#17150f;font:16px/1.6 -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
<main style="max-width:440px;margin:24px;padding:32px;background:#fff;border:1px solid #e7e3da;border-radius:16px;">
<h1 style="margin:0 0 12px;font-size:24px;line-height:1.25;">${title}</h1>
<p style="margin:0 0 24px;color:#57534a;">${body}</p>
<a href="${href}" style="display:inline-block;padding:12px 22px;border-radius:999px;background:#17150f;color:#fff;font-weight:600;text-decoration:none;">${back}</a>
</main>
</body>
</html>`
}
