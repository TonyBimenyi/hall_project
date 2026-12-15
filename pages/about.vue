<template>
  <div class="about">
    <ReusablePageHeader />

    <!-- STORY -->
    <section class="lv-section">
      <div class="lv-container about__story">
        <div class="about__media" data-reveal>
          <div class="about__frame" aria-hidden="true"></div>
          <div class="about__img lv-media">
            <img
              src="https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=82"
              alt="LaBertha Villa"
              loading="lazy"
            />
          </div>
          <div class="about__tag">
            <span>Est.</span>
            <strong>2013</strong>
            <span>Karurama</span>
          </div>
        </div>

        <div class="about__copy">
          <span class="lv-eyebrow" data-reveal>{{ $t('lux.about.storyKicker') }}</span>
          <h2 class="lv-h2" data-reveal style="--reveal-delay: 0.08s">
            {{ $t('lux.about.storyTitle') }}
          </h2>
          <p class="lv-lead" data-reveal style="--reveal-delay: 0.14s">{{ $t('about.generalText') }}</p>
          <p class="about__text" data-reveal style="--reveal-delay: 0.2s">{{ $t('lux.about.intro') }}</p>
          <div class="about__signature" data-reveal style="--reveal-delay: 0.26s">
            <span class="about__signature-line"></span>
            <span class="lv-italic">{{ $t('lux.about.signature') }}</span>
          </div>
          <div class="about__actions" data-reveal style="--reveal-delay: 0.32s">
            <NuxtLink :to="localePath('/book')" class="lv-btn lv-btn--primary">
              {{ $t('lux.common.bookNow') }}
              <i class="fas fa-arrow-right"></i>
            </NuxtLink>
            <NuxtLink :to="localePath('/contact')" class="lv-btn lv-btn--outline">
              {{ $t('lux.common.contact') }}
            </NuxtLink>
          </div>
        </div>
      </div>
    </section>

    <!-- VALUES -->
    <section class="lv-section lv-section--sand">
      <div class="lv-container">
        <div class="lv-head">
          <div>
            <span class="lv-eyebrow">{{ $t('lux.about.valuesKicker') }}</span>
            <h2 class="lv-h2 lv-head__title">{{ $t('lux.about.valuesTitle') }}</h2>
          </div>
          <div class="lv-head__aside">
            <p class="lv-lead">{{ $t('about.valuesText') }}</p>
          </div>
        </div>

        <div class="about__values">
          <article
            v-for="(value, index) in values"
            :key="value.title"
            class="value lv-card"
            data-reveal
            :style="{ '--reveal-delay': `${index * 0.08}s` }"
          >
            <div class="value__top">
              <span class="value__icon"><i :class="value.icon"></i></span>
              <span class="value__num">0{{ index + 1 }}</span>
            </div>
            <h3>{{ value.title }}</h3>
            <p>{{ value.text }}</p>
          </article>
        </div>
      </div>
    </section>

    <!-- STATS -->
    <section class="about__stats">
      <div class="lv-container about__stats-grid">
        <div v-for="(stat, index) in stats" :key="stat.label" data-reveal :style="{ '--reveal-delay': `${index * 0.08}s` }">
          <strong>{{ stat.value }}</strong>
          <span>{{ stat.label }}</span>
        </div>
      </div>
    </section>

    <!-- CLIENTS -->
    <section class="lv-section">
      <div class="lv-container about__clients">
        <div class="about__clients-media" data-reveal>
          <div class="lv-media about__clients-img">
            <img
              src="https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1200&q=82"
              alt="Événement à LaBertha Villa"
              loading="lazy"
            />
          </div>
          <div class="lv-media about__clients-img about__clients-img--small">
            <img
              src="https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=900&q=82"
              alt="Réception privée"
              loading="lazy"
            />
          </div>
        </div>

        <div class="about__clients-copy">
          <span class="lv-eyebrow" data-reveal>{{ $t('about.clients') }}</span>
          <h2 class="lv-h2" data-reveal style="--reveal-delay: 0.08s">{{ $t('lux.about.clientsTitle') }}</h2>
          <p class="lv-lead" data-reveal style="--reveal-delay: 0.14s">{{ $t('lux.about.clientsText') }}</p>

          <ul class="about__clients-list" data-reveal style="--reveal-delay: 0.2s">
            <li><i class="fas fa-check"></i>{{ $t('about.clientsItems.individuals') }}</li>
            <li><i class="fas fa-check"></i>{{ $t('about.clientsItems.businesses') }}</li>
            <li><i class="fas fa-check"></i>{{ $t('about.clientsItems.public') }}</li>
            <li><i class="fas fa-check"></i>{{ $t('about.clientsItems.travelers') }}</li>
          </ul>
        </div>
      </div>
    </section>

    <!-- CTA -->
    <section class="about__cta">
      <div class="lv-container about__cta-inner">
        <div data-reveal>
          <span class="lv-eyebrow">{{ $t('lux.about.kicker') }}</span>
          <h2 class="lv-h2 about__cta-title">{{ $t('lux.about.ctaTitle') }}</h2>
          <p>{{ $t('lux.about.ctaText') }}</p>
        </div>
        <div class="about__cta-actions" data-reveal style="--reveal-delay: 0.1s">
          <NuxtLink :to="localePath('/contact')" class="lv-btn lv-btn--gold">
            {{ $t('lux.common.contact') }}
            <i class="fas fa-arrow-right"></i>
          </NuxtLink>
          <NuxtLink :to="localePath('/gallery')" class="lv-btn lv-btn--outline">
            {{ $t('lux.common.viewGallery') }}
          </NuxtLink>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
const { t } = useI18n()
const localePath = useLocalePath()

const values = computed(() => [
  {
    icon: 'fas fa-eye',
    title: t('about.vision'),
    text: t('about.visionText')
  },
  {
    icon: 'fas fa-bullseye',
    title: t('about.mission'),
    text: t('about.missionText')
  },
  {
    icon: 'fas fa-handshake',
    title: t('about.values'),
    text: t('about.valuesText')
  }
])

const stats = computed(() => [
  { value: '12+', label: t('lux.about.stats.years') },
  { value: '3', label: t('lux.about.stats.spaces') },
  { value: '500', label: t('lux.about.stats.guests') },
  { value: '250+', label: t('lux.about.stats.events') }
])
</script>

<style scoped>
.about {
  background: var(--lv-cream);
}

/* Story ------------------------------------------------------------------ */
.about__story {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr);
  gap: clamp(2.5rem, 6vw, 6rem);
  align-items: center;
}

.about__media {
  position: relative;
  padding: 1.2rem 1.2rem 1.2rem 0;
}

.about__frame {
  position: absolute;
  inset: 0 0 0 1.2rem;
  border: 1px solid var(--lv-gold);
  border-radius: 220px 220px 24px 24px;
  opacity: 0.5;
  transform: translate(0, 0);
}

.about__img {
  position: relative;
  aspect-ratio: 4 / 4.8;
  border-radius: 220px 220px 24px 24px;
  z-index: 1;
}

.about__tag {
  position: absolute;
  right: 0;
  bottom: 0;
  z-index: 2;
  width: 112px;
  height: 112px;
  border-radius: 50%;
  background: var(--lv-ink);
  color: var(--lv-cream);
  display: grid;
  place-content: center;
  text-align: center;
  gap: 0.1rem;
  box-shadow: var(--lv-shadow);
}

.about__tag span {
  font-size: 0.54rem;
  font-weight: 800;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: rgba(250, 247, 241, 0.6);
}

.about__tag strong {
  font-family: var(--lv-serif);
  font-size: 1.6rem;
  font-weight: 500;
  line-height: 1;
}

.about__copy {
  display: grid;
  justify-items: start;
  gap: 1.2rem;
}

.about__text {
  color: var(--lv-muted);
  line-height: 1.85;
  max-width: 58ch;
}

.about__signature {
  display: flex;
  align-items: center;
  gap: 0.8rem;
  margin-top: 0.4rem;
}

.about__signature-line {
  width: 52px;
  height: 1px;
  background: var(--lv-gold);
}

.about__signature .lv-italic {
  font-size: 1.4rem;
  color: var(--lv-ink);
}

.about__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.7rem;
  margin-top: 0.6rem;
}

/* Values ----------------------------------------------------------------- */
.about__values {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1rem;
}

.value {
  display: grid;
  align-content: start;
  gap: 0.8rem;
  padding: 1.9rem 1.7rem;
  box-shadow: none;
  background: rgba(255, 255, 255, 0.72);
}

.value__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 0.4rem;
}

.value__icon {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--lv-ink);
  color: var(--lv-gold-light);
  font-size: 1rem;
}

.value__num {
  font-family: var(--lv-serif);
  font-size: 1.3rem;
  color: var(--lv-gold);
}

.value h3 {
  font-size: 1.65rem;
}

.value p {
  color: var(--lv-muted);
  font-size: 0.9rem;
  line-height: 1.8;
}

/* Stats ------------------------------------------------------------------ */
.about__stats {
  background: var(--lv-ink);
  color: var(--lv-cream);
  padding-block: clamp(2.5rem, 5vw, 4rem);
}

.about__stats-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 1.5rem;
}

.about__stats-grid div {
  display: grid;
  gap: 0.35rem;
  padding-left: 1.2rem;
  border-left: 1px solid rgba(250, 247, 241, 0.16);
}

.about__stats-grid strong {
  font-family: var(--lv-serif);
  font-size: clamp(2.2rem, 4vw, 3.4rem);
  font-weight: 500;
  line-height: 1;
  color: var(--lv-cream);
}

.about__stats-grid span {
  font-size: 0.65rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: rgba(250, 247, 241, 0.55);
}

/* Clients ---------------------------------------------------------------- */
.about__clients {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: clamp(2.5rem, 6vw, 6rem);
  align-items: center;
}

.about__clients-media {
  position: relative;
  padding-bottom: 3rem;
}

.about__clients-img {
  aspect-ratio: 5 / 4;
  border-radius: 24px;
}

.about__clients-img--small {
  position: absolute;
  right: -1.5rem;
  bottom: 0;
  width: 46%;
  aspect-ratio: 1 / 1;
  border: 8px solid var(--lv-cream);
  border-radius: 20px;
  box-shadow: var(--lv-shadow);
}

.about__clients-copy {
  display: grid;
  justify-items: start;
  gap: 1.2rem;
}

.about__clients-list {
  display: grid;
  gap: 0.85rem;
  width: 100%;
  margin-top: 0.4rem;
}

.about__clients-list li {
  display: flex;
  align-items: flex-start;
  gap: 0.8rem;
  padding-bottom: 0.85rem;
  border-bottom: 1px solid var(--lv-line);
  color: var(--lv-text);
  font-size: 0.92rem;
}

.about__clients-list i {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: rgba(180, 138, 82, 0.14);
  color: var(--lv-gold-dark);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 0.55rem;
  flex-shrink: 0;
  margin-top: 0.15rem;
}

/* CTA -------------------------------------------------------------------- */
.about__cta {
  background: var(--lv-cream-2);
  padding-block: clamp(3.5rem, 6vw, 5.5rem);
}

.about__cta-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 2rem;
  flex-wrap: wrap;
}

.about__cta-inner > div:first-child {
  display: grid;
  gap: 0.8rem;
  max-width: 640px;
}

.about__cta-title {
  font-size: clamp(1.9rem, 3.4vw, 2.9rem);
}

.about__cta-inner p {
  color: var(--lv-muted);
}

.about__cta-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.7rem;
}

/* Responsive ------------------------------------------------------------- */
@media (max-width: 960px) {
  .about__story,
  .about__clients {
    grid-template-columns: 1fr;
  }

  .about__media {
    max-width: 520px;
  }

  .about__values {
    grid-template-columns: 1fr;
  }

  .about__stats-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .about__clients-media {
    max-width: 620px;
  }
}

@media (max-width: 560px) {
  .about__stats-grid {
    grid-template-columns: 1fr;
  }

  .about__clients-img--small {
    right: 0;
    width: 52%;
  }
}
</style>
