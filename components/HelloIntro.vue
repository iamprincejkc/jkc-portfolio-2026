<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { HELLO_SEEN_KEY, HELLO_SKIP_EVENT, isHelloLift } from '~/utils/hello'

/**
 * The first second and a half of /me: a cream curtain that says hello in the
 * languages of the places I have built software for - English, Tagalog,
 * Japanese, Maori - and lands on Cebuano, the language of home, before it
 * lifts off the hero.
 *
 * Built so it can never get in the way:
 * - it is CSS animation, rendered into the prerendered HTML, so it starts on
 *   the first paint and finishes by itself with or without JavaScript;
 * - it plays once per visit (an inline <head> script hides it before paint
 *   on a reload; see utils/hello.ts);
 * - a scroll, a key or a click skips it at once;
 * - `prefers-reduced-motion` never sees it at all.
 */

const words = [
  { text: 'Hello', lang: 'en' },
  { text: 'Kumusta', lang: 'tl' },
  { text: 'こんにちは', lang: 'ja' },
  { text: 'Kia ora', lang: 'mi' },
  { text: 'Maayong adlaw', lang: 'ceb' },
]

const root = ref<HTMLElement | null>(null)

function markSeen() {
  try {
    sessionStorage.setItem(HELLO_SEEN_KEY, '1')
  } catch {
    /* Private mode or blocked storage: it simply plays again next time. */
  }
}

function finish() {
  detach()
  // So a client-side return to /me in this visit does not replay it.
  document.documentElement.classList.add('hello-seen')
}

function skip() {
  const el = root.value
  if (!el || el.classList.contains('hello--skip')) return
  el.classList.add('hello--skip')
  window.dispatchEvent(new Event(HELLO_SKIP_EVENT))
  window.setTimeout(finish, 450)
}

function onAnimationEnd(e: AnimationEvent) {
  if (e.target === root.value && isHelloLift(e.animationName)) finish()
}

const SKIP_EVENTS = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const

function detach() {
  for (const type of SKIP_EVENTS) window.removeEventListener(type, skip)
  root.value?.removeEventListener('animationend', onAnimationEnd)
}

onMounted(() => {
  const el = root.value
  if (!el || getComputedStyle(el).display === 'none') return
  markSeen()
  for (const type of SKIP_EVENTS) window.addEventListener(type, skip, { passive: true })
  el.addEventListener('animationend', onAnimationEnd)
})

onBeforeUnmount(detach)
</script>

<template>
  <div ref="root" class="hello" data-hello aria-hidden="true">
    <div class="hello__stage">
      <p
        v-for="(w, i) in words"
        :key="w.lang"
        class="hello__word"
        :class="{ 'hello__word--jp': w.lang === 'ja' }"
        :style="{ '--i': i }"
        :lang="w.lang"
      >
        <span class="hello__dot" />{{ w.text }}
      </p>
      <p class="hello__caption">Cebuano for &ldquo;good day&rdquo;</p>
    </div>

    <p class="hello__meta hello__meta--left">10.3157&deg; N, 123.8854&deg; E</p>
    <p class="hello__meta hello__meta--right">Cebu City &middot; Jan Kevin</p>
  </div>
</template>

<style>
/*
 * Unscoped, and keyed on the data attribute, on purpose. Written scoped as
 * `:global(html.hello-seen) .hello`, Vue compiles it to `html.hello-seen`
 * alone and hides the whole page.
 */
html.hello-seen [data-hello] {
  display: none;
}
</style>

<style scoped>
/*
 * The schedule, in one place. Each word is on screen for one slot; the first
 * holds a little longer so the eye has landed before the flicker starts, and
 * the last holds until the curtain lifts.
 */
.hello {
  --first: 0.45s;
  --slot: 0.15s;
  --last-at: calc(0.1s + var(--first) + var(--slot) * 3);
  --lift-at: calc(var(--last-at) + 0.6s);
  --lift-for: 0.9s;

  position: fixed;
  inset: 0;
  z-index: 9000;
  display: grid;
  place-items: center;
  background: var(--color-accent);
  color: #0a0a0a;
  animation: hello-lift var(--lift-for) cubic-bezier(0.76, 0, 0.24, 1) var(--lift-at) forwards;
}

/* The curved trailing edge, so the lift reads as a sheet being pulled up. */
.hello::after {
  content: '';
  position: absolute;
  top: 100%;
  left: -10%;
  width: 120%;
  height: 16vh;
  background: inherit;
  border-radius: 0 0 50% 50%;
  transform-origin: top;
  transform: scaleY(0);
  animation: hello-curve var(--lift-for) cubic-bezier(0.76, 0, 0.24, 1) var(--lift-at) forwards;
}

@keyframes hello-lift {
  to {
    transform: translateY(calc(-100% - 16vh));
    visibility: hidden;
  }
}

@keyframes hello-curve {
  50% { transform: scaleY(1); }
  to { transform: scaleY(0.6); }
}

.hello__stage {
  position: relative;
  display: grid;
  place-items: center;
}

.hello__word {
  grid-area: 1 / 1;
  display: flex;
  align-items: center;
  gap: 0.35em;
  margin: 0;
  font-family: 'Melodrama', 'General Sans', serif;
  font-size: clamp(44px, 9vw, 120px);
  font-weight: 500;
  line-height: 1;
  letter-spacing: -0.03em;
  white-space: nowrap;
  opacity: 0;
  /* Visible only while its own animation is running. */
  animation: hello-flash var(--slot) steps(1, end) calc(0.1s + var(--first) + var(--slot) * (var(--i) - 1));
}

.hello__word--jp {
  font-family: 'Hiragino Mincho ProN', 'Yu Mincho', 'Noto Serif JP', serif;
  font-size: clamp(36px, 7vw, 96px);
  letter-spacing: 0;
}

.hello__word:first-child {
  animation: hello-first var(--first) cubic-bezier(0.19, 1, 0.22, 1) 0.1s;
}

.hello__word:nth-child(5) {
  animation: hello-flash 1s steps(1, end) var(--last-at) forwards;
}

@keyframes hello-flash {
  from, to { opacity: 1; }
}

@keyframes hello-first {
  from { opacity: 0; transform: translateY(0.25em); }
  30%, to { opacity: 1; transform: none; }
}

.hello__dot {
  width: 0.14em;
  height: 0.14em;
  border-radius: 50%;
  background: currentColor;
  flex: none;
  translate: 0 0.06em;
}

.hello__caption {
  position: absolute;
  top: 100%;
  margin: 1.25rem 0 0;
  font-size: 12px;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  white-space: nowrap;
  opacity: 0;
  animation: hello-caption 0.5s ease calc(var(--last-at) + 0.12s) forwards;
}

@keyframes hello-caption {
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 0.6; transform: none; }
}

.hello__meta {
  position: absolute;
  bottom: 1.5rem;
  margin: 0;
  font-size: 12px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  opacity: 0.55;
}

.hello__meta--left { left: 1.5rem; }
.hello__meta--right { right: 1.5rem; }

@media (min-width: 1024px) {
  .hello__meta { bottom: 2.5rem; }
  .hello__meta--left { left: 3rem; }
  .hello__meta--right { right: 3rem; }
}

@media (max-width: 480px) {
  .hello__meta--right { display: none; }
}

/* Skipped: fade out from wherever it is. */
.hello.hello--skip {
  animation: none;
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition:
    opacity 0.4s ease,
    visibility 0s linear 0.4s;
}

@media (prefers-reduced-motion: reduce) {
  .hello {
    display: none;
  }
}
</style>
