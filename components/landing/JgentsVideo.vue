<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { JGENTS_VIDEO } from '~/utils/landing/content'
import { trackLanding } from '~/composables/useLandingAnalytics'

/**
 * JGENTS at work: a 16-second loop of the real app, recorded from its demo
 * mode (simulated agents and projects, so no real session is ever on screen).
 * How it was made is in JGENTS_VIDEO's comment in utils/landing/content.ts.
 *
 * Built to cost nothing until it is wanted:
 *  - `preload="none"` and no `src` in the HTML: the poster (one small WebP) is
 *    all the page loads. The sources get their `src` the first time the video
 *    comes near the screen, and it plays only while it is on screen.
 *  - A 768px encode for phones, the 1280px one for everything else.
 *  - Muted, inline, looping, so browsers allow it to autoplay.
 *  - Reduced motion: it never starts on its own; the play button still works.
 *  - The play/pause button is there for everyone, because moving content that
 *    runs longer than five seconds needs a way to stop it (WCAG 2.2.2).
 */
const video = ref<HTMLVideoElement | null>(null)
const playing = ref(false)
let loaded = false
let userPaused = false
let observer: IntersectionObserver | undefined

function load() {
  const v = video.value
  if (!v || loaded) return
  loaded = true
  for (const s of v.querySelectorAll('source')) s.src = s.dataset.src ?? ''
  v.load()
}

function play() {
  load()
  video.value?.play().catch(() => {})
}

function toggle() {
  if (playing.value) {
    userPaused = true
    video.value?.pause()
  } else {
    userPaused = false
    play()
    trackLanding({ event: 'cta_click', cta: 'jgents_video_play' })
  }
}

onMounted(() => {
  const v = video.value
  if (!v) return
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!('IntersectionObserver' in window)) {
    if (!reduced) play()
    return
  }
  observer = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting) {
        if (!reduced && !userPaused) play()
      } else if (!v.paused) {
        v.pause()
      }
    },
    { rootMargin: '200px 0px', threshold: 0.25 },
  )
  observer.observe(v)
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <section id="jgents" class="lp-section jg" aria-labelledby="jgents-title">
    <div class="lp-wrap">
      <div class="jg__head">
        <div>
          <p class="lp-eyebrow">See one working</p>
          <h2 id="jgents-title" class="lp-h2">JGENTS: every AI agent on my computer, at work in one <span class="lp-serif">office.</span></h2>
        </div>
        <p class="lp-lead jg__lead">
          I built JGENTS to see my AI coding agents work. Each one is a character at a desk: you can see what it is doing,
          what it is waiting for, and when it needs me. It is open source, and it runs on my own PC every day.
        </p>
      </div>

      <figure class="jg__frame">
        <div class="jg__bar" aria-hidden="true">
          <span class="jg__dots"><i /><i /><i /></span>
          <span class="jg__url">JGENTS · live office</span>
        </div>
        <div class="jg__screen">
          <video
            ref="video"
            muted
            loop
            playsinline
            preload="none"
            disablepictureinpicture
            disableremoteplayback
            :poster="JGENTS_VIDEO.poster"
            :width="JGENTS_VIDEO.width"
            :height="JGENTS_VIDEO.height"
            :aria-label="JGENTS_VIDEO.description"
            @play="playing = true"
            @pause="playing = false"
          >
            <source :data-src="JGENTS_VIDEO.mobile" media="(max-width: 767px)" type="video/mp4" />
            <source :data-src="JGENTS_VIDEO.src" type="video/mp4" />
          </video>
          <button
            type="button"
            class="jg__play"
            :class="{ 'is-playing': playing }"
            :aria-label="playing ? 'Pause the JGENTS video' : 'Play the JGENTS video'"
            @click="toggle"
          >
            <svg v-if="!playing" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor" /></svg>
            <svg v-else viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor" /></svg>
          </button>
        </div>
        <figcaption class="jg__caption">
          <span>Recorded in JGENTS's demo mode: the agents and projects are simulated.</span>
          <a :href="JGENTS_VIDEO.repo" target="_blank" rel="noopener noreferrer" @click="trackLanding({ event: 'cta_click', cta: 'jgents_github' })">
            JGENTS on GitHub
            <LandingIcon name="arrow-up-right" :size="16" />
          </a>
        </figcaption>
      </figure>
    </div>
  </section>
</template>

<style scoped>
/* A band, like Work: the sections around it (the app wall, How it works) are plain. */
.jg {
  background: var(--lp-band);
}
.jg__head {
  display: grid;
  gap: 20px;
}
@media (min-width: 960px) {
  .jg__head {
    grid-template-columns: 1.1fr 1fr;
    gap: 56px;
    align-items: end;
  }
  .jg__lead {
    margin-top: 0;
  }
}

.jg__frame {
  margin: 48px 0 0;
}
.jg__bar {
  display: flex;
  align-items: center;
  gap: 14px;
  height: 40px;
  padding: 0 16px;
  border: 1px solid var(--lp-line);
  border-bottom: 0;
  border-radius: var(--lp-radius) var(--lp-radius) 0 0;
  background: var(--lp-surface-2);
}
.jg__dots {
  display: flex;
  gap: 7px;
}
.jg__dots i {
  width: 11px;
  height: 11px;
  border-radius: 50%;
  background: var(--lp-line-strong);
}
.jg__url {
  margin-inline: auto;
  padding: 4px 14px;
  border-radius: 999px;
  background: var(--lp-bg);
  color: var(--lp-muted);
  font-size: 13px;
  font-weight: 500;
}
/* As wide as the dots, so the address sits in the true centre. */
.jg__bar::after {
  content: '';
  width: 47px;
}

.jg__screen {
  position: relative;
  overflow: hidden;
  border: 1px solid var(--lp-line);
  border-radius: 0 0 var(--lp-radius) var(--lp-radius);
  background: #1b2a1e;
  box-shadow: var(--lp-shadow);
  aspect-ratio: 16 / 9;
}
.jg__screen video {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.jg__play {
  position: absolute;
  right: 16px;
  bottom: 16px;
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: rgba(14, 13, 10, 0.72);
  color: #fff;
  -webkit-backdrop-filter: blur(8px);
  backdrop-filter: blur(8px);
  box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.14) inset;
  transition: background-color 0.2s ease;
}
.jg__play:hover {
  background: rgba(14, 13, 10, 0.88);
}
.jg__play:focus-visible {
  outline: 2px solid #fff;
  outline-offset: 3px;
}
.jg__play svg {
  width: 22px;
  height: 22px;
}

.jg__caption {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 24px;
  margin-top: 16px;
  font-size: 14px;
  color: var(--lp-faint);
}
.jg__caption a {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 44px;
  color: var(--lp-ink);
  font-weight: 600;
  text-decoration: underline;
  text-decoration-color: var(--lp-line-strong);
  text-underline-offset: 4px;
}
.jg__caption a:hover {
  text-decoration-color: currentColor;
}
</style>
