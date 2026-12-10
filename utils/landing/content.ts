/**
 * Everything the business landing page (`/`) says, in one place.
 *
 * The page is for small business owners, most of whom arrive from a cold
 * email and have only a Facebook page today. So the copy is plain and in the
 * first person: it is one engineer, not an agency.
 *
 * House rules for anything written here:
 * - No em dashes. A plain hyphen, or a full stop.
 * - No prices. Every job is quoted, and the quote is negotiable.
 * - JKC's title is Senior Software Engineer, never "web designer".
 * - No service area. The first clients are in Cebu but the offer is for
 *   anyone, anywhere; JKC being based in Cebu City is a fact about him, not a
 *   limit on who he works with.
 */

/**
 * How people reach JKC. A channel left empty is simply not shown, so adding a
 * phone or Messenger link later is one line here and nothing else.
 */
export const CONTACT = {
  /** Shown as text. */
  email: 'jankevin.dev@gmail.com',
  /** What the link actually opens: the +site tag sorts replies in Gmail. */
  emailHref: 'mailto:jankevin.dev+site@gmail.com?subject=Website%20for%20my%20business',
  /** Display form, e.g. '0917 123 4567'. Empty: hidden. */
  phone: '',
  /** International digits only, e.g. '639171234567'. Used for tel: and wa.me. */
  phoneIntl: '',
  /** Facebook username or page for an m.me link. Empty: hidden. */
  messenger: '',
  linkedin: 'https://ph.linkedin.com/in/iamprincejkc',
  github: 'https://github.com/iamprincejkc',
} as const

/** Where JKC is based. Shown as a fact about him, never as a service area. */
export const BASE = { city: 'Cebu City', country: 'Philippines', countryCode: 'PH' } as const

export interface Problem {
  title: string
  body: string
}

export const PROBLEMS: Problem[] = [
  {
    title: 'Your Facebook page is your only website',
    body: 'Your hours, prices and best photos are buried under months of posts. When someone searches Google for "dentist near me", a Facebook page rarely shows up first.',
  },
  {
    title: 'Your website is old, slow or "Not secure"',
    body: 'Chrome warns people away from sites without HTTPS. A page that takes ten seconds on mobile data, or breaks on a phone, loses the customer before they read a word.',
  },
  {
    title: 'You answer the same questions all day',
    body: '"How much?" "Are you open today?" "Where are you?" One clear website answers them before anyone has to ask, and sends the serious ones straight to your inbox.',
  },
]

export type ServiceIcon = 'layout' | 'refresh' | 'calendar' | 'search' | 'database' | 'shield'

export interface Service {
  icon: ServiceIcon
  title: string
  body: string
  points: string[]
  /** The two services the page leads with get the wide cards. */
  featured?: boolean
}

export const SERVICES: Service[] = [
  {
    icon: 'layout',
    title: 'Websites, designed and built for you',
    body: 'A website made for your business, not a template: what you offer, photos, location and hours, with one clear next step on every page.',
    points: ['Made for phones first', 'Loads fast, even on mobile data', 'HTTPS, no "Not secure" warning', 'Your own domain name'],
    featured: true,
  },
  {
    icon: 'database',
    title: 'Web platforms and business systems',
    body: 'When a website is not enough: customer portals, booking and order systems, dashboards and internal tools, built the way I build them for companies in Japan and New Zealand.',
    points: ['An admin panel you can update yourself', 'Customer accounts and portals', 'Inventory, sales and records', 'Connected to the tools you already use'],
    featured: true,
  },
  {
    icon: 'calendar',
    title: 'Booking, orders and inquiries',
    body: 'Appointment requests, order forms and quote requests that arrive in your email or a Google Sheet, with payment details or a payment link where you need them.',
    points: [],
  },
  {
    icon: 'search',
    title: 'Found on Google',
    body: 'Your Google Business Profile set up and linked, the search basics done properly, and simple numbers on how many people found you.',
    points: [],
  },
  {
    icon: 'refresh',
    title: 'Redesigns of old websites',
    body: 'An old, slow or broken site rebuilt to be fast, secure and easy to use on a phone, keeping the address and the Google ranking you already have.',
    points: [],
  },
  {
    icon: 'shield',
    title: 'Looked after once it is live',
    body: 'Hosting, security updates, small edits and fixes. You own the domain and the site, and you can always take it elsewhere.',
    points: [],
  },
]

export interface Project {
  name: string
  kind: string
  where: string
  body: string
  url: string
  host: string
  /** A 1280x800 still from /videos/work. */
  image: string
}

/**
 * Real work, built or maintained by JKC at AXIALINK (formerly OSL
 * International; the company was renamed, so the page uses the new name). Kept to the
 * pieces a business owner can open and judge for themselves.
 */
export const PROJECTS: Project[] = [
  {
    name: 'Capital Financial Services',
    kind: 'Website and loan calculator',
    where: 'New Zealand',
    body: 'A fast, plain-spoken finance site with a live repayment calculator up front and an enquiry flow behind it.',
    url: 'https://capitalfinancialservices.co.nz/',
    host: 'capitalfinancialservices.co.nz',
    image: '/videos/work/cfs.webp',
  },
  {
    name: 'Jet Logistics',
    kind: 'Company website',
    where: 'Japan',
    body: 'Vehicle shipping out of Kobe: live shipping schedules, a services catalogue and quote requests.',
    url: 'https://www.jetlogistics.co.jp/',
    host: 'jetlogistics.co.jp',
    image: '/videos/work/jet.webp',
  },
  {
    name: 'Global Inspection Specialists',
    kind: 'Web platform',
    where: 'Japan and worldwide',
    body: 'Vehicle and equipment inspection, with live certificate checks for governments and buyers.',
    url: 'https://globalinspectionspecialist.com/',
    host: 'globalinspectionspecialist.com',
    image: '/videos/work/gis.webp',
  },
  {
    name: 'IBC Auto',
    kind: 'Online marketplace',
    where: 'Japan',
    body: 'A used-car export marketplace with search across 100,000+ vehicles, auctions and detailed vehicle pages.',
    url: 'https://ibcauto.com/search',
    host: 'ibcauto.com',
    image: '/videos/work/ibc.webp',
  },
]

export interface ShowcaseShot {
  /** File stem in public/images/showcase: `<slug>-288.webp` and `<slug>-576.webp`. */
  slug: string
  app: string
  /** What the screen shows, for the image's alt text and the hover label. */
  screen: string
  /**
   * The screenshot's top-edge colour. On the phone in the hand it continues up
   * behind the notch as a status bar, so the notch never covers the app bar.
   */
  top?: string
}

/**
 * JKC's own apps, for the "Apps I build for myself" section
 * (components/landing/AppShowcase.vue). Images are built by
 * scripts/build-showcase.mjs from each project's own screenshots, all on demo
 * data.
 *
 * Five columns per row. The middle one stays empty on purpose: the phone in the
 * hand travels down that column as the page scrolls, so it reads as one of
 * these phones, picked up.
 */
export const SHOWCASE_ROWS: [ShowcaseShot, ShowcaseShot, null, ShowcaseShot, ShowcaseShot][] = [
  [
    { slug: 'hushkey-groups', app: 'Hushkey', screen: 'Password vault, grouped' },
    { slug: 'tally-home', app: 'Tally', screen: 'Who has paid this month' },
    null,
    { slug: 'shiftbell-standup', app: 'Shiftbell', screen: 'A meeting alarm' },
    { slug: 'jgents-mobile', app: 'JGENTS', screen: 'AI agents at work, live' },
  ],
  [
    { slug: 'shiftbell-home', app: 'Shiftbell', screen: 'Work alarms' },
    { slug: 'xray-mirror', app: 'X-Ray Mirror', screen: 'Anatomy on your reflection' },
    null,
    { slug: 'hushkey-item', app: 'Hushkey', screen: 'A saved login' },
    { slug: 'tally-breakdown', app: 'Tally', screen: 'How a bill is split' },
  ],
  [
    { slug: 'tally-subscriptions', app: 'Tally', screen: 'Every shared plan' },
    { slug: 'shiftbell-late', app: 'Shiftbell', screen: 'Late to time in' },
    null,
    { slug: 'hushkey-locked', app: 'Hushkey', screen: 'Locked vault' },
    { slug: 'notchpoint', app: 'Notchpoint', screen: 'AI usage limits on the desktop' },
  ],
]

/**
 * What plays on the phone in the hand, in order. Screens that are not on the
 * wall, so the phone never shows the card right beside it. Exactly four: the
 * reel's keyframes in AppShowcase.vue are written for four plus a loop copy.
 */
export const SHOWCASE_REEL: [ShowcaseShot, ShowcaseShot, ShowcaseShot, ShowcaseShot] = [
  { slug: 'shiftbell-time-in', app: 'Shiftbell', screen: 'Time to clock in', top: '#0b0d13' },
  { slug: 'hushkey-passwords', app: 'Hushkey', screen: 'Passwords, synced with the PC', top: '#12131c' },
  { slug: 'tally-behind', app: 'Tally', screen: 'Who is behind on payments', top: '#0c0c0c' },
  { slug: 'shiftbell-editor', app: 'Shiftbell', screen: 'Setting an alarm', top: '#a8a6a4' },
]

/**
 * The JGENTS clip on the home page (components/landing/JgentsVideo.vue), also
 * described to search engines as a VideoObject (utils/landing/seo.ts).
 *
 * Recorded 2026-12-10 from JGENTS's demo mode (`?mock=1`), never the live
 * office: the harness is `.local/readme-shots/video.mjs` in the JGENTS repo
 * (Personal/habblaud). It aborts every call to the JGENTS server, so neither
 * the owner's real sessions nor the private creature pack can reach a frame,
 * and records the page's own paint frames over the Chrome DevTools protocol.
 * Encoded like the work reel (scripts/record-work.mjs): H.264, veryslow,
 * tune animation, CRF 28, faststart, no audio, 30 fps.
 *   1280x720 330 KB, 768x432 186 KB, poster WebP 87 KB.
 * Re-record: `node .local/readme-shots/video.mjs 16 22 2` with CAM_DX=-5
 * CAM_DY=0.5, then the ffmpeg lines in that script's header.
 */
export const JGENTS_VIDEO = {
  name: 'JGENTS: AI coding agents at work in a pixel-art office',
  description:
    'A 16-second screen recording of JGENTS, an app by Jan Kevin that shows every AI coding agent on a computer as a pixel-art character at a desk, with what each one is doing and when it needs its owner.',
  src: '/videos/jgents.mp4',
  mobile: '/videos/jgents-m.mp4',
  poster: '/videos/jgents.webp',
  width: 1280,
  height: 720,
  /** ISO 8601, for the VideoObject. */
  duration: 'PT16S',
  uploadDate: '2026-12-10',
  repo: 'https://github.com/iamprincejkc/jgents',
} as const

export interface Step {
  title: string
  body: string
}

export const STEPS: Step[] = [
  {
    title: 'Tell me about your business',
    body: 'Send a message through the form or by email. What you sell, who your customers are, and what you have today.',
  },
  {
    title: 'Get a plan and a free first draft',
    body: 'I reply within a day or two with what I would build, a quote that fits your budget, and a first draft of your homepage, free.',
  },
  {
    title: 'Watch it come together',
    body: 'You check progress on your own phone as I build. A landing page usually takes one to two weeks.',
  },
  {
    title: 'Launch, then I stay around',
    body: 'I put it live on your domain, link your Google profile and social pages, and show you how to update it.',
  },
]

export interface Faq {
  q: string
  a: string
}

export const FAQS: Faq[] = [
  {
    q: 'How much does it cost?',
    a: 'It depends on what you need, so every project gets its own quote, and the price is open to discussion. You see the full price before any work starts, and you can pay in parts.',
  },
  {
    q: 'I already have a Facebook page. Why do I need a website?',
    a: 'Keep the page, it is where your regulars are. A website is what new customers find on Google, it shows your services and location without the scrolling, and it makes you look established. The two work best linked together, and I link them for you.',
  },
  {
    q: 'How long does it take?',
    a: 'A landing page usually takes one to two weeks from the day you send your photos and details. A booking form or an order form adds a few days. Bigger systems are planned with you in stages.',
  },
  {
    q: 'Will I pay for hosting every month?',
    a: 'Usually not much, if anything. A simple site can run on free or very low-cost hosting. The yearly cost to plan for is your domain name, and I will tell you the exact amount up front.',
  },
  {
    q: 'Can I update it myself?',
    a: 'Yes. I can set it up so you can change prices, photos and hours yourself, and I will show you how. Or just send me a message and I will do it.',
  },
  {
    q: 'Do you work with businesses outside the Philippines?',
    a: 'Yes. I am based in Cebu City, Philippines, and I work with clients anywhere over video calls, chat and email. Most of my work so far has been for companies in Japan and New Zealand. If you are nearby, I am happy to meet in person.',
  },
  {
    q: 'Do you build bigger systems too?',
    a: 'Yes. Most of my career has been business software: inventory, records, internal tools and customer portals for companies in Japan, New Zealand and the Philippines. Today I am a Senior Software Engineer at AXIALINK. If your business needs more than a website, we can talk about that.',
  },
]
