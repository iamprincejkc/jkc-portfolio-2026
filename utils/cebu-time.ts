/**
 * The time where I am, and a guess at what I am doing with it.
 *
 * The hero shows it as a live line - "9:14 PM in Cebu · one more commit" - so
 * the first screen says a real person is on the other end, in a real place,
 * right now. Pure and time-zone explicit so it renders the same for a visitor
 * in Auckland, Tokyo or Manila, and so it can be tested without a clock.
 */

export interface CebuTime {
  /** 1-12 */
  hour: number
  /** Two digits, "00"-"59". */
  minute: string
  meridiem: 'AM' | 'PM'
  /** A short, lower-case line about what is probably happening. */
  status: string
}

/** Asia/Manila has no daylight saving, so a fixed +8 hours is exact all year. */
const UTC_OFFSET_MS = 8 * 60 * 60 * 1000

/** What a given hour (0-23, Cebu time) probably looks like. */
export function statusFor(hour24: number): string {
  if (hour24 < 5) return 'should be asleep. probably isn’t'
  if (hour24 < 8) return 'coffee first, then code'
  if (hour24 < 12) return 'deep in a pull request'
  if (hour24 < 13) return 'lunch, back in a bit'
  if (hour24 < 18) return 'shipping something'
  if (hour24 < 21) return 'side projects o’clock'
  return 'one more commit'
}

export function cebuTime(now: Date): CebuTime {
  const local = new Date(now.getTime() + UTC_OFFSET_MS)
  const hour24 = local.getUTCHours()
  const hour = hour24 % 12 === 0 ? 12 : hour24 % 12
  return {
    hour,
    minute: String(local.getUTCMinutes()).padStart(2, '0'),
    meridiem: hour24 < 12 ? 'AM' : 'PM',
    status: statusFor(hour24),
  }
}
