<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { trackLanding } from '~/composables/useLandingAnalytics'

/** A hairline and a little more opacity once the page has moved. */
const scrolled = ref(false)
const onScroll = () => {
  scrolled.value = window.scrollY > 8
}

/** The menu under 900px, where the inline links do not fit. */
const open = ref(false)
const close = () => (open.value = false)
const onKey = (e: KeyboardEvent) => {
  if (e.key === 'Escape' && open.value) {
    close()
    document.querySelector<HTMLElement>('.lp-header__menu-btn')?.focus()
  }
}
const onResize = () => {
  if (window.innerWidth >= 900) close()
}
watch(open, (v) => document.documentElement.classList.toggle('lp-menu-open', v))

onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('keydown', onKey)
  window.addEventListener('resize', onResize, { passive: true })
})
onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('keydown', onKey)
  window.removeEventListener('resize', onResize)
  document.documentElement.classList.remove('lp-menu-open')
})

/*
 * "Home" is a real link to "/", not "#top": it is the crawlable home link in
 * the site's main navigation, and on this page it simply reloads the top.
 * "About me" is the portfolio at /me/, a page of its own.
 */
const links = [
  { href: '/', label: 'Home' },
  { href: '#services', label: 'Services' },
  { href: '#work', label: 'Work' },
  { href: '#how', label: 'How it works' },
  { href: '#faq', label: 'FAQ' },
  { href: '/me/', label: 'About me' },
]
</script>

<template>
  <header class="lp-header" :class="{ 'is-scrolled': scrolled }">
    <div class="lp-wrap lp-header__row">
      <a href="/" class="lp-brand" aria-label="Jan Kevin, home">
        <!-- The "J." favicon mark, drawn from the same geometry as public/icon.svg. -->
        <svg class="lp-brand__mark" viewBox="0 0 76 76" width="36" height="36" aria-hidden="true">
          <rect width="76" height="76" rx="12" fill="#333" />
          <path fill="#fff" d="M34 19h9v33a4 4 0 0 1-4 4H13a4 4 0 0 1-4-4V38h9v11h16Z" />
          <rect x="57" y="45" width="11" height="11" fill="#fff" />
        </svg>
        <span class="lp-brand__name">Jan Kevin</span>
      </a>

      <nav class="lp-header__nav" aria-label="Main">
        <a v-for="l in links" :key="l.href" :href="l.href" :aria-current="l.href === '/' ? 'page' : undefined">{{ l.label }}</a>
      </nav>

      <div class="lp-header__actions">
        <LandingThemeToggle />
        <a href="#contact" class="lp-btn lp-btn--primary lp-btn--sm lp-header__cta" @click="trackLanding({ event: 'cta_click', cta: 'header_get_in_touch' })">
          Get in touch
        </a>
        <button
          type="button"
          class="lp-header__menu-btn"
          :aria-expanded="open"
          aria-controls="lp-menu"
          :aria-label="open ? 'Close menu' : 'Open menu'"
          @click="open = !open"
        >
          <LandingIcon :name="open ? 'close' : 'menu'" :size="22" />
        </button>
      </div>
    </div>

    <nav id="lp-menu" class="lp-menu" :class="{ 'is-open': open }" aria-label="Main" :inert="!open || undefined">
      <div class="lp-wrap lp-menu__list">
        <a v-for="l in links" :key="l.href" :href="l.href" @click="close">
          {{ l.label }}
          <LandingIcon name="arrow-right" :size="18" />
        </a>
      </div>
    </nav>
  </header>
</template>

<style scoped>
.lp-header {
  position: sticky;
  top: 0;
  z-index: 40;
  height: var(--lp-header-h);
  background: color-mix(in srgb, var(--lp-bg) 82%, transparent);
  -webkit-backdrop-filter: saturate(1.4) blur(14px);
  backdrop-filter: saturate(1.4) blur(14px);
  border-bottom: 1px solid transparent;
  transition:
    border-color 0.25s ease,
    background-color 0.25s ease;
}
.lp-header.is-scrolled {
  border-bottom-color: var(--lp-line);
  background: color-mix(in srgb, var(--lp-bg) 92%, transparent);
}

.lp-header__row {
  height: 100%;
  display: flex;
  align-items: center;
  gap: 24px;
}

.lp-brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  min-height: 44px;
  margin-right: auto;
  font-weight: 600;
  font-size: 15px;
  letter-spacing: -0.01em;
  white-space: nowrap;
}
.lp-brand__mark {
  flex: none;
  display: block;
}

.lp-header__actions {
  display: flex;
  align-items: center;
  gap: 6px;
}
/* On a phone the floating "Ask for a quote" (QuoteButton.vue) is the call to action; the header keeps the menu. */
@media (max-width: 479px) {
  .lp-header__cta {
    display: none;
  }
}

/* Too narrow for the name next to the switch and the button: keep it for
   screen readers, which use it as the link's name. */
@media (max-width: 339px) {
  .lp-brand__name {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
}

.lp-header__nav {
  display: none;
  align-items: center;
  gap: 28px;
  font-size: 15px;
  font-weight: 500;
  color: var(--lp-muted);
}
.lp-header__nav a {
  transition: color 0.2s ease;
}
.lp-header__nav a:hover {
  color: var(--lp-ink);
}
@media (min-width: 900px) {
  .lp-header__nav {
    display: flex;
  }
}

.lp-header__menu-btn {
  display: inline-grid;
  place-items: center;
  width: 44px;
  height: 44px;
  margin-right: -6px;
  border-radius: 12px;
  color: var(--lp-ink);
  transition: background-color 0.2s ease;
}
.lp-header__menu-btn:hover {
  background: var(--lp-surface-2);
}
@media (min-width: 900px) {
  .lp-header__menu-btn,
  .lp-menu {
    display: none;
  }
}

/* The menu drops down from under the header and covers the page below it. */
.lp-menu {
  position: absolute;
  inset: var(--lp-header-h) 0 auto 0;
  height: calc(100dvh - var(--lp-header-h));
  overflow-y: auto;
  background: var(--lp-bg);
  border-top: 1px solid var(--lp-line);
  opacity: 0;
  visibility: hidden;
  transform: translateY(-8px);
  transition:
    opacity 0.2s ease,
    transform 0.2s ease,
    visibility 0s linear 0.2s;
}
.lp-menu.is-open {
  opacity: 1;
  visibility: visible;
  transform: none;
  transition:
    opacity 0.2s ease,
    transform 0.2s ease,
    visibility 0s;
}
.lp-menu__list {
  display: flex;
  flex-direction: column;
  padding-block: 12px 32px;
}
.lp-menu__list a {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 60px;
  border-bottom: 1px solid var(--lp-line);
  font-size: 22px;
  font-weight: 600;
  letter-spacing: -0.02em;
}
.lp-menu__list a :deep(svg) {
  color: var(--lp-faint);
}
@media (prefers-reduced-motion: reduce) {
  .lp-menu,
  .lp-menu.is-open {
    transition: none;
  }
}
</style>

<!--
  Unscoped on purpose: it keys off an attribute of <html>. In a scoped block
  Vue compiles `:global(html...) .lp-brand__mark` to the bare `html...`
  selector and would outline the whole page instead of the logo.
-->
<style>
/* The open menu covers the page; the page under it must not scroll. */
html.lp-root.lp-menu-open {
  overflow: hidden;
}

/* On a dark page the #333 tile needs a hairline to hold its edge. */
html.lp-root[data-theme='dark'] .lp-brand__mark {
  outline: 1px solid var(--lp-line-strong);
  outline-offset: -1px;
  border-radius: 6px;
}
@media (prefers-color-scheme: dark) {
  html.lp-root:not([data-theme='light']) .lp-brand__mark {
    outline: 1px solid var(--lp-line-strong);
    outline-offset: -1px;
    border-radius: 6px;
  }
}
</style>
