import { onBeforeUnmount, onMounted, type Ref } from 'vue'

/**
 * Two small pointer toys for the hero, sharing one rule: they exist only for
 * a real mouse with motion allowed, and they cost nothing when idle - the
 * animation frame loop stops as soon as everything has settled.
 *
 * - `useLetterSwell`: letters of the name rise and warm as the pointer nears.
 * - `useTileRipple`: the tiles of the portrait part around the pointer, and a
 *   click sends a ripple through the face. The ripple is the one toy touch
 *   screens get too: a tap on the face sends it.
 *
 * Both write the individual `translate` / `scale` CSS properties rather than
 * `transform`, because GSAP owns `transform` on the same elements (the name's
 * entrance, the portrait's scroll shatter). The two compose instead of
 * fighting.
 */

const FINE_POINTER = '(hover: hover) and (pointer: fine)'
const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'

function allowed() {
  return window.matchMedia(FINE_POINTER).matches && !window.matchMedia(REDUCED_MOTION).matches
}

/** Frame-rate independent approach factor: the same feel at 60Hz and 144Hz. */
function ease(rate: number, dt: number) {
  return 1 - Math.pow(1 - rate, dt / 16.7)
}

/**
 * Drives `[data-char]` children of `container`. Each gets `--heat` (0-1) for
 * colour, and a lift proportional to its own font size.
 */
export function useLetterSwell(container: Ref<HTMLElement | null>) {
  let chars: HTMLElement[] = []
  let heat: number[] = []
  let px = -1e4
  let py = -1e4
  let raf = 0
  let last = 0

  function frame(now: number) {
    const host = container.value
    if (!host) return
    const dt = Math.min(64, last ? now - last : 16.7)
    last = now
    const k = ease(0.16, dt)
    const box = host.getBoundingClientRect()
    let moving = false

    for (let i = 0; i < chars.length; i++) {
      const c = chars[i]
      // offset* ignore transforms, so a letter mid-lift is measured where it rests.
      const cx = box.left + c.offsetLeft + c.offsetWidth / 2
      const cy = box.top + c.offsetTop + c.offsetHeight / 2
      const radius = c.offsetHeight * 1.5
      const near = Math.max(0, 1 - Math.hypot(px - cx, py - cy) / radius)
      const target = near * near
      heat[i] += (target - heat[i]) * k
      if (Math.abs(target - heat[i]) > 0.002) moving = true

      const h = heat[i]
      c.style.translate = `0 ${(-h * c.offsetHeight * 0.14).toFixed(2)}px`
      c.style.scale = (1 + h * 0.1).toFixed(4)
      c.style.setProperty('--heat', h.toFixed(3))
    }

    last = moving ? now : 0
    raf = moving ? requestAnimationFrame(frame) : 0
  }

  function wake() {
    if (!raf) raf = requestAnimationFrame(frame)
  }

  function onMove(e: PointerEvent) {
    if (e.pointerType !== 'mouse') return
    px = e.clientX
    py = e.clientY
    wake()
  }

  function onLeave() {
    px = py = -1e4
    wake()
  }

  onMounted(() => {
    const host = container.value
    if (!host || !allowed()) return
    chars = [...host.querySelectorAll<HTMLElement>('[data-char]')]
    heat = chars.map(() => 0)
    window.addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('mouseleave', onLeave)
  })

  onBeforeUnmount(() => {
    cancelAnimationFrame(raf)
    window.removeEventListener('pointermove', onMove)
    document.documentElement.removeEventListener('mouseleave', onLeave)
  })
}

interface Wave {
  x: number
  y: number
  born: number
}

/**
 * Drives the `.tile` children of `portrait`, laid out as a `cols` x `rows`
 * grid. `active()` lets the caller switch it off - the hero does once the
 * scroll has started shattering the portrait.
 */
export function useTileRipple(
  portrait: Ref<HTMLElement | null>,
  cols: number,
  rows: number,
  active: () => boolean = () => true,
) {
  let tiles: HTMLElement[] = []
  let cur: Float32Array
  let px = -1e4
  let py = -1e4
  let raf = 0
  let last = 0
  const waves: Wave[] = []

  const RADIUS = 170
  const PUSH = 18
  const WAVE_LIFE = 1100
  const WAVE_SPEED = 0.75 // px per ms
  const WAVE_BAND = 70
  const WAVE_PUSH = 22

  function frame(now: number) {
    const host = portrait.value
    if (!host) return
    const dt = Math.min(64, last ? now - last : 16.7)
    last = now
    const k = ease(0.18, dt)
    const box = host.getBoundingClientRect()
    const tw = box.width / cols
    const th = box.height / rows
    const on = active()

    while (waves.length && now - waves[0].born > WAVE_LIFE) waves.shift()

    let moving = waves.length > 0
    for (let i = 0; i < tiles.length; i++) {
      const cx = box.left + ((i % cols) + 0.5) * tw
      const cy = box.top + (Math.floor(i / cols) + 0.5) * th
      let tx = 0
      let ty = 0
      let ts = 0

      if (on) {
        const dx = cx - px
        const dy = cy - py
        const d = Math.hypot(dx, dy) || 1
        const near = Math.max(0, 1 - d / RADIUS)
        const f = near * near
        tx += (dx / d) * f * PUSH
        ty += (dy / d) * f * PUSH
        ts += f * 0.14

        for (const w of waves) {
          const age = now - w.born
          const wx = cx - w.x
          const wy = cy - w.y
          const wd = Math.hypot(wx, wy) || 1
          const band = Math.max(0, 1 - Math.abs(wd - age * WAVE_SPEED) / WAVE_BAND)
          const amp = band * WAVE_PUSH * (1 - age / WAVE_LIFE)
          tx += (wx / wd) * amp
          ty += (wy / wd) * amp
          ts += band * 0.12 * (1 - age / WAVE_LIFE)
        }
      }

      const j = i * 3
      cur[j] += (tx - cur[j]) * k
      cur[j + 1] += (ty - cur[j + 1]) * k
      cur[j + 2] += (ts - cur[j + 2]) * k
      if (Math.abs(tx - cur[j]) + Math.abs(ty - cur[j + 1]) > 0.05 || Math.abs(ts - cur[j + 2]) > 0.002) moving = true

      const t = tiles[i]
      t.style.translate = `${cur[j].toFixed(2)}px ${cur[j + 1].toFixed(2)}px`
      t.style.scale = (1 - cur[j + 2]).toFixed(4)
    }

    last = moving ? now : 0
    raf = moving ? requestAnimationFrame(frame) : 0
  }

  function wake() {
    if (!raf) raf = requestAnimationFrame(frame)
  }

  function onMove(e: PointerEvent) {
    if (e.pointerType !== 'mouse') return
    px = e.clientX
    py = e.clientY
    if (raf) return
    // Asleep and nowhere near the face: nothing to do, not even one frame.
    const box = portrait.value?.getBoundingClientRect()
    if (!box) return
    const near =
      px > box.left - RADIUS && px < box.right + RADIUS && py > box.top - RADIUS && py < box.bottom + RADIUS
    if (near) wake()
  }

  /** Any pointer: a tap on a phone sends the same ripple as a click. */
  function onDown(e: PointerEvent) {
    if (!active()) return
    waves.push({ x: e.clientX, y: e.clientY, born: performance.now() })
    wake()
  }

  function onLeave() {
    px = py = -1e4
    wake()
  }

  onMounted(() => {
    const host = portrait.value
    if (!host || window.matchMedia(REDUCED_MOTION).matches) return
    tiles = [...host.querySelectorAll<HTMLElement>('.tile')]
    cur = new Float32Array(tiles.length * 3)
    host.addEventListener('pointerdown', onDown, { passive: true })
    // Hover only means something with a mouse.
    if (!allowed()) return
    window.addEventListener('pointermove', onMove, { passive: true })
    host.addEventListener('pointerleave', onLeave)
  })

  onBeforeUnmount(() => {
    cancelAnimationFrame(raf)
    window.removeEventListener('pointermove', onMove)
    portrait.value?.removeEventListener('pointerdown', onDown)
    portrait.value?.removeEventListener('pointerleave', onLeave)
  })
}
