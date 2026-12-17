import { describe, expect, it } from 'vitest'
import { MAX_AGE_MS, MIN_AGE_MS, checkFormToken, issueFormToken } from './form-token'

const SECRET = 're_test_key'
const T0 = Date.UTC(2026, 11, 17, 8, 0, 0)

describe('contact form token', () => {
  const token = issueFormToken(SECRET, T0)

  it('accepts its own token once a person could have filled the form in', () => {
    expect(checkFormToken(token, SECRET, T0 + MIN_AGE_MS)).toBe('ok')
    expect(checkFormToken(token, SECRET, T0 + MAX_AGE_MS)).toBe('ok')
  })

  it('treats a submission faster than a person as a bot', () => {
    expect(checkFormToken(token, SECRET, T0 + MIN_AGE_MS - 1)).toBe('too-fast')
  })

  it('refuses an old token', () => {
    expect(checkFormToken(token, SECRET, T0 + MAX_AGE_MS + 1)).toBe('expired')
  })

  it('refuses a missing, malformed or made-up token', () => {
    const later = T0 + 10_000
    expect(checkFormToken(undefined, SECRET, later)).toBe('missing')
    expect(checkFormToken('', SECRET, later)).toBe('missing')
    expect(checkFormToken('nonsense', SECRET, later)).toBe('forged')
    expect(checkFormToken(`${token}.extra`, SECRET, later)).toBe('forged')
    expect(checkFormToken(issueFormToken('another-key', T0), SECRET, later)).toBe('forged')
    // Moving the timestamp back to dodge the minimum age breaks the signature.
    const [, sig] = token.split('.')
    expect(checkFormToken(`${(T0 - 60_000).toString(36)}.${sig}`, SECRET, later)).toBe('forged')
  })
})
