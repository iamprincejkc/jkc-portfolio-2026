<script setup lang="ts">
/**
 * The hero picture: what a client gets, drawn in HTML rather than shipped as
 * a screenshot. It costs no image request, stays sharp at any density, and
 * follows the page into dark mode.
 *
 * One website, as the client's customers see it: on a laptop, on a phone,
 * and the booking request it sends to the owner's inbox. The page is a
 * website, not a Facebook add-on, so nothing here points at Messenger.
 *
 * Every length is in `em`, and the canvas sets 1em to a 48th of its own width
 * (a container query unit), so the whole drawing scales as one piece from a
 * small phone to the desktop column without a single breakpoint. At the
 * design width of 480px, 1em is 10px.
 *
 * The business is invented and the caption says so. It is an example of the
 * work, not a client, and must never read as one.
 */
</script>

<template>
  <figure class="pm">
    <div
      class="pm__stage"
      role="img"
      aria-label="Example: a clinic's website on a laptop and on a phone, with a button to book an appointment, a page speed score of 98, and the booking request arriving in the clinic's email."
    >
      <div class="pm__canvas" aria-hidden="true">
        <!-- The website on a laptop -->
        <div class="pm__browser">
          <div class="pm__chrome">
            <span class="pm__dots"><i /><i /><i /></span>
            <span class="pm__url">
              <svg viewBox="0 0 24 24"><path fill="currentColor" d="M6 10V8a6 6 0 1 1 12 0v2h1a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V11a1 1 0 0 1 1-1Zm2 0h8V8a4 4 0 1 0-8 0Z" /></svg>
              lumendental.com
            </span>
          </div>
          <div class="pm__site">
            <div class="pm__nav">
              <strong><span class="pm__logo" />Lumen Dental</strong>
              <!-- The phone covers the right end of this bar, so it holds nothing that would be cut. -->
              <span class="pm__links"><i>Services</i><i>About</i><i>Contact</i></span>
            </div>
            <div class="pm__split">
              <div class="pm__copy">
                <span class="pm__tag">Family dentistry</span>
                <b>Gentle care for the whole family.</b>
                <span class="pm__sub">Cleaning, braces and whitening, open six days a week.</span>
                <span class="pm__btn">Book an appointment</span>
                <span class="pm__open"><i class="pm__dot" />Open today · 9:00 AM - 6:00 PM</span>
              </div>
              <div class="pm__art">
                <span class="pm__blob pm__blob--a" />
                <span class="pm__blob pm__blob--b" />
                <span class="pm__rating"><em>★★★★★</em> 4.9</span>
              </div>
            </div>
          </div>
        </div>

        <!-- The same site on a phone -->
        <div class="pm__phone">
          <div class="pm__screen">
            <div class="pm__bar">lumendental.com</div>
            <div class="pm__mhero">
              <span class="pm__blob pm__blob--c" />
              <span class="pm__tag">Family dentistry</span>
              <b>Lumen Dental Clinic</b>
            </div>
            <div class="pm__mbody">
              <span class="pm__open"><i class="pm__dot" />Open today</span>
              <span class="pm__btn pm__btn--block">Book an appointment</span>
              <span class="pm__row"><span>Call</span><span>Directions</span></span>
              <span class="pm__label">Services</span>
              <span class="pm__chips"><i>Cleaning</i><i>Braces</i><i>Kids</i></span>
            </div>
          </div>
        </div>

        <!-- Fast -->
        <div class="pm__speed">
          <span class="pm__ring"><b>98</b></span>
          <span><strong>Page speed</strong><small>Fast on mobile data</small></span>
        </div>

        <!-- What the owner gets -->
        <div class="pm__mail">
          <span class="pm__mail-ico">
            <svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM16 2v4M8 2v4M3 10h18m-12 6 2 2 4-4" /></svg>
          </span>
          <span>
            <strong>New booking request</strong>
            <small>Cleaning · Saturday, 10:00 AM</small>
            <small class="pm__from">from lumendental.com · just now</small>
          </span>
        </div>
      </div>
    </div>
    <figcaption class="pm__caption">Example: one clinic website, on a laptop and a phone. Booking requests go straight to the clinic's email.</figcaption>
  </figure>
</template>

<style scoped>
.pm {
  margin: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.pm__stage {
  width: 100%;
  max-width: 520px;
  container-type: inline-size;
}

/* 48em wide by 38em tall; 1em = 1/48 of the stage. */
.pm__canvas {
  position: relative;
  font-size: calc(100cqi / 48);
  width: 48em;
  height: 38em;
}

/* ---------- Laptop browser ---------- */
.pm__browser {
  position: absolute;
  left: 0;
  top: 3em;
  width: 39em;
  overflow: hidden;
  border-radius: 1.4em;
  background: #fbfaf7;
  color: #1a1813;
  box-shadow:
    0 0 0 1px rgba(23, 21, 15, 0.1),
    0 3em 6em -2.4em rgba(23, 21, 15, 0.4),
    0 1.2em 2.4em -1.2em rgba(23, 21, 15, 0.2);
}
.pm__chrome {
  display: flex;
  align-items: center;
  gap: 1em;
  height: 3em;
  padding: 0 1.2em;
  background: #eceae4;
  border-bottom: 1px solid #dedbd3;
}
.pm__dots {
  display: flex;
  gap: 0.5em;
}
.pm__dots i {
  width: 0.8em;
  height: 0.8em;
  border-radius: 50%;
  background: #cfcbc1;
}
.pm__url {
  display: inline-flex;
  align-items: center;
  gap: 0.4em;
  height: 1.9em;
  padding: 0 1em;
  margin-inline: auto;
  border-radius: 99em;
  background: #fbfaf7;
  color: #4d4a42;
  font-size: 1em;
  font-weight: 500;
}
.pm__url svg {
  width: 0.9em;
  height: 0.9em;
  color: #1d7a46;
}

.pm__site {
  padding: 1.4em 1.8em 2em;
}
.pm__nav {
  display: flex;
  align-items: center;
  gap: 1.6em;
  font-size: 1em;
}
.pm__nav strong {
  display: inline-flex;
  align-items: center;
  gap: 0.5em;
  margin-right: 1em;
  font-size: 1.15em;
  font-weight: 700;
  letter-spacing: -0.01em;
}
.pm__logo {
  width: 1.3em;
  height: 1.3em;
  border-radius: 0.4em;
  background: linear-gradient(150deg, #7fbdb3, #3f8f84);
}
.pm__links {
  display: flex;
  gap: 1.4em;
  color: #6b675e;
}
.pm__links i {
  font-style: normal;
}

.pm__btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  align-self: flex-start;
  height: 2.8em;
  padding: 0 1.3em;
  border-radius: 0.9em;
  background: #17150f;
  color: #fbfaf7;
  font-size: 1.05em;
  font-weight: 600;
  white-space: nowrap;
}
.pm__btn--block {
  align-self: stretch;
}

.pm__split {
  display: grid;
  grid-template-columns: 1.1fr 1fr;
  gap: 1.6em;
  margin-top: 2em;
}
.pm__copy {
  display: flex;
  flex-direction: column;
  gap: 0.8em;
}
.pm__copy b {
  font-size: 2.1em;
  line-height: 1.08;
  font-weight: 700;
  letter-spacing: -0.03em;
}
.pm__sub {
  color: #6b675e;
  font-size: 1.05em;
  line-height: 1.4;
}
.pm__copy .pm__btn {
  margin-top: 0.3em;
}
.pm__tag {
  align-self: flex-start;
  padding: 0.25em 0.8em;
  border-radius: 99em;
  background: #e3f1ee;
  color: #1f5f56;
  font-size: 0.95em;
  font-weight: 600;
}
.pm__open {
  display: inline-flex;
  align-items: center;
  gap: 0.5em;
  color: #1d7a46;
  font-size: 0.95em;
  font-weight: 600;
}
.pm__dot {
  width: 0.6em;
  height: 0.6em;
  border-radius: 50%;
  background: currentColor;
}

.pm__art {
  position: relative;
  overflow: hidden;
  border-radius: 1.4em;
  background: linear-gradient(150deg, #cfe7e2 0%, #a9d3cc 55%, #7fbdb3 100%);
}
.pm__blob {
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.45);
}
.pm__blob--a {
  width: 11em;
  height: 11em;
  right: -3em;
  top: -3em;
}
.pm__blob--b {
  width: 6em;
  height: 6em;
  left: 2em;
  bottom: 3em;
  background: rgba(255, 255, 255, 0.3);
}
.pm__rating {
  position: absolute;
  left: 1em;
  bottom: 1em;
  padding: 0.4em 0.8em;
  border-radius: 99em;
  background: rgba(255, 255, 255, 0.85);
  color: #3b3830;
  font-size: 0.9em;
  font-weight: 600;
}
.pm__rating em {
  font-style: normal;
  color: #e0a21a;
}

/* ---------- Phone ---------- */
.pm__phone {
  position: absolute;
  right: 0;
  top: 8em;
  width: 15.5em;
  border-radius: 2.6em;
  padding: 0.6em;
  background: #121110;
  box-shadow:
    0 0 0 1px rgba(255, 255, 255, 0.06) inset,
    0 3em 6em -2.4em rgba(23, 21, 15, 0.5),
    0 1.2em 2.4em -1.2em rgba(23, 21, 15, 0.3);
}
.pm__screen {
  overflow: hidden;
  border-radius: 2.05em;
  background: #fbfaf7;
  color: #1a1813;
}
.pm__bar {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 1.9em;
  margin: 0.8em 1em 0.6em;
  border-radius: 99em;
  background: #eceae4;
  color: #4d4a42;
  font-size: 0.85em;
  font-weight: 500;
}
.pm__mhero {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  gap: 0.4em;
  height: 9.5em;
  margin: 0 0.7em;
  padding: 0.9em;
  overflow: hidden;
  border-radius: 1.4em;
  background: linear-gradient(150deg, #cfe7e2 0%, #a9d3cc 55%, #7fbdb3 100%);
  color: #0f2b27;
}
.pm__mhero .pm__tag {
  position: relative;
  background: rgba(255, 255, 255, 0.75);
  font-size: 0.8em;
}
.pm__mhero b {
  position: relative;
  font-size: 1.3em;
  line-height: 1.1;
  font-weight: 700;
  letter-spacing: -0.01em;
}
.pm__blob--c {
  width: 8em;
  height: 8em;
  right: -2em;
  top: -2.5em;
}
.pm__mbody {
  display: flex;
  flex-direction: column;
  gap: 0.6em;
  padding: 0.9em 1em 1.4em;
}
.pm__mbody .pm__btn {
  height: 2.6em;
  font-size: 0.95em;
}
.pm__row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.5em;
}
.pm__row span {
  display: grid;
  place-items: center;
  height: 2.4em;
  border-radius: 0.8em;
  border: 1px solid #dedbd3;
  background: #fff;
  font-size: 0.85em;
  font-weight: 600;
}
.pm__label {
  margin-top: 0.3em;
  font-size: 0.75em;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #6b675e;
}
.pm__chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4em;
}
.pm__chips i {
  padding: 0.3em 0.7em;
  border-radius: 99em;
  background: #eeebe3;
  font-size: 0.8em;
  font-style: normal;
}

/* ---------- Floating cards ---------- */
.pm__speed,
.pm__mail {
  position: absolute;
  display: flex;
  align-items: center;
  gap: 0.9em;
  border-radius: 1.4em;
  background: var(--lp-surface);
  color: var(--lp-ink);
  border: 1px solid var(--lp-line);
  box-shadow: var(--lp-shadow);
  /* Real text a visitor reads, so it stops shrinking at a legible size on small phones. */
  font-size: max(1em, 8.5px);
}
.pm__speed strong,
.pm__mail strong {
  display: block;
  font-size: 1.2em;
  font-weight: 600;
  line-height: 1.3;
}
.pm__speed small,
.pm__mail small {
  display: block;
  font-size: 1.05em;
  line-height: 1.35;
  color: var(--lp-muted);
}

.pm__speed {
  right: 1.5em;
  top: 0;
  padding: 0.9em 1.4em 0.9em 0.9em;
}
.pm__ring {
  display: grid;
  place-items: center;
  width: 3.8em;
  height: 3.8em;
  border-radius: 50%;
  background:
    radial-gradient(closest-side, var(--lp-surface) 76%, transparent 78%),
    conic-gradient(var(--lp-ok) 98%, color-mix(in srgb, var(--lp-ok) 18%, transparent) 0);
}
.pm__ring b {
  font-size: 1.35em;
  font-weight: 700;
  color: var(--lp-ok);
  font-variant-numeric: tabular-nums;
}

.pm__mail {
  left: 2em;
  bottom: 0;
  padding: 1em 1.6em 1em 1em;
}
.pm__mail-ico {
  display: grid;
  flex: none;
  place-items: center;
  width: 3.8em;
  height: 3.8em;
  border-radius: 1em;
  background: var(--lp-accent-soft);
  color: var(--lp-accent);
}
.pm__mail-ico svg {
  width: 1.9em;
  height: 1.9em;
}
.pm__mail .pm__from {
  font-size: 0.95em;
  color: var(--lp-faint);
}

.pm__caption {
  margin-top: 20px;
  max-width: 44ch;
  font-size: 13px;
  line-height: 1.5;
  color: var(--lp-faint);
  text-align: center;
}
</style>
