<script setup lang="ts">
import { HELLO_HEAD_SCRIPT } from '~/utils/hello'

/*
 * The personal portfolio. It was the home page until 2026-11; `/` is now the
 * page for business clients, and links here as "About me". The description,
 * Person schema and social cards still come from app.vue.
 */
const TITLE = 'Jan Kevin - Senior Software Engineer'
const DESCRIPTION =
  'Jan Kevin, Senior Software Engineer at AXIALINK in Cebu City. Five years of .NET and Angular: web platforms for companies in Japan and New Zealand.'

const { siteUrl } = useRuntimeConfig().public
const base = String(siteUrl).replace(/\/$/, '')

useSeoMeta({ description: DESCRIPTION, ogDescription: DESCRIPTION, twitterDescription: DESCRIPTION })

useHead({
  title: TITLE,
  link: [
    /*
     * The hero mosaic is this page's LCP element and is painted from a CSS
     * background-image, which the preload scanner cannot discover.
     *
     * The hint lives here rather than in nuxt.config: from the config it fires
     * on every route, and a high-priority fetch for an image the page never
     * paints - /qr-generator, /gallery - competes with the assets those pages
     * actually need.
     */
    { rel: 'preload', as: 'image', href: '/images/main.webp', fetchpriority: 'high' },
  ],
  script: [
    /*
     * This page is about one person, so it says so: a ProfilePage whose main
     * entity is the Person app.vue already describes, by the same @id.
     */
    {
      type: 'application/ld+json',
      key: 'ld-profile',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'ProfilePage',
        '@id': `${base}/me/#webpage`,
        url: `${base}/me/`,
        name: TITLE,
        description: DESCRIPTION,
        inLanguage: 'en',
        dateModified: '2026-12-10',
        mainEntity: { '@id': `${base}/#person` },
      }),
    },
    /*
     * Before the body paints: hide the greeting for anyone who has already
     * seen it this visit, so a reload goes straight to the page. See
     * utils/hello.ts and components/HelloIntro.vue.
     */
    { key: 'hello-seen', innerHTML: HELLO_HEAD_SCRIPT, tagPosition: 'head' },
  ],
})

/*
 * A small wave from the tab bar. When the visitor switches away, the tab
 * title says so in Cebuano; it goes back the moment they return.
 */
function onVisibility() {
  document.title = document.hidden ? 'Hoy, balik diri! - Jan Kevin' : TITLE
}

onMounted(() => document.addEventListener('visibilitychange', onVisibility))
onBeforeUnmount(() => document.removeEventListener('visibilitychange', onVisibility))
</script>

<template>
  <main>
    <HelloIntro />

    <HeroSection />

    <!--
      The short version. The long one - how I got here, and the people it is
      for - lives on /about, which this links out to rather than inlining.
      The home page is the summary; it should not also be the biography.
    -->
    <PinnedHeadline
      eyebrow="About"
      text="I design and build full-stack web applications — focused on enterprise systems, clean APIs, and interfaces that get out of the way. Five years in, still chasing the craft."
      to="/about/"
      cta="More about me"
    />

    <SelectedWork />

    <ExperienceSection />

    <SkillsSection />

    <CraftRevealSection />

    <ContactSection />
  </main>
</template>
