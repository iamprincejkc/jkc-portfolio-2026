import { issueFormToken } from '../../utils/form-token'

/**
 * A signed timestamp for the contact forms to send back with a submission.
 * See server/utils/form-token.ts for why. The page asks for it once someone
 * starts on a form, never on page load, so a visit costs nothing.
 *
 * Never cached: server/middleware/security-headers.ts marks everything under
 * /api/contact no-store, and every token must carry the time it was issued.
 */
export default defineEventHandler(() => {
  const secret = String(useRuntimeConfig().resendApiKey ?? '')
  if (!secret) throw createError({ statusCode: 503, statusMessage: 'Contact is not configured.' })
  return { token: issueFormToken(secret) }
})
