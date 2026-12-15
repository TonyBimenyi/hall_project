<template>
  <div class="client-site maint">
    <div class="maint__bg" aria-hidden="true">
      <span class="maint__orb maint__orb--gold"></span>
      <span class="maint__orb maint__orb--green"></span>
      <span class="maint__watermark">LaBertha</span>
    </div>

    <header class="maint__top">
      <NuxtLink :to="localePath('/')" class="maint__brand" aria-label="LaBertha Villa">
        <span class="maint__brand-mark">
          <img src="../labertha-logo.png" alt="LaBertha Villa" />
        </span>
        <span class="maint__brand-text">
          <strong>LaBertha</strong>
          <small>{{ $t('lux.brand.tagline') }}</small>
        </span>
      </NuxtLink>

      <div class="maint__lang">
        <NuxtLink :to="switchLocalePath('fr')" :class="{ active: locale === 'fr' }">FR</NuxtLink>
        <span>/</span>
        <NuxtLink :to="switchLocalePath('en')" :class="{ active: locale === 'en' }">EN</NuxtLink>
      </div>
    </header>

    <main class="maint__main">
      <div class="maint__card">
        <span class="maint__frame" aria-hidden="true"></span>

        <span class="lv-eyebrow maint__kicker">{{ $t('lux.maintenance.kicker') }}</span>
        <h1 class="maint__title">{{ $t('lux.maintenance.title') }}</h1>

        <div class="maint__rule" aria-hidden="true">
          <span></span>
          <i class="fas fa-diamond"></i>
          <span></span>
        </div>

        <p class="maint__text">{{ $t('lux.maintenance.text') }}</p>

        <span class="maint__status">
          <span class="maint__dot"></span>
          {{ $t('lux.maintenance.status') }}
        </span>

        <p class="maint__thanks">{{ $t('lux.maintenance.thanks') }}</p>

        <div class="maint__contact">
          <span class="maint__contact-note">{{ $t('lux.maintenance.contactNote') }}</span>
          <div class="maint__contact-links">
            <a href="tel:+25766476643">
              <i class="fas fa-phone"></i>
              {{ $t('lux.maintenance.phone') }}
            </a>
            <a href="mailto:info@labertha-villa.com">
              <i class="fas fa-envelope"></i>
              {{ $t('lux.maintenance.email') }}
            </a>
          </div>
        </div>

        <NuxtLink :to="localePath('/login')" class="maint__admin">
          <i class="fas fa-lock"></i>
          {{ $t('lux.maintenance.admin') }}
        </NuxtLink>
      </div>
    </main>

    <footer class="maint__foot">
      <span><i class="fas fa-location-dot"></i> {{ $t('lux.maintenance.location') }}</span>
      <span class="maint__foot-sep"></span>
      <span>{{ $t('lux.maintenance.backSoon') }}</span>
    </footer>
  </div>
</template>

<script setup>
definePageMeta({ layout: false })

const localePath = useLocalePath()
const switchLocalePath = useSwitchLocalePath()
const { locale } = useI18n()
</script>

<style scoped>
.maint {
  position: relative;
  min-height: 100svh;
  display: grid;
  grid-template-rows: auto 1fr auto;
  padding: clamp(1.2rem, 3vw, 2.2rem) clamp(1.1rem, 4vw, 3rem);
  background: var(--lv-cream);
  isolation: isolate;
}

/* Background -------------------------------------------------------------- */
.maint__bg {
  position: absolute;
  inset: 0;
  z-index: -1;
  overflow: hidden;
}

.maint__orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(10px);
  opacity: 0.7;
}

.maint__orb--gold {
  width: 44vw;
  height: 44vw;
  min-width: 320px;
  min-height: 320px;
  top: -16vw;
  right: -10vw;
  background: radial-gradient(circle at 35% 35%, rgba(216, 187, 143, 0.55), rgba(216, 187, 143, 0) 68%);
  animation: maint-float 16s ease-in-out infinite;
}

.maint__orb--green {
  width: 40vw;
  height: 40vw;
  min-width: 280px;
  min-height: 280px;
  bottom: -18vw;
  left: -12vw;
  background: radial-gradient(circle at 60% 40%, rgba(29, 59, 49, 0.18), rgba(29, 59, 49, 0) 70%);
  animation: maint-float 19s ease-in-out infinite reverse;
}

.maint__watermark {
  position: absolute;
  left: 50%;
  bottom: -2.5vw;
  transform: translateX(-50%);
  font-family: var(--lv-serif);
  font-size: clamp(7rem, 22vw, 20rem);
  font-weight: 600;
  line-height: 0.8;
  letter-spacing: 0.02em;
  color: rgba(29, 59, 49, 0.045);
  white-space: nowrap;
  user-select: none;
}

@keyframes maint-float {
  0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
  50% { transform: translate3d(-2vw, 2vw, 0) scale(1.06); }
}

/* Top --------------------------------------------------------------------- */
.maint__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.maint__brand {
  display: inline-flex;
  align-items: center;
  gap: 0.8rem;
}

.maint__brand-mark {
  width: 46px;
  height: 46px;
  border-radius: 13px;
  overflow: hidden;
  border: 1px solid rgba(20, 33, 28, 0.12);
  box-shadow: 0 14px 30px -22px rgba(0, 0, 0, 0.6);
}

.maint__brand-mark img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.maint__brand-text {
  display: grid;
  gap: 0.18rem;
  line-height: 1;
}

.maint__brand-text strong {
  font-family: var(--lv-serif);
  font-size: 1.6rem;
  font-weight: 600;
  color: var(--lv-ink);
}

.maint__brand-text small {
  font-size: 0.46rem;
  font-weight: 800;
  letter-spacing: 0.24em;
  text-transform: uppercase;
  color: var(--lv-gold-dark);
}

.maint__lang {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.42rem 0.65rem;
  border: 1px solid rgba(20, 33, 28, 0.16);
  border-radius: 999px;
  font-size: 0.6rem;
  font-weight: 800;
  letter-spacing: 0.1em;
  color: var(--lv-ink);
}

.maint__lang span {
  opacity: 0.4;
}

.maint__lang a {
  opacity: 0.5;
  transition: opacity 0.25s ease, color 0.25s ease;
}

.maint__lang a:hover {
  opacity: 1;
}

.maint__lang a.active {
  opacity: 1;
  color: var(--lv-gold-dark);
}

/* Card -------------------------------------------------------------------- */
.maint__main {
  display: grid;
  place-items: center;
  padding-block: clamp(2rem, 5vw, 4rem);
}

.maint__card {
  position: relative;
  display: grid;
  justify-items: center;
  gap: 0.9rem;
  width: min(100%, 640px);
  padding: clamp(2.2rem, 5vw, 3.6rem) clamp(1.5rem, 4.5vw, 3.2rem);
  text-align: center;
  background: rgba(255, 255, 255, 0.58);
  border: 1px solid rgba(180, 138, 82, 0.28);
  border-radius: 28px;
  box-shadow: 0 40px 90px -60px rgba(20, 33, 28, 0.5);
  backdrop-filter: blur(14px);
}

.maint__frame {
  position: absolute;
  inset: 11px;
  border: 1px solid rgba(180, 138, 82, 0.22);
  border-radius: 20px;
  pointer-events: none;
}

.maint__kicker {
  color: var(--lv-gold-dark);
}

.maint__title {
  max-width: 15ch;
  font-family: var(--lv-serif);
  font-size: clamp(2.4rem, 6vw, 3.9rem);
  font-weight: 600;
  line-height: 1.03;
  letter-spacing: -0.01em;
  color: var(--lv-ink);
}

.maint__rule {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  width: min(100%, 260px);
  margin-block: 0.2rem;
  color: var(--lv-gold);
  font-size: 0.5rem;
}

.maint__rule span {
  flex: 1;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(180, 138, 82, 0.55), transparent);
}

.maint__text {
  max-width: 46ch;
  font-size: 0.95rem;
  line-height: 1.8;
  color: var(--lv-muted);
}

.maint__status {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  margin-top: 0.4rem;
  padding: 0.48rem 0.9rem;
  border-radius: 999px;
  background: var(--lv-cream-2);
  border: 1px solid rgba(20, 33, 28, 0.08);
  font-size: 0.6rem;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--lv-ink);
}

.maint__dot {
  position: relative;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--lv-gold);
}

.maint__dot::after {
  content: '';
  position: absolute;
  inset: -4px;
  border-radius: 50%;
  border: 1px solid var(--lv-gold);
  animation: maint-pulse 2.4s ease-out infinite;
}

@keyframes maint-pulse {
  0% { transform: scale(0.6); opacity: 0.9; }
  80%, 100% { transform: scale(1.5); opacity: 0; }
}

.maint__thanks {
  font-family: var(--lv-serif);
  font-size: 1.15rem;
  font-style: italic;
  color: var(--lv-gold-dark);
}

.maint__contact {
  display: grid;
  gap: 0.55rem;
  width: 100%;
  margin-top: 0.8rem;
  padding-top: 1.3rem;
  border-top: 1px solid var(--lv-line);
}

.maint__contact-note {
  font-size: 0.78rem;
  color: var(--lv-muted);
}

.maint__contact-links {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.6rem 1.4rem;
}

.maint__contact-links a {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--lv-ink);
  transition: color 0.25s ease;
}

.maint__contact-links a:hover {
  color: var(--lv-gold-dark);
}

.maint__contact-links i {
  font-size: 0.7rem;
  color: var(--lv-gold-dark);
}

.maint__admin {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  margin-top: 0.9rem;
  padding-bottom: 0.25rem;
  border-bottom: 1px solid transparent;
  font-size: 0.6rem;
  font-weight: 800;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--lv-muted);
  transition: color 0.25s ease, border-color 0.25s ease;
}

.maint__admin:hover {
  color: var(--lv-gold-dark);
  border-bottom-color: rgba(180, 138, 82, 0.5);
}

.maint__admin i {
  font-size: 0.58rem;
}

/* Footer ------------------------------------------------------------------ */
.maint__foot {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 0.55rem;
  font-size: 0.56rem;
  font-weight: 800;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: var(--lv-muted);
}

.maint__foot i {
  color: var(--lv-gold-dark);
}

.maint__foot-sep {
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: var(--lv-gold);
}

@media (max-width: 560px) {
  .maint__brand-text small {
    display: none;
  }

  .maint__card {
    border-radius: 22px;
  }

  .maint__frame {
    inset: 8px;
    border-radius: 16px;
  }

  .maint__contact-links {
    flex-direction: column;
    align-items: center;
  }
}

@media (prefers-reduced-motion: reduce) {
  .maint__orb,
  .maint__dot::after {
    animation: none;
  }
}
</style>
