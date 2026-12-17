/**
 * The token the contact forms send with a submission, so the server knows the
 * page sent it rather than a bot posting the HTML form's fields. See
 * server/utils/form-token.ts.
 *
 * `prime()` fetches it when someone starts on a form (focus or tap), not on
 * page load. `get()` returns one that the server will accept: it fetches
 * first if needed, replaces one held past an hour, and waits out the
 * server's minimum age, so a fast but real person is delayed by a moment
 * instead of being dropped as a bot.
 */

/** A little over the server's MIN_AGE_MS, for clock rounding. */
const MIN_AGE_MS = 3_500
/** Well inside the server's MAX_AGE_MS, so a page left open never sends a stale one. */
const REFRESH_AFTER_MS = 60 * 60 * 1000

let held: { token: string; at: number } | null = null
let pending: Promise<void> | null = null

function prime(): Promise<void> {
  if (held && Date.now() - held.at > REFRESH_AFTER_MS) held = null
  if (held) return Promise.resolve()
  pending ??= $fetch<{ token: string }>('/api/contact/token')
    .then(({ token }) => {
      held = { token, at: Date.now() }
    })
    .finally(() => {
      pending = null
    })
  return pending
}

async function get(): Promise<string> {
  await prime()
  const wait = MIN_AGE_MS - (Date.now() - held!.at)
  if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait))
  return held!.token
}

export function useFormToken() {
  return {
    /** Start fetching; errors surface later from get(). */
    prime: () => void prime().catch(() => {}),
    get,
  }
}
