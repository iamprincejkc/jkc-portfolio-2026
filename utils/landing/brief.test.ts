import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { BRIEF_QUESTIONS, briefSummary, readBrief } from './brief'

describe('contact form questions', () => {
  it('reads offered answers as labels, in question order', () => {
    const answers = readBrief({ when: 'exploring', need: 'redesign', today: 'social' })
    expect(answers.map((a) => a.id)).toEqual(['need', 'today', 'when'])
    expect(briefSummary(answers)).toBe('A redesign · Social media pages · Just exploring')
  })

  it('drops anything the form could not have offered', () => {
    expect(readBrief({ need: '<script>alert(1)</script>', today: 42, when: 'later' })).toEqual([
      { id: 'when', short: 'Timing', label: 'Later this year' },
    ])
    expect(readBrief(null)).toEqual([])
  })

  it('has unique values, and never says "small business"', () => {
    for (const q of BRIEF_QUESTIONS) {
      const values = q.options.map((o) => o.value)
      expect(new Set(values).size).toBe(values.length)
    }
    expect(JSON.stringify(BRIEF_QUESTIONS)).not.toMatch(/small business/i)
  })

  it('is declared in public/forms.html, so Netlify Forms archives the answers', () => {
    const html = readFileSync(join(__dirname, '../../public/forms.html'), 'utf8')
    for (const q of BRIEF_QUESTIONS) expect(html).toContain(`name="${q.id}"`)
  })
})
