<script setup lang="ts">
import { useNuxtApp } from 'nuxt/app'
import { onMounted, onBeforeUnmount, ref } from 'vue'
import { cebuTime, type CebuTime } from '~/utils/cebu-time'
import { HELLO_SKIP_EVENT, helloLiftIn } from '~/utils/hello'

const heroRef = ref<HTMLElement | null>(null)
const tilesRef = ref<HTMLElement | null>(null)
const nameRef = ref<HTMLElement | null>(null)
const portraitRef = ref<HTMLElement | null>(null)

/** The name, one element per letter so each can rise and react on its own. */
const NAME_LINES = [
  { text: 'Jan', accent: false },
  { text: 'Kevin', accent: true },
]
/** Set once the letters have risen, which lifts their line masks. */
const nameRevealed = ref(false)

/*
 * The live line under the eyebrow. Client-only: the page is prerendered, so
 * whatever time the build ran at would otherwise be baked into the HTML and
 * then flicker to the real one on hydration.
 */
const now = ref<CebuTime | null>(null)
let clockTimer: ReturnType<typeof setInterval> | undefined

/** The scroll-driven shatter; its `progress` (0-1) says how far apart the face is. */
let shatterTrigger: { kill: (revert?: boolean) => void; progress: number } | null = null

useLetterSwell(nameRef)
// The face stops reacting once scrolling has started taking it apart.
useTileRipple(portraitRef, 12, 16, () => (shatterTrigger?.progress ?? 0) < 0.03)

const COLS = 12
const ROWS = 16
const tiles = Array.from({ length: COLS * ROWS }, (_, i) => i)

/**
 * Where each tile goes when the portrait comes apart.
 *
 * The old version gave every tile the same uniform random nudge, which is why
 * it read as static rather than as something breaking: noise in all directions
 * at one amplitude has no centre, so the eye never finds the face inside it.
 *
 * Each tile now flies *outward from the middle*, and how far it travels grows
 * with the square of its distance from the centre. That is the whole trick -
 * the middle of the face barely moves while the edges scatter, so the portrait
 * blooms open and stays recognisable the whole way. Angle carries a little
 * jitter so it is a bloom and not a perfect starburst, and rotation and scale
 * both scale with distance so the outer tiles tumble and recede while the
 * inner ones stay flat and near.
 *
 * Deliberately 2D. `scale` reads as depth here just as well as a real `z`
 * would, and using it avoids putting a `perspective`/`preserve-3d` subtree
 * inside `.hero__portrait`'s radial mask - a masked element wrapping a 3D
 * scene is exactly the kind of compositing arrangement that bites.
 */
const CX = (COLS - 1) / 2
const CY = (ROWS - 1) / 2
const MAX_DIST = Math.hypot(CX, CY)

interface TileOffset {
  x: number
  y: number
  rotation: number
  scale: number
  opacity: number
}

const offsets: TileOffset[] = tiles.map((i) => {
  const col = i % COLS
  const row = Math.floor(i / COLS)
  const dx = col - CX
  const dy = row - CY
  /** 0 at the centre of the face, 1 at the corners. */
  const dist = Math.hypot(dx, dy) / MAX_DIST
  const angle = Math.atan2(dy, dx) + (Math.random() - 0.5) * 0.7
  const travel = 26 + dist * dist * 200

  return {
    x: Math.cos(angle) * travel,
    y: Math.sin(angle) * travel,
    rotation: (Math.random() - 0.5) * 80 * (0.3 + dist),
    scale: 1 - dist * 0.5 + (Math.random() - 0.5) * 0.12,
    opacity: Math.max(0, 0.92 - dist * 0.8),
  }
})

onMounted(() => {
  now.value = cebuTime(new Date())
  clockTimer = setInterval(() => (now.value = cebuTime(new Date())), 15_000)
})

onMounted(() => {
  const { $gsap, $ScrollTrigger } = useNuxtApp() as any
  if (!$gsap || !heroRef.value || !tilesRef.value) return

  const tileEls = tilesRef.value.querySelectorAll<HTMLElement>('.tile')

  /*
   * The portrait now rests *assembled*.
   *
   * It used to rest shattered and reassemble on hover, which meant the first
   * thing anyone saw on a page about a person was an unrecognisable scatter -
   * and on a phone, where there is no hover and nothing said the image could
   * be touched, that was the only thing they ever saw. Resting assembled puts
   * the face on screen for everyone and keeps the effect for the scroll.
   */
  /*
   * Rest scale is 1.02, not 1.
   *
   * The grid is 12 x 16 over a width set by `clamp()`, so a tile is almost
   * never a whole number of pixels. The CSS already bleeds each one by half a
   * pixel, but at the widths where the rounding lands badly a hairline of
   * background still shows through a row or a column - which never mattered
   * while the portrait rested shattered and matters now that it rests whole.
   * Two percent is under a pixel of growth on a 40px tile: invisible as
   * scaling, enough to close the seam.
   */
  $gsap.set(tileEls, { x: 0, y: 0, rotation: 0, scale: 1.02, opacity: 1 })

  /*
   * The entrance. On a first visit it waits for the greeting curtain to start
   * lifting (or for the visitor to skip it), so the letters rise into view as
   * the curtain clears rather than finishing unseen underneath it.
   */
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduced) {
    // Everything simply present: no rise, no fade, and no shatter below.
    nameRevealed.value = true
    return
  }

  const els = heroRef.value.querySelectorAll('[data-hero-reveal]')
  const chars = nameRef.value?.querySelectorAll('[data-char]') ?? []
  const wait = helloLiftIn()
  const entrance = $gsap
    .timeline({ paused: true, onComplete: () => (nameRevealed.value = true) })
    .from(chars, {
      yPercent: 115,
      rotate: 8,
      duration: 1.2,
      ease: 'expo.out',
      stagger: 0.045,
    })
    .from(els, { y: 40, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.08 }, 0.2)

  if (wait > 0) {
    const go = () => {
      window.removeEventListener(HELLO_SKIP_EVENT, go)
      startCall.kill()
      entrance.play()
    }
    const startCall = $gsap.delayedCall(wait + 0.05, go)
    window.addEventListener(HELLO_SKIP_EVENT, go)
  } else {
    entrance.delay(0.15).play()
  }

  /*
   * Coming apart is tied to scroll rather than to the pointer, so it happens
   * once, in view, for everybody - mouse, touch and keyboard alike.
   *
   * `prefers-reduced-motion` skips it outright: the portrait simply stays
   * whole, which is the better still image anyway.
   */
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  if (!$ScrollTrigger) return

  const timeline = $gsap.timeline({
    scrollTrigger: {
      trigger: heroRef.value,
      start: 'top top',
      /*
       * Fully apart about two-thirds of a screen down, not when the hero
       * finally leaves. Running the break over the hero's whole height would
       * spend most of the animation below the fold, where nobody is looking.
       */
      end: '+=70%',
      scrub: 0.8,
      invalidateOnRefresh: true,
    },
  })

  timeline.to(tileEls, {
    x: (i: number) => offsets[i].x,
    y: (i: number) => offsets[i].y,
    rotation: (i: number) => offsets[i].rotation,
    scale: (i: number) => offsets[i].scale,
    opacity: (i: number) => offsets[i].opacity,
    ease: 'power2.in',
    duration: 1,
    /*
     * Edges first, so the face is the last thing to go.
     *
     * `from: 'center'` does the opposite - it releases the middle first and
     * dissolves the features while the border is still intact, which looks
     * like the image failing rather than coming apart.
     *
     * `amount` rather than `each`: `each: 0.006` across 192 tiles spreads the
     * stagger over 1.15s against a 0.5s tween, so barely a dozen tiles are
     * ever in motion together and it reads as a wipe. Holding the whole
     * spread to roughly half the tween duration keeps most of the grid moving
     * at once, which is what makes it a bloom.
     */
    stagger: { amount: 0.55, from: 'edges', grid: [ROWS, COLS] },
  })

  shatterTrigger = timeline.scrollTrigger
})

onBeforeUnmount(() => {
  shatterTrigger?.kill()
  clearInterval(clockTimer)
})
</script>
<template>
  <section
    ref="heroRef"
    class="hero relative min-h-[100dvh] overflow-hidden"
  >
    <!-- Top-left: portfolio label -->
    <div class="hero__corner hero__corner--tl" data-hero-reveal>
      <p class="eyebrow">Portfolio · 2026</p>
      <p class="hero__now">
        <span class="hero__pulse" aria-hidden="true" />
        <template v-if="now">
          <span class="text-primary">
            {{ now.hour }}<span class="hero__colon" aria-hidden="true">:</span>{{ now.minute }} {{ now.meridiem }}
            in Cebu
          </span>
          <span class="hero__status">&middot; {{ now.status }}</span>
        </template>
        <span v-else class="text-primary">Cebu City, Philippines</span>
      </p>
    </div>

    <!-- Top-right: meta + Spotify -->
    <div class="hero__corner hero__corner--tr" data-hero-reveal>
      <p class="text-text-muted text-sm">Located in</p>
      <p class="text-lg">Cebu City, Philippines</p>

      <p class="text-text-muted text-sm mt-6">Currently</p>
      <p class="text-lg">
        Senior Software Engineer<br />
        <span class="text-text-muted">@ AXIALINK</span>
      </p>

      <!--
        Served from our own /api/now-playing rather than a third-party widget.
        The old one shared an OAuth token that kept getting revoked, and it
        signalled failure with 200 + text/html, so the browser painted a broken
        image here. This renders nothing when Spotify is unconfigured.
      -->
      <div class="mt-8 flex flex-col items-end text-right">
        <NowPlaying />
      </div>
    </div>

    <!-- Center stage: name on left, portrait centered -->
    <div class="hero__stage">
      <!--
        One span per letter, so each can rise out of its line on arrival and
        swell when the pointer comes near. The letters are hidden from screen
        readers and the name is given once, whole, beside them - otherwise it
        would be read out as eight separate characters.
      -->
      <h1
        ref="nameRef"
        class="hero__name"
        :class="{ 'is-revealed': nameRevealed }"
        data-cursor="invert"
      >
        <span class="sr-only">Jan Kevin</span>
        <span
          v-for="line in NAME_LINES"
          :key="line.text"
          class="hero__line"
          :class="{ 'hero__line--accent': line.accent }"
          aria-hidden="true"
        >
          <span v-for="(ch, i) in line.text" :key="i" class="hero__char" data-char>{{ ch }}</span>
        </span>
      </h1>

      <!--
        Tile-grid portrait. The hidden <img class="sizer"> gives the box its
        natural aspect ratio so the photo never stretches.

        `role="img"` with a name, because the picture is built out of 192
        empty divs painting slices of a background image - there is nothing
        here a screen reader could otherwise announce, on the one page where
        the portrait is the subject. It carries no handlers: scroll drives the
        effect now, so this is a picture rather than a control, and it should
        not advertise itself as something to click.
      -->
      <div
        ref="portraitRef"
        class="hero__portrait"
        role="img"
        aria-label="Jan Kevin"
        data-hero-reveal
        data-cursor-label="Poke"
      >
        <img src="/images/main.webp" alt="" class="sizer" aria-hidden="true" />
        <div ref="tilesRef" class="tile-grid">
          <div
            v-for="i in tiles"
            :key="i"
            class="tile"
            :style="{
              '--col': i % COLS,
              '--row': Math.floor(i / COLS),
            } as any"
          ></div>
        </div>
      </div>
    </div>

    <!-- Bottom-left: rotating titles -->
    <div class="hero__corner hero__corner--bl" data-hero-reveal>
      <div class="flex flex-wrap items-baseline gap-x-3 text-lg md:text-xl">
        <span class="text-text-muted">I am a</span>
        <span class="rotator font-display italic text-accent">
          <span class="rotator__track">
            <span>.NET Developer.</span>
            <span>Angular Engineer.</span>
            <span>Full-Stack Builder.</span>
            <span>.NET Developer.</span>
          </span>
        </span>
      </div>
    </div>

    <!-- Bottom marquee -->
    <div class="hero__marquee" data-hero-reveal>
      <MarqueeRow text="Building enterprise systems and digital products" />
    </div>
  </section>
</template>

<style scoped>
.hero {
  padding-top: 6rem;
  padding-bottom: 2rem;
}

.hero__corner {
  position: absolute;
  z-index: 5;
  padding: 1.5rem;
}
.hero__corner--tl { top: 5rem; left: 0; }
.hero__corner--tr { top: 5rem; right: 0; text-align: right; }
/*
 * Sits on top of the marquee rather than behind it: the marquee's line is
 * `clamp(48px, 9vw, 140px)` tall (MarqueeRow.vue) and starts 1rem up from
 * the bottom, so this clears it by that plus a gap.
 */
.hero__corner--bl { bottom: calc(clamp(48px, 9vw, 140px) + 1.5rem); left: 0; }

@media (min-width: 1024px) {
  .hero__corner { padding: 3rem; }
}

/*
 * The stage is the viewport minus the section's own padding, so the whole
 * hero - name, face, titles and marquee - is exactly one screen. At a full
 * 100dvh the section ran 8rem past the fold and the first view cut the
 * marquee and the rotating titles in half, on top of each other.
 */
.hero__stage {
  position: relative;
  width: 100%;
  height: calc(100dvh - 8rem);
  display: flex;
  align-items: center;
  justify-content: center;
}

.hero__name {
  position: absolute;
  left: 1.5rem;
  top: 50%;
  transform: translateY(-50%);
  z-index: 3;
  font-family: 'Melodrama', 'General Sans', serif;
  font-weight: 500;
  /*
   * Bounded by height as well as width: on a short laptop screen (1366x768)
   * a width-only size pressed the rotating titles up against "Kevin".
   */
  font-size: clamp(56px, min(9vw, 14vh), 132px);
  line-height: 0.92;
  letter-spacing: -0.03em;
  color: #fafafa;
  max-width: 50vw;
}
@media (min-width: 1024px) {
  .hero__name { left: 3rem; }
}

/*
 * Each line is a mask the letters rise out of. The padding gives the italic
 * overhang and the descenders room inside the clip; the negative margin takes
 * that room back out of the layout. Once the letters are up the mask comes
 * off, so a letter lifted by the pointer is never cut off at the top.
 */
.hero__line {
  display: block;
  overflow: clip;
  padding: 0 0.14em 0.1em 0;
  margin: 0 -0.14em -0.1em 0;
}

.hero__name.is-revealed .hero__line {
  overflow: visible;
}

.hero__line--accent {
  font-style: italic;
}

/* `--heat` (0-1) is set by useLetterSwell as the pointer comes near. */
.hero__char {
  display: inline-block;
  transform-origin: 50% 100%;
  color: #fafafa;
  color: color-mix(in srgb, var(--color-accent) calc(var(--heat, 0) * 100%), #fafafa);
}

.hero__line--accent .hero__char {
  color: var(--color-accent);
  color: color-mix(in srgb, #fafafa calc(var(--heat, 0) * 100%), var(--color-accent));
}

/* The live "9:14 PM in Cebu" line. */
.hero__now {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.25rem 0.5rem;
  margin-top: 0.875rem;
  font-size: 13px;
  line-height: 1.4;
  color: var(--color-muted);
  font-variant-numeric: tabular-nums;
}

.hero__pulse {
  position: relative;
  width: 7px;
  height: 7px;
  flex: none;
  border-radius: 50%;
  background: var(--color-accent);
}

.hero__pulse::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: inherit;
  animation: hero-pulse 2.4s cubic-bezier(0.19, 1, 0.22, 1) infinite;
}

.hero__colon {
  animation: hero-blink 2s steps(1, end) infinite;
}

@keyframes hero-pulse {
  from { transform: scale(1); opacity: 0.7; }
  70%, to { transform: scale(3.2); opacity: 0; }
}

@keyframes hero-blink {
  50% { opacity: 0.25; }
}

@media (prefers-reduced-motion: reduce) {
  .hero__pulse::after,
  .hero__colon {
    animation: none;
  }
}

/* ===== Portrait as a tile grid =====
   The .sizer img (visibility:hidden but still laid out) gives the container
   its natural aspect ratio. The .tile-grid overlays absolutely on top. */
.hero__portrait {
  position: relative;
  z-index: 2;
  width: clamp(280px, 32vw, 480px);
  /* No `cursor: pointer` - scroll drives the effect, so this is not a control. */
  -webkit-mask-image: radial-gradient(
    ellipse 78% 82% at 50% 45%,
    black 58%,
    transparent 94%
  );
  mask-image: radial-gradient(
    ellipse 78% 82% at 50% 45%,
    black 58%,
    transparent 94%
  );
}

.hero__portrait img.sizer {
  display: block;
  width: 100%;
  height: auto;
  visibility: hidden;
  pointer-events: none;
}

.tile-grid {
  position: absolute;
  inset: 0;
  display: grid;
  grid-template-columns: repeat(12, 1fr);
  grid-template-rows: repeat(16, 1fr);
}

.tile {
  position: relative;
  background-image: url('/images/main.webp');
  background-size: 1200% 1600%;
  background-position:
    calc(var(--col) * 100% / 11)
    calc(var(--row) * 100% / 15);
  background-repeat: no-repeat;
  will-change: transform, opacity;
  transform-origin: center;
  /* Bleed 0.5px on each side so neighboring tiles overlap and seams vanish */
  margin: -0.5px;
}

.hero__marquee {
  position: absolute;
  bottom: 1rem;
  left: 0;
  right: 0;
  z-index: 4;
}

/* --- Mobile --- */
/*
 * Switch to a clean vertical stack below the desktop breakpoint.
 *
 * This must stop exactly where the desktop refinements start (min-width:
 * 1024px). It previously ended at 767px, which left 768-1023px running the
 * absolutely-positioned desktop composition without its desktop sizing: the
 * name kept `max-width: 50vw`, so the surname line overflowed its box and printed
 * straight over the meta column.
 */
@media (max-width: 1023px) {
  /*
   * Name first, details after.
   *
   * The desktop layout puts the meta block in the top-right corner, where it
   * sits *beside* the name. Stacked for a phone in source order it landed
   * *above* it, so the first screen of a page about a person was "Located in
   * / Cebu City / Currently / Software Engineer" at full size, and the name
   * itself did not appear until you scrolled. Measured: the first project was
   * 2.7 screens down.
   *
   * Ordering the flex children fixes it without touching the markup or the
   * desktop layout: you get the name and face, then what he is, then the
   * where and the what-he-is-listening-to.
   */
  .hero {
    display: flex;
    flex-direction: column;
    padding-top: 5rem;
    padding-bottom: 2rem;
    min-height: auto;
  }

  .hero__corner--tl { order: 1; }
  .hero__stage { order: 2; }
  .hero__corner--bl { order: 3; }
  .hero__corner--tr { order: 4; }
  .hero__marquee { order: 5; }

  /* All corners become normal-flow blocks, stacked top to bottom */
  .hero__corner {
    position: static;
    padding: 0 1.5rem;
    margin-bottom: 1.5rem;
    text-align: left;
  }
  .hero__corner--tr {
    text-align: left;
  }

  /*
   * Demoted to supporting text. At `text-lg` this block competed with the
   * name for the eye on a 375px screen, which is the wrong way round.
   */
  .hero__corner--tr p {
    font-size: 0.9375rem;
    line-height: 1.45;
  }
  .hero__corner--tr .mt-6 {
    margin-top: 1rem;
  }

  /* Shrink the Spotify card so it doesn't dominate the screen */
  .hero__corner--tr .mt-8 {
    max-width: 220px;
    margin-top: 1.25rem;
    align-items: flex-start;
    text-align: left;
  }

  /* Stage becomes vertical, no fixed viewport height */
  .hero__stage {
    flex-direction: column;
    height: auto;
    min-height: auto;
    gap: 2rem;
    padding: 0 1.5rem;
    margin-bottom: 3rem;
  }

  /* Name back to normal flow, full width above portrait */
  /*
   * Relative rather than static: useLetterSwell measures each letter from
   * its offsetParent, which has to be the name itself.
   */
  .hero__name {
    position: relative;
    left: auto;
    top: auto;
    transform: none;
    max-width: 100%;
    font-size: clamp(48px, 12vw, 84px);
  }

  /* Portrait centered below name */
  .hero__portrait {
    width: 70vw;
    max-width: 320px;
    margin: 0 auto;
    opacity: 1;
  }

  /* Marquee stays at the bottom but in flow, not absolute */
  .hero__marquee {
    position: static;
    margin-top: 2rem;
  }
}
</style>