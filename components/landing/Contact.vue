<script setup lang="ts">
import { computed, nextTick, onMounted, ref } from 'vue'
import { BASE, CONTACT } from '~/utils/landing/content'
import { BRIEF_QUESTIONS, type BriefQuestion } from '~/utils/landing/brief'
import { trackLanding } from '~/composables/useLandingAnalytics'
import { useFormToken } from '~/composables/useFormToken'

/**
 * The enquiry form for business owners: three tap-to-answer questions, one
 * card at a time, then the contact details.
 *
 * The questions come from utils/landing/brief.ts, which the server also uses,
 * so it accepts only answers this form could offer. Everything posts to
 * /api/contact in one go at the end, like the portfolio form does.
 *
 * Progressive enhancement: the prerendered HTML is one ordinary form with
 * every question showing, `action="/api/contact"`, and native validation. Only
 * once Vue has mounted does it become the one-card-at-a-time flow. Without
 * JavaScript the server does not send it (a plain post has no token, and is
 * almost always spam software; see server/utils/form-token.ts) and answers
 * with a short page pointing to email.
 *
 * Every field name must also exist in public/forms.html, which is how Netlify
 * Forms learns the form's shape for the archive copy.
 */
type Answers = Record<BriefQuestion['id'], string>

const emptyAnswers = (): Answers => ({ need: '', today: '', when: '' })
const emptyDetails = () => ({ name: '', business: '', email: '', phone: '', message: '' })

const formToken = useFormToken()
const answers = ref<Answers>(emptyAnswers())
const form = ref(emptyDetails())
const botField = ref('')
const status = ref<'' | 'sending' | 'sent' | 'error'>('')
const error = ref('')
const sentTo = ref('')

/** False in the prerendered HTML, so the no-JavaScript form shows everything. */
const enhanced = ref(false)
const step = ref(0)
const STEPS = BRIEF_QUESTIONS.length + 1
const onDetails = computed(() => step.value === BRIEF_QUESTIONS.length)

/** Each step's heading, by step index; the last one is the thank-you. Not reactive: only focused. */
const heads: (HTMLElement | null)[] = []
const root = ref<HTMLFormElement | null>(null)

onMounted(() => {
  enhanced.value = true
})

const needsReplyChannel = computed(() => !form.value.email.trim() && !form.value.phone.trim())

function labelOf(q: BriefQuestion): string {
  return q.options.find((o) => o.value === answers.value[q.id])?.label ?? ''
}

/** Move to a step and put focus on its heading, so a screen reader hears the new question. */
async function go(n: number, focus = true) {
  step.value = Math.max(0, Math.min(STEPS - 1, n))
  error.value = ''
  if (status.value === 'error') status.value = ''
  if (!focus) return
  await nextTick()
  heads[step.value]?.focus({ preventScroll: true })
  // Keep the card in view on a phone, where the next question could start below the fold.
  const top = root.value?.getBoundingClientRect().top ?? 0
  if (top < 0 || top > window.innerHeight * 0.4) {
    root.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

/*
 * A tap on an answer moves on by itself, which is the whole point of the
 * cards. A keyboard does not: arrow keys change a radio group's choice as
 * they move, so advancing on every change would skip questions. Only a
 * choice that started with a pointer advances; keys use the Next button.
 */
let pointerPick = false
let advanceTimer: ReturnType<typeof setTimeout> | undefined

function pick(index: number) {
  if (!enhanced.value || !pointerPick) return
  pointerPick = false
  clearTimeout(advanceTimer)
  // Long enough to see the card light up, short enough to feel instant.
  advanceTimer = setTimeout(() => {
    if (step.value === index) go(index + 1)
  }, 260)
}

function next() {
  const q = BRIEF_QUESTIONS[step.value]
  if (q && !answers.value[q.id]) {
    status.value = 'error'
    error.value = 'Pick the answer that fits best. "Not sure" is fine too.'
    return
  }
  go(step.value + 1)
}

async function submit() {
  if (status.value === 'sending') return

  const missing = BRIEF_QUESTIONS.findIndex((q) => !answers.value[q.id])
  if (missing !== -1) {
    await go(missing)
    status.value = 'error'
    error.value = 'Please answer this one first.'
    return
  }
  if (!form.value.name.trim()) {
    status.value = 'error'
    error.value = 'Please add your name.'
    return
  }
  if (needsReplyChannel.value) {
    status.value = 'error'
    error.value = 'Please leave an email or a phone number so I can reply.'
    return
  }

  status.value = 'sending'
  error.value = ''
  try {
    const token = await formToken.get()
    await $fetch('/api/contact', {
      method: 'POST',
      body: { ...form.value, ...answers.value, token, 'bot-field': botField.value },
    })
    trackLanding({
      event: 'generate_lead',
      method: 'contact_form',
      has_email: !!form.value.email.trim(),
      has_phone: !!form.value.phone.trim(),
      need: answers.value.need,
    })
    sentTo.value = form.value.email.trim() ? 'email' : 'phone'
    status.value = 'sent'
    await nextTick()
    heads[STEPS]?.focus({ preventScroll: true })
  } catch (caught: any) {
    // Never claim success on a failure: the server's own reason is more
    // useful than a generic one, and the email link is always there.
    status.value = 'error'
    error.value =
      caught?.data?.statusMessage || caught?.statusMessage || `Could not send. Please email me at ${CONTACT.email}.`
  }
}

function startOver() {
  answers.value = emptyAnswers()
  form.value = emptyDetails()
  status.value = ''
  go(0)
}

const whatsapp = CONTACT.phoneIntl ? `https://wa.me/${CONTACT.phoneIntl}` : ''
const tel = CONTACT.phoneIntl ? `tel:+${CONTACT.phoneIntl}` : ''
const messenger = CONTACT.messenger ? `https://m.me/${CONTACT.messenger}` : ''
</script>

<template>
  <section id="contact" class="lp-section lp-contact" aria-labelledby="contact-title">
    <div class="lp-wrap lp-contact__grid">
      <div class="lp-contact__intro">
        <p class="lp-eyebrow">Get in touch</p>
        <h2 id="contact-title" class="lp-h2">Tell me about your <span class="lp-serif">business.</span></h2>
        <p class="lp-lead">
          Three quick questions, one tap each, then where to reach you. I reply personally within a day or two, with ideas
          and a free first draft. No obligation.
        </p>

        <ul class="lp-contact__channels">
          <li>
            <a :href="CONTACT.emailHref" class="lp-channel" @click="trackLanding({ event: 'contact_click', method: 'email' })">
              <span class="lp-channel__icon"><LandingIcon name="mail" /></span>
              <span>
                <small>Email</small>
                {{ CONTACT.email }}
              </span>
            </a>
          </li>
          <li v-if="messenger">
            <a :href="messenger" target="_blank" rel="noopener noreferrer" class="lp-channel" @click="trackLanding({ event: 'contact_click', method: 'messenger' })">
              <span class="lp-channel__icon lp-channel__icon--fb"><LandingIcon name="messenger" /></span>
              <span>
                <small>Messenger</small>
                Send me a message
              </span>
            </a>
          </li>
          <li v-if="tel">
            <a :href="tel" class="lp-channel" @click="trackLanding({ event: 'contact_click', method: 'phone' })">
              <span class="lp-channel__icon"><LandingIcon name="phone" /></span>
              <span>
                <small>Call or text</small>
                {{ CONTACT.phone }}
              </span>
            </a>
          </li>
          <li v-if="whatsapp">
            <a :href="whatsapp" target="_blank" rel="noopener noreferrer" class="lp-channel" @click="trackLanding({ event: 'contact_click', method: 'whatsapp' })">
              <span class="lp-channel__icon"><LandingIcon name="whatsapp" /></span>
              <span>
                <small>WhatsApp</small>
                {{ CONTACT.phone }}
              </span>
            </a>
          </li>
          <li>
            <div class="lp-channel">
              <span class="lp-channel__icon"><LandingIcon name="pin" /></span>
              <span>
                <small>Based in {{ BASE.city }}, {{ BASE.country }}</small>
                Working with clients anywhere
              </span>
            </div>
          </li>
        </ul>
      </div>

      <form
        ref="root"
        class="lp-form"
        :class="{ 'is-enhanced': enhanced }"
        action="/api/contact"
        method="post"
        :novalidate="enhanced"
        aria-label="Enquiry"
        @focusin="formToken.prime"
        @pointerdown="formToken.prime"
        @submit.prevent="submit"
      >
        <!-- Spam trap: hidden from people, filled in by bots. -->
        <p class="lp-form__trap" aria-hidden="true">
          <label>Leave this empty <input v-model="botField" name="bot-field" tabindex="-1" autocomplete="off" /></label>
        </p>

        <div v-if="status === 'sent'" class="lp-done" role="status">
          <span class="lp-done__icon"><LandingIcon name="check" :size="26" /></span>
          <h3 :ref="(el) => (heads[STEPS] = el as HTMLElement | null)" class="lp-step__q" tabindex="-1">Thanks, it's on its way.</h3>
          <p>
            I read every enquiry myself and will {{ sentTo === 'email' ? 'reply by email' : 'call or message you' }} within a
            day or two, usually with a first idea already.
          </p>
          <button type="button" class="lp-btn lp-btn--ghost lp-btn--sm" @click="startOver">Send another enquiry</button>
        </div>

        <template v-else>
          <div v-if="enhanced" class="lp-progress">
            <span class="lp-progress__label">Step {{ step + 1 }} of {{ STEPS }}</span>
            <span class="lp-progress__bar" aria-hidden="true">
              <i v-for="n in STEPS" :key="n" :class="{ 'is-on': n <= step + 1 }" />
            </span>
          </div>

          <fieldset
            v-for="(q, i) in BRIEF_QUESTIONS"
            v-show="!enhanced || step === i"
            :key="q.id"
            class="lp-step"
          >
            <legend class="lp-step__legend">
              <h3 :ref="(el) => (heads[i] = el as HTMLElement | null)" class="lp-step__q" tabindex="-1">{{ q.question }}</h3>
            </legend>
            <div class="lp-opts" @pointerdown="pointerPick = true">
              <label
                v-for="o in q.options"
                :key="o.value"
                class="lp-opt"
                :class="{ 'is-checked': answers[q.id] === o.value }"
              >
                <input
                  v-model="answers[q.id]"
                  type="radio"
                  :name="q.id"
                  :value="o.value"
                  :required="!enhanced"
                  @change="pick(i)"
                />
                <span class="lp-opt__dot" aria-hidden="true"><LandingIcon name="check" :size="14" /></span>
                <span class="lp-opt__text">
                  <span class="lp-opt__label">{{ o.label }}</span>
                  <span class="lp-opt__hint">{{ o.hint }}</span>
                </span>
              </label>
            </div>
            <div v-if="enhanced" class="lp-step__nav">
              <button v-if="i > 0" type="button" class="lp-btn lp-btn--ghost lp-btn--sm" @click="go(i - 1)">
                <LandingIcon name="arrow-left" :size="18" />
                Back
              </button>
              <button type="button" class="lp-btn lp-btn--primary lp-btn--sm lp-step__next" @click="next">
                Next
                <LandingIcon name="arrow-right" :size="18" />
              </button>
            </div>
          </fieldset>

          <div v-show="!enhanced || onDetails" class="lp-step">
            <h3 :ref="(el) => (heads[BRIEF_QUESTIONS.length] = el as HTMLElement | null)" class="lp-step__q" tabindex="-1">
              Where can I reach you?
            </h3>

            <ul v-if="enhanced" class="lp-recap" aria-label="Your answers">
              <li v-for="(q, i) in BRIEF_QUESTIONS" :key="q.id">
                <button type="button" class="lp-recap__item" @click="go(i)">
                  {{ labelOf(q) || 'Not answered' }}
                  <span class="lp-recap__edit">Change<span class="lp-sr"> {{ q.short.toLowerCase() }}</span></span>
                </button>
              </li>
            </ul>

            <div class="lp-form__row">
              <label class="lp-field">
                <span>Your name</span>
                <input v-model="form.name" name="name" required autocomplete="name" maxlength="200" />
              </label>
              <label class="lp-field">
                <span>Business name <em>optional</em></span>
                <input v-model="form.business" name="business" autocomplete="organization" maxlength="200" />
              </label>
            </div>

            <div class="lp-form__row">
              <label class="lp-field">
                <span>Email</span>
                <input v-model="form.email" name="email" type="email" autocomplete="email" inputmode="email" maxlength="320" />
              </label>
              <label class="lp-field">
                <span>Phone or Viber</span>
                <input v-model="form.phone" name="phone" type="tel" autocomplete="tel" inputmode="tel" maxlength="40" placeholder="0917 123 4567" />
              </label>
            </div>
            <p class="lp-form__hint">Leave an email, a phone number, or both.</p>

            <label class="lp-field">
              <span>Anything else I should know? <em>optional</em></span>
              <textarea
                v-model="form.message"
                name="message"
                rows="3"
                maxlength="5000"
                placeholder="e.g. We only have a Facebook page today. We'd like customers to see our services and book online."
              />
            </label>

            <div class="lp-form__foot">
              <button v-if="enhanced" type="button" class="lp-btn lp-btn--ghost" @click="go(BRIEF_QUESTIONS.length - 1)">
                <LandingIcon name="arrow-left" :size="18" />
                Back
              </button>
              <button type="submit" class="lp-btn lp-btn--primary" :disabled="status === 'sending'">
                {{ status === 'sending' ? 'Sending...' : 'Send' }}
                <LandingIcon v-if="status !== 'sending'" name="arrow-right" :size="18" />
              </button>
            </div>
          </div>

          <p v-if="status === 'error'" class="lp-form__err" role="alert">{{ error }}</p>
        </template>
      </form>
    </div>
  </section>
</template>

<style scoped>
.lp-contact {
  border-top: 1px solid var(--lp-line);
}
.lp-contact__grid {
  display: grid;
  gap: 48px;
}
@media (min-width: 960px) {
  .lp-contact__grid {
    grid-template-columns: 5fr 6fr;
    gap: 72px;
    align-items: start;
  }
}

.lp-contact__channels {
  margin-top: 32px;
  display: grid;
  gap: 4px;
}
.lp-channel {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 10px 0;
  min-height: 56px;
  overflow-wrap: anywhere;
}
a.lp-channel:hover {
  color: var(--lp-accent);
}
.lp-channel small {
  display: block;
  font-size: 13px;
  color: var(--lp-faint);
}
.lp-channel__icon {
  display: inline-grid;
  place-items: center;
  flex: none;
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background: var(--lp-surface-2);
  color: var(--lp-ink);
}
.lp-channel__icon--fb {
  color: var(--lp-fb);
}

.lp-form {
  position: relative;
  display: grid;
  gap: 28px;
  padding: 24px;
  border-radius: var(--lp-radius);
  background: var(--lp-surface);
  border: 1px solid var(--lp-line);
  box-shadow: var(--lp-shadow);
  /* Scrolled to on a step change: clear the sticky header. */
  scroll-margin-top: 88px;
}
@media (min-width: 768px) {
  .lp-form {
    padding: 36px;
  }
}

/* Progress */
.lp-progress {
  display: grid;
  gap: 10px;
}
.lp-progress__label {
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--lp-faint);
}
.lp-progress__bar {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: 1fr;
  gap: 6px;
}
.lp-progress__bar i {
  height: 4px;
  border-radius: 2px;
  background: var(--lp-line-strong);
  transition: background-color 0.3s ease;
}
.lp-progress__bar i.is-on {
  background: var(--lp-accent);
}

/* One question */
.lp-step {
  display: grid;
  gap: 18px;
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;
}
.lp-step__legend {
  padding: 0;
  margin-bottom: 18px;
}
.lp-step__q {
  font-size: clamp(22px, 2.4vw, 26px);
  font-weight: 600;
  line-height: 1.2;
  letter-spacing: -0.01em;
  outline: none;
}
.lp-step__nav {
  display: flex;
  gap: 12px;
  margin-top: 4px;
}
.lp-step__next {
  margin-left: auto;
}

/* Answer cards: a real radio, hidden but focusable, inside a big label. */
.lp-opts {
  display: grid;
  gap: 10px;
}
@media (min-width: 600px) {
  .lp-opts {
    grid-template-columns: 1fr 1fr;
  }
  .lp-opt:last-child:nth-child(odd) {
    grid-column: 1 / -1;
  }
}
.lp-opt {
  position: relative;
  display: flex;
  align-items: center;
  gap: 14px;
  min-height: 68px;
  padding: 14px 16px;
  border-radius: 14px;
  border: 1px solid var(--lp-line-strong);
  background: var(--lp-bg);
  cursor: pointer;
  transition:
    border-color 0.2s ease,
    background-color 0.2s ease,
    transform 0.2s ease;
}
.lp-opt:hover {
  border-color: var(--lp-faint);
}
.lp-opt:active {
  transform: scale(0.99);
}
.lp-opt input {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  margin: 0;
  opacity: 0;
  cursor: pointer;
}
.lp-opt:has(input:focus-visible) {
  outline: 2px solid var(--lp-accent);
  outline-offset: 2px;
}
.lp-opt.is-checked,
.lp-opt:has(input:checked) {
  border-color: var(--lp-accent);
  background: var(--lp-accent-soft);
}
.lp-opt__dot {
  display: inline-grid;
  place-items: center;
  flex: none;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  border: 1.5px solid var(--lp-line-strong);
  color: transparent;
  transition:
    background-color 0.2s ease,
    border-color 0.2s ease,
    color 0.2s ease;
}
.lp-opt.is-checked .lp-opt__dot,
.lp-opt:has(input:checked) .lp-opt__dot {
  border-color: var(--lp-accent);
  background: var(--lp-accent);
  color: var(--lp-surface);
}
.lp-opt__text {
  display: grid;
  gap: 2px;
}
.lp-opt__label {
  font-size: 16px;
  font-weight: 600;
  line-height: 1.3;
}
.lp-opt__hint {
  font-size: 14px;
  line-height: 1.4;
  color: var(--lp-faint);
}

/* Answers so far, on the last step: each one jumps back to its question. */
.lp-recap {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: -4px;
}
.lp-recap__item {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 36px;
  padding: 6px 14px;
  border-radius: 999px;
  background: var(--lp-accent-soft);
  color: var(--lp-ink);
  font-size: 14px;
  font-weight: 500;
  text-align: left;
}
.lp-recap__edit {
  font-size: 13px;
  font-weight: 600;
  color: var(--lp-accent);
  text-decoration: underline;
  text-underline-offset: 3px;
}
.lp-recap__item:hover .lp-recap__edit {
  text-decoration-thickness: 2px;
}

.lp-form__row {
  display: grid;
  gap: 18px;
}
@media (min-width: 600px) {
  .lp-form__row {
    grid-template-columns: 1fr 1fr;
  }
}

.lp-field {
  display: grid;
  gap: 8px;
  font-size: 15px;
  font-weight: 500;
}
.lp-field em {
  font-style: normal;
  font-weight: 400;
  color: var(--lp-faint);
}
.lp-field input,
.lp-field textarea {
  width: 100%;
  min-height: 48px;
  padding: 12px 14px;
  border-radius: 12px;
  border: 1px solid var(--lp-line-strong);
  background: var(--lp-bg);
  color: var(--lp-ink);
  font: inherit;
  font-weight: 400;
  font-size: 16px; /* 16px keeps iOS from zooming in on focus. */
  transition: border-color 0.2s ease;
}
.lp-field textarea {
  resize: vertical;
  line-height: 1.5;
}
.lp-field input::placeholder,
.lp-field textarea::placeholder {
  color: var(--lp-faint);
  opacity: 0.8;
}
.lp-field input:hover,
.lp-field textarea:hover {
  border-color: var(--lp-faint);
}
.lp-field input:focus-visible,
.lp-field textarea:focus-visible {
  outline: 2px solid var(--lp-accent);
  outline-offset: 0;
  border-color: transparent;
}

.lp-form__hint {
  margin-top: -8px;
  font-size: 14px;
  color: var(--lp-faint);
}

.lp-form__foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 4px;
}
.lp-form__foot .lp-btn[type='submit'] {
  margin-left: auto;
}
.lp-form__foot .lp-btn[disabled] {
  opacity: 0.7;
  cursor: progress;
}
.lp-form__err {
  margin-top: -12px;
  font-size: 15px;
  font-weight: 500;
  color: var(--lp-err);
}

/* Sent */
.lp-done {
  display: grid;
  justify-items: start;
  gap: 14px;
  padding: 8px 0;
}
.lp-done__icon {
  display: inline-grid;
  place-items: center;
  width: 52px;
  height: 52px;
  border-radius: 50%;
  background: var(--lp-accent-soft);
  color: var(--lp-ok);
}
.lp-done p {
  color: var(--lp-muted);
  line-height: 1.6;
}
.lp-done .lp-btn {
  margin-top: 6px;
}

.lp-form__trap,
.lp-sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
</style>
