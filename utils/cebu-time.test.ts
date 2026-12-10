import { describe, expect, it } from 'vitest'
import { cebuTime, statusFor } from './cebu-time'

describe('cebuTime', () => {
  it('converts UTC to Cebu time, eight hours ahead', () => {
    expect(cebuTime(new Date('2026-11-19T13:14:00Z'))).toMatchObject({ hour: 9, minute: '14', meridiem: 'PM' })
  })

  it('crosses midnight into the next day', () => {
    expect(cebuTime(new Date('2026-11-19T16:05:00Z'))).toMatchObject({ hour: 12, minute: '05', meridiem: 'AM' })
  })

  it('reads noon as 12 PM', () => {
    expect(cebuTime(new Date('2026-11-19T04:00:00Z'))).toMatchObject({ hour: 12, minute: '00', meridiem: 'PM' })
  })

  it('does not depend on the visitor’s own time zone', () => {
    const at = new Date(Date.UTC(2026, 0, 1, 1, 30))
    expect(cebuTime(at)).toMatchObject({ hour: 9, minute: '30', meridiem: 'AM' })
  })
})

describe('statusFor', () => {
  it('has a line for every hour of the day', () => {
    for (let h = 0; h < 24; h++) expect(statusFor(h)).toBeTruthy()
  })

  it('changes at the hour boundaries', () => {
    expect(statusFor(4)).not.toBe(statusFor(5))
    expect(statusFor(11)).not.toBe(statusFor(12))
    expect(statusFor(20)).not.toBe(statusFor(21))
  })
})
