<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { trackLanding } from '~/composables/useLandingAnalytics'

/**
 * "Ask for a quote", floating at the bottom centre of the screen on every
 * scroll position, so the one action the page exists for is always a tap away.
 *
 * It steps aside only while the contact form or the footer is on screen: the
 * form is where it leads (the button would sit on top of the fields it points
 * at), and the footer's links would otherwise be covered.
 *
 * Rendered on the server, so it is there before any script runs; without
 * IntersectionObserver it simply never hides.
 */
const hidden = ref(false)
let observer: IntersectionObserver | undefined
const onScreen = new Set<Element>()

onMounted(() => {
  if (!('IntersectionObserver' in window)) return
  observer = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) onScreen.add(e.target)
      else onScreen.delete(e.target)
    }
    hidden.value = onScreen.size > 0
  })
  for (const el of document.querySelectorAll('#contact, .lp-footer')) observer.observe(el)
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <a
    href="#contact"
    class="lp-quote"
    :class="{ 'is-hidden': hidden }"
    :tabindex="hidden ? -1 : undefined"
    :aria-hidden="hidden ? 'true' : undefined"
    @click="trackLanding({ event: 'cta_click', cta: 'floating_quote' })"
  >
    Ask for a quote
    <LandingIcon name="arrow-right" :size="18" />
  </a>
</template>

<style scoped>
.lp-quote {
  position: fixed;
  left: 50%;
  bottom: max(16px, env(safe-area-inset-bottom));
  z-index: 45;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 52px;
  padding: 0 22px 0 26px;
  border-radius: 999px;
  background: var(--lp-btn-bg);
  color: var(--lp-btn-fg);
  font-size: 16px;
  font-weight: 600;
  letter-spacing: -0.01em;
  white-space: nowrap;
  box-shadow:
    0 0 0 1px color-mix(in srgb, var(--lp-btn-fg) 10%, transparent) inset,
    0 12px 32px -10px rgba(23, 21, 15, 0.45),
    0 2px 6px rgba(23, 21, 15, 0.12);
  transform: translateX(-50%);
  transition:
    opacity 0.25s ease,
    transform 0.25s ease,
    visibility 0s,
    background-color 0.2s ease;
}
.lp-quote:hover {
  background: var(--lp-btn-hover);
}
.lp-quote:hover :deep(svg) {
  transform: translateX(2px);
}
.lp-quote :deep(svg) {
  transition: transform 0.2s ease;
}
.lp-quote:focus-visible {
  outline: 2px solid var(--lp-accent);
  outline-offset: 3px;
}
.lp-quote.is-hidden {
  opacity: 0;
  visibility: hidden;
  transform: translate(-50%, 16px);
  transition:
    opacity 0.25s ease,
    transform 0.25s ease,
    visibility 0s linear 0.25s,
    background-color 0.2s ease;
}
@media (min-width: 768px) {
  .lp-quote {
    bottom: 28px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .lp-quote,
  .lp-quote.is-hidden {
    transition: none;
  }
}
</style>

<!-- Unscoped: keys off a class on <html> that components/landing/Header.vue sets while its menu is open. -->
<style>
html.lp-menu-open .lp-quote {
  opacity: 0;
  visibility: hidden;
}
</style>
