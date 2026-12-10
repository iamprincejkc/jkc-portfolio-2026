<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'

/**
 * The portfolio's own pointer.
 *
 * A dot that sits exactly where the mouse is, and a ring that follows it with
 * a little lag and stretches along the direction of travel. The whole layer
 * blends with `difference`, so it stays visible on the black page, on the
 * cream accent and on photos alike, and inverts whatever it covers.
 *
 * It changes shape with what is under it:
 * - links and buttons: the ring fills and grows, inverting the label beneath;
 * - `[data-cursor="invert"]`: a large inverting lens (the hero name);
 * - `[data-cursor-label="..."]`: a cream disc that says what a click does;
 * - text fields: it steps aside and the native caret comes back, because
 *   nobody should have to aim a text cursor with a circle.
 * `[data-magnetic]` elements lean toward the pointer while it is over them.
 *
 * It only exists for a real mouse. Touch screens have no pointer to replace,
 * and `prefers-reduced-motion` keeps the native cursor: a trailing ring is
 * motion the visitor did not ask for. Both are re-checked live, so plugging a
 * mouse into a tablet or flipping the OS setting takes effect without a reload.
 */

type Mode = 'default' | 'link' | 'invert' | 'label' | 'text'

const FINE_POINTER = '(hover: hover) and (pointer: fine)'
const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'
const INTERACTIVE = 'a[href], button:not(:disabled), [role="button"], label, summary, select'
const TEXT_ENTRY =
  'input:not([type="button"]):not([type="submit"]):not([type="reset"]):not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="color"]):not([type="file"]), textarea, [contenteditable]:not([contenteditable="false"])'

const enabled = ref(false)
const visible = ref(false)
const mode = ref<Mode>('default')
const label = ref('')
const pressed = ref(false)

const ringEl = ref<HTMLElement | null>(null)
const shapeEl = ref<HTMLElement | null>(null)
const dotEl = ref<HTMLElement | null>(null)

const route = useRoute()

/* Pointer, and the ring chasing it. */
let mouseX = -100
let mouseY = -100
let ringX = -100
let ringY = -100
let lastTime = 0
let raf = 0
let squash = 1

/*
 * Magnetic elements, eased in the same frame loop as the ring. The one under
 * the pointer chases an offset toward it; released ones ease back to rest
 * and drop out of the map once they get there.
 */
interface Pull {
  x: number
  y: number
  tx: number
  ty: number
}
const pulls = new Map<HTMLElement, Pull>()
let magnet: HTMLElement | null = null
let magnetRect: DOMRect | null = null

/** Where the magnet sits at rest, not where it has been pulled to. */
function measureMagnet() {
  const pull = magnet && pulls.get(magnet)
  if (!magnet || !pull) return
  const r = magnet.getBoundingClientRect()
  magnetRect = new DOMRect(r.left - pull.x, r.top - pull.y, r.width, r.height)
}

let fineQuery: MediaQueryList | null = null
let reducedQuery: MediaQueryList | null = null

function classify(target: EventTarget | null) {
  const el = target instanceof Element ? target : null
  if (!el) {
    mode.value = 'default'
    return
  }

  const labelled = el.closest<HTMLElement>('[data-cursor-label]')
  const flagged = el.closest<HTMLElement>('[data-cursor]')
  const typing = el.closest(TEXT_ENTRY)

  if (typing) {
    mode.value = 'text'
  } else if (labelled) {
    mode.value = 'label'
    label.value = labelled.dataset.cursorLabel ?? ''
  } else if (flagged?.dataset.cursor === 'invert') {
    mode.value = 'invert'
  } else if (el.closest(INTERACTIVE)) {
    mode.value = 'link'
  } else {
    mode.value = 'default'
  }

  const nextMagnet = el.closest<HTMLElement>('[data-magnetic]')
  if (nextMagnet !== magnet) {
    releaseMagnet()
    if (nextMagnet) {
      magnet = nextMagnet
      if (!pulls.has(magnet)) pulls.set(magnet, { x: 0, y: 0, tx: 0, ty: 0 })
      measureMagnet()
    }
  }
}

function releaseMagnet() {
  const pull = magnet && pulls.get(magnet)
  if (pull) pull.tx = pull.ty = 0
  magnet = null
  magnetRect = null
}

function settleMagnets() {
  for (const el of pulls.keys()) el.style.translate = ''
  pulls.clear()
}

function onMove(e: PointerEvent) {
  if (e.pointerType !== 'mouse') {
    visible.value = false
    return
  }
  mouseX = e.clientX
  mouseY = e.clientY
  if (!visible.value) {
    // Arrive where the mouse is rather than flying in from the last spot.
    ringX = mouseX
    ringY = mouseY
    visible.value = true
  }

  const pull = magnet && pulls.get(magnet)
  if (pull && magnetRect) {
    pull.tx = (mouseX - (magnetRect.left + magnetRect.width / 2)) * 0.3
    pull.ty = (mouseY - (magnetRect.top + magnetRect.height / 2)) * 0.4
  }
}

function onOver(e: PointerEvent) {
  if (e.pointerType === 'mouse') classify(e.target)
}

function onDown(e: PointerEvent) {
  if (e.pointerType === 'mouse') pressed.value = true
}

function onUp() {
  pressed.value = false
}

/** Leaving the window (or into an iframe): put the cursor away. */
function onLeave(e: MouseEvent) {
  if (!e.relatedTarget) {
    visible.value = false
    releaseMagnet()
  }
}

function onScroll() {
  // A magnet measured before a scroll is in the wrong place after it.
  measureMagnet()
}

function frame(now: number) {
  raf = requestAnimationFrame(frame)
  const dt = Math.min(64, lastTime ? now - lastTime : 16.7)
  lastTime = now

  // Frame-rate independent easing: the same feel at 60Hz and at 144Hz.
  const follow = 1 - Math.pow(1 - 0.22, dt / 16.7)
  const prevX = ringX
  const prevY = ringY
  ringX += (mouseX - ringX) * follow
  ringY += (mouseY - ringY) * follow

  const vx = (ringX - prevX) / (dt / 16.7)
  const vy = (ringY - prevY) / (dt / 16.7)
  const speed = Math.hypot(vx, vy)
  const stretch = Math.min(speed / 60, 0.45)
  const angle = Math.atan2(vy, vx)

  const target = pressed.value ? 0.82 : 1
  squash += (target - squash) * (1 - Math.pow(1 - 0.3, dt / 16.7))

  if (ringEl.value) ringEl.value.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`
  if (shapeEl.value) {
    shapeEl.value.style.transform =
      `rotate(${angle}rad) scale(${(1 + stretch) * squash}, ${(1 - stretch * 0.5) * squash})`
  }
  if (dotEl.value) dotEl.value.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`

  const pullRate = 1 - Math.pow(1 - 0.16, dt / 16.7)
  for (const [el, p] of pulls) {
    p.x += (p.tx - p.x) * pullRate
    p.y += (p.ty - p.y) * pullRate
    if (el !== magnet && Math.abs(p.x) + Math.abs(p.y) < 0.1) {
      el.style.translate = ''
      pulls.delete(el)
    } else {
      el.style.translate = `${p.x.toFixed(2)}px ${p.y.toFixed(2)}px`
    }
  }
}

function start() {
  if (enabled.value) return
  enabled.value = true
  document.documentElement.classList.add('has-custom-cursor')
  window.addEventListener('pointermove', onMove, { passive: true })
  window.addEventListener('pointerdown', onDown, { passive: true })
  window.addEventListener('pointerup', onUp, { passive: true })
  window.addEventListener('scroll', onScroll, { passive: true })
  document.addEventListener('pointerover', onOver, { passive: true })
  document.documentElement.addEventListener('mouseleave', onLeave)
  document.addEventListener('mouseout', onLeave)
  lastTime = 0
  raf = requestAnimationFrame(frame)
}

function stop() {
  if (!enabled.value) return
  enabled.value = false
  visible.value = false
  releaseMagnet()
  settleMagnets()
  document.documentElement.classList.remove('has-custom-cursor')
  window.removeEventListener('pointermove', onMove)
  window.removeEventListener('pointerdown', onDown)
  window.removeEventListener('pointerup', onUp)
  window.removeEventListener('scroll', onScroll)
  document.removeEventListener('pointerover', onOver)
  document.documentElement.removeEventListener('mouseleave', onLeave)
  document.removeEventListener('mouseout', onLeave)
  cancelAnimationFrame(raf)
}

function sync() {
  const wanted = !!fineQuery?.matches && !reducedQuery?.matches
  wanted ? start() : stop()
}

onMounted(() => {
  fineQuery = window.matchMedia(FINE_POINTER)
  reducedQuery = window.matchMedia(REDUCED_MOTION)
  fineQuery.addEventListener('change', sync)
  reducedQuery.addEventListener('change', sync)
  sync()
})

onBeforeUnmount(() => {
  fineQuery?.removeEventListener('change', sync)
  reducedQuery?.removeEventListener('change', sync)
  stop()
})

// A client-side navigation swaps the element under the pointer without a
// pointerover, so the old link's state would otherwise stick.
watch(
  () => route.fullPath,
  () => {
    mode.value = 'default'
    releaseMagnet()
  },
)
</script>

<template>
  <div
    v-if="enabled"
    class="cursor"
    :class="[`cursor--${mode}`, { 'is-visible': visible, 'is-pressed': pressed }]"
    aria-hidden="true"
  >
    <div ref="ringEl" class="cursor__ring">
      <div ref="shapeEl" class="cursor__shape" />
      <span class="cursor__label">{{ label }}</span>
    </div>
    <div ref="dotEl" class="cursor__dot" />
  </div>
</template>

<style>
/*
 * Unscoped on purpose: these hide the native cursor everywhere on the page,
 * and give it back over text fields, where a caret is the right tool.
 */
html.has-custom-cursor,
html.has-custom-cursor * {
  cursor: none !important;
}

html.has-custom-cursor
  :is(
    input:not([type='button'], [type='submit'], [type='reset'], [type='checkbox'], [type='radio'], [type='range'], [type='color'], [type='file']),
    textarea,
    [contenteditable]:not([contenteditable='false'])
  ) {
  cursor: text !important;
}
</style>

<style scoped>
.cursor {
  --cursor-ease: cubic-bezier(0.19, 1, 0.22, 1);
  position: fixed;
  inset: 0;
  z-index: 9999;
  pointer-events: none;
  /*
   * White in `difference` mode is "invert what is underneath": black page
   * becomes a white ring, the cream accent becomes a deep blue, a photo
   * becomes its negative. One colour that works on every background.
   */
  mix-blend-mode: difference;
  opacity: 0;
  transition: opacity 300ms ease;
}

.cursor.is-visible {
  opacity: 1;
}

.cursor__ring,
.cursor__dot {
  position: fixed;
  top: 0;
  left: 0;
  will-change: transform;
}

.cursor__ring {
  width: 0;
  height: 0;
}

.cursor__shape {
  position: absolute;
  top: calc(var(--size) / -2);
  left: calc(var(--size) / -2);
  width: var(--size);
  height: var(--size);
  border: 1.5px solid #fff;
  border-radius: 50%;
  --size: 38px;
  transition:
    width 450ms var(--cursor-ease),
    height 450ms var(--cursor-ease),
    top 450ms var(--cursor-ease),
    left 450ms var(--cursor-ease),
    background-color 300ms ease,
    border-color 300ms ease;
}

.cursor__dot {
  width: 6px;
  height: 6px;
  margin: -3px 0 0 -3px;
  border-radius: 50%;
  background: #fff;
  transition: opacity 200ms ease, scale 300ms var(--cursor-ease);
}

.cursor__label {
  position: absolute;
  top: 0;
  left: 0;
  translate: -50% -50%;
  white-space: nowrap;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: #0a0a0a;
  opacity: 0;
  scale: 0.6;
  transition:
    opacity 250ms ease,
    scale 450ms var(--cursor-ease);
}

/* Over a link or button: a filled disc that inverts the label under it. */
.cursor--link .cursor__shape {
  --size: 64px;
  background-color: #fff;
}

/* Over the hero name: a big lens. */
.cursor--invert .cursor__shape {
  --size: 150px;
  background-color: #fff;
}

/*
 * A labelled disc is the one state that is not inverted: a cream disc with
 * dark text reads better than its negative, so the blend comes off.
 */
.cursor--label {
  mix-blend-mode: normal;
}

.cursor--label .cursor__shape {
  --size: 92px;
  background-color: var(--color-accent);
  border-color: var(--color-accent);
}

.cursor--label .cursor__label {
  opacity: 1;
  scale: 1;
}

.cursor--link .cursor__dot,
.cursor--invert .cursor__dot,
.cursor--label .cursor__dot {
  opacity: 0;
  scale: 0;
}

/* Over a text field the native caret takes over. */
.cursor--text {
  opacity: 0 !important;
}
</style>
