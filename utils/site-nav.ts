/**
 * The portfolio's navigation, shared by components/SiteHeader.vue and
 * components/SiteFooter.vue so the two never drift apart.
 *
 * Every link is a full path, never a bare "#work": the same header renders on
 * /me/, /about/ and the tool pages, and a bare hash only works on the page
 * that holds the section. On /about/ "Work" used to go nowhere, and there was
 * no way back to /me/ ("About me") at all.
 *
 * Naming: /me/ is "About me", the page the business site's "About me" link
 * opens. /about/ is the longer biography, called "My story" so the two are
 * never confused.
 */
export interface NavLink {
  to: string
  label: string
}

/** The sections and pages, in reading order. */
export const PORTFOLIO_NAV: NavLink[] = [
  { to: '/', label: 'Home' },
  { to: '/me/', label: 'About me' },
  { to: '/me/#work', label: 'Work' },
  { to: '/me/#experience', label: 'Experience' },
  { to: '/about/', label: 'My story' },
  { to: '/me/#contact', label: 'Contact' },
]

/** The free tools on the site. */
export const TOOLS_NAV: NavLink[] = [
  { to: '/qr-generator/', label: 'QR generator' },
  { to: '/n8n/', label: 'n8n library' },
  { to: '/public-api/', label: 'Public API directory' },
]
