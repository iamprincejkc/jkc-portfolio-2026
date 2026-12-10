/**
 * Coordination with the greeting that opens /me (components/HelloIntro.vue).
 *
 * The greeting is pure CSS so it plays from the first paint, before any
 * JavaScript has loaded, and finishes on its own even if none ever does. The
 * hero's entrance is GSAP and mounts later, so it asks here how long the
 * curtain still has before it lifts, and starts its own entrance then.
 */

/** sessionStorage key: the greeting plays once per visit, not on every reload. */
export const HELLO_SEEN_KEY = 'jkc-hello'

/** Fired on `window` when the visitor skips the greeting. */
export const HELLO_SKIP_EVENT = 'jkc:hello-skip'

/**
 * Runs in <head> before the body paints, so a visitor who has already seen
 * the greeting this session never sees a flash of it. Kept tiny and
 * dependency-free because it is inlined as a string.
 */
export const HELLO_HEAD_SCRIPT =
  `try{var s=sessionStorage;if(s.getItem('${HELLO_SEEN_KEY}'))` +
  `document.documentElement.classList.add('hello-seen');else s.setItem('${HELLO_SEEN_KEY}','1')}catch(e){}`

/**
 * Whether a CSS animation name is the curtain's lift.
 *
 * Not a plain comparison: Vue's scoped styles rename keyframes per component,
 * so `hello-lift` reaches the browser as `hello-lift-54b69692`, with a hash
 * that changes whenever the component does.
 */
export function isHelloLift(name: string): boolean {
  return name === 'hello-lift' || name.startsWith('hello-lift-')
}

/** Seconds until the greeting's curtain starts to lift; 0 if it is not playing. */
export function helloLiftIn(): number {
  const el = document.querySelector<HTMLElement>('[data-hello]')
  if (!el || el.classList.contains('hello--skip')) return 0
  if (getComputedStyle(el).display === 'none') return 0

  const lift = el
    .getAnimations()
    .find((a) => isHelloLift((a as CSSAnimation).animationName ?? ''))
  if (!lift || lift.playState === 'finished') return 0

  const delay = Number(lift.effect?.getTiming().delay ?? 0)
  const elapsed = Number(lift.currentTime ?? 0)
  return Math.max(0, (delay - elapsed) / 1000)
}
