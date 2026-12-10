import type { RouterConfig } from '@nuxt/schema'
import { START_LOCATION, type RouteLocationNormalized } from 'vue-router'

/**
 * Scrolling on navigation, written out because Nuxt's default breaks two of
 * this site's links (found 2026-12-10, clicking the portfolio header):
 *
 *  1. /about/ -> "Work" (/me/#work) landed ~700px past the section. Nuxt
 *     scrolls as soon as the page has rendered, but /me's pinned sections
 *     (GSAP ScrollTrigger in SelectedWork and friends) add their pin spacing a
 *     moment later, which moves every section below them after the jump.
 *  2. /me/ -> "Contact" did nothing when Lenis (plugins/lenis.client.ts) was
 *     still gliding from a wheel turn - the usual case, since the header only
 *     reappears when you scroll up. Nuxt's jump is a native scroll; Lenis
 *     finishes its own glide on the next frame and scrolls straight back.
 *
 * So a hash is scrolled to here: through Lenis when it is running (which
 * cancels its glide), and then held on target while late layout settles,
 * until the visitor scrolls themselves. Everything else keeps Nuxt's default
 * behaviour: the saved position on back/forward, the top for a new page.
 */

/** Below the header: the element's scroll-margin plus the page's scroll-padding. */
function marginTop(el: Element) {
  const own = Number.parseFloat(getComputedStyle(el).scrollMarginTop) || 0
  const page = Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0
  return own + page
}

function findHash(hash: string) {
  try {
    return document.getElementById(decodeURIComponent(hash.slice(1)))
  } catch {
    return null
  }
}

function scrollToHash(hash: string, smooth: boolean) {
  const el = findHash(hash)
  if (!el) return
  const { $lenis } = useNuxtApp() as {
    $lenis?: { scrollTo: (t: HTMLElement | number, o?: Record<string, unknown>) => void }
  }
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const go = (immediate: boolean) => {
    const offset = -marginTop(el)
    if ($lenis) $lenis.scrollTo(el, { offset, immediate, force: true })
    else window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + offset, behavior: immediate ? 'instant' : 'smooth' })
  }
  go(!smooth || reduced)

  // Hold the target while late layout settles, unless the visitor takes over.
  let userMoved = false
  const stop = () => (userMoved = true)
  const events = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const
  for (const e of events) window.addEventListener(e, stop, { passive: true, once: true })
  const settleFrom = smooth && !reduced ? 1400 : 0
  for (const ms of [150, 450, 1000, 2000]) {
    window.setTimeout(() => {
      if (userMoved || location.hash !== hash) return
      if (Math.abs(el.getBoundingClientRect().top - marginTop(el)) > 2) go(true)
    }, settleFrom + ms)
  }
  window.setTimeout(() => {
    for (const e of events) window.removeEventListener(e, stop)
  }, settleFrom + 2100)
}

const samePage = (to: RouteLocationNormalized, from: RouteLocationNormalized) =>
  to.path.replace(/\/$/, '') === from.path.replace(/\/$/, '')

export default <RouterConfig>{
  scrollBehavior(to, from, savedPosition) {
    // First load: the browser has already restored or jumped. A shared link to
    // a section (/me/#experience) still needs holding while the pins build.
    if (from === START_LOCATION) {
      if (to.hash) window.setTimeout(() => scrollToHash(to.hash, false), 0)
      return false
    }

    if (samePage(to, from) && from.fullPath !== to.fullPath) {
      if (to.hash) {
        scrollToHash(to.hash, true)
        return false
      }
      return from.hash ? { left: 0, top: 0 } : false
    }

    const nuxtApp = useNuxtApp()
    // Run after the new page has rendered (and finished any transition).
    return new Promise((resolve) => {
      nuxtApp.hooks.hookOnce('page:loading:end', () => {
        const done = () =>
          requestAnimationFrame(() => {
            if (savedPosition) return resolve(savedPosition)
            if (to.hash && findHash(to.hash)) {
              scrollToHash(to.hash, false)
              return resolve(false)
            }
            resolve({ left: 0, top: 0 })
          })
        const transition = (nuxtApp as unknown as { '~transitionPromise'?: Promise<void> })['~transitionPromise']
        if (transition) transition.then(done)
        else done()
      })
    })
  },
}
