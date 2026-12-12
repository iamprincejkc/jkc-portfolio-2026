/**
 * The three tap-to-answer questions at the top of the landing page's contact
 * form, shared by the form (components/landing/Contact.vue) and the server
 * (server/api/contact.post.ts), so a label is written once and the server
 * only ever accepts an answer the form could have offered.
 *
 * Answers travel as flat fields named after the question ids (`need`,
 * `today`, `when`), the same in a JSON post and in a plain form post, and
 * public/forms.html declares the same names for the Netlify Forms archive.
 *
 * Changing an option's `value` breaks nothing but old analytics; changing
 * its `label` changes what lands in the inbox.
 */

export type BriefOption = {
  value: string
  label: string
  hint: string
}

export type BriefQuestion = {
  id: 'need' | 'today' | 'when'
  /** Asked in the form. */
  question: string
  /** Shown beside the answer in the email, where the question is too long. */
  short: string
  options: readonly BriefOption[]
}

export const BRIEF_QUESTIONS: readonly BriefQuestion[] = [
  {
    id: 'need',
    question: 'What do you need?',
    short: 'Needs',
    options: [
      { value: 'website', label: 'A new website', hint: 'Your first website, or a fresh start' },
      { value: 'redesign', label: 'A redesign', hint: 'Make the website you have better' },
      { value: 'booking', label: 'Online booking or orders', hint: 'Let customers book or order themselves' },
      { value: 'platform', label: 'A web platform or system', hint: 'Portals, dashboards, internal tools' },
      { value: 'unsure', label: 'Not sure yet', hint: 'Help me work out what would help' },
    ],
  },
  {
    id: 'today',
    question: 'What do you have online today?',
    short: 'Has today',
    options: [
      { value: 'nothing', label: 'Nothing yet', hint: 'Starting from scratch' },
      { value: 'social', label: 'Social media pages', hint: 'Facebook, Instagram, TikTok' },
      { value: 'website', label: 'A website', hint: 'One that needs work, or more' },
      { value: 'systems', label: 'A website and other systems', hint: 'Booking, stock, accounts and so on' },
    ],
  },
  {
    id: 'when',
    question: 'When would you like it?',
    short: 'Timing',
    options: [
      { value: 'asap', label: 'As soon as possible', hint: 'Within a few weeks' },
      { value: 'months', label: 'In the next 1 to 3 months', hint: 'Planning ahead' },
      { value: 'later', label: 'Later this year', hint: 'No rush' },
      { value: 'exploring', label: 'Just exploring', hint: 'Seeing what is possible' },
    ],
  },
]

export type BriefAnswer = {
  id: BriefQuestion['id']
  short: string
  label: string
}

/**
 * The answers in a submission, in question order, as labels. Anything that is
 * not one of the offered values is dropped rather than echoed, so the email
 * never carries free text through these fields.
 */
export function readBrief(body: Record<string, unknown> | null | undefined): BriefAnswer[] {
  return BRIEF_QUESTIONS.flatMap((q) => {
    const raw = body?.[q.id]
    const option = typeof raw === 'string' ? q.options.find((o) => o.value === raw) : undefined
    return option ? [{ id: q.id, short: q.short, label: option.label }] : []
  })
}

/** "A redesign · Social media pages · Just exploring", for subject lines and previews. */
export function briefSummary(answers: readonly BriefAnswer[]): string {
  return answers.map((a) => a.label).join(' · ')
}
