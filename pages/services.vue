<template>
  <div class="services">
    <ReusablePageHeader />

    <!-- INTRO -->
    <section class="lv-section services__intro">
      <div class="lv-container services__intro-grid">
        <div data-reveal>
          <span class="lv-eyebrow">{{ $t('lux.services.kicker') }}</span>
          <h2 class="lv-h2 services__intro-title">{{ $t('services.title') }}</h2>
        </div>
        <div class="services__intro-copy" data-reveal style="--reveal-delay: 0.1s">
          <p class="lv-lead">{{ $t('lux.services.intro') }}</p>
          <div class="services__intro-actions">
            <NuxtLink :to="localePath('/book')" class="lv-btn lv-btn--primary">
              {{ $t('services.reserveRoom') }}
              <i class="fas fa-arrow-right"></i>
            </NuxtLink>
            <NuxtLink :to="localePath('/package')" class="lv-btn lv-btn--outline">
              {{ $t('services.viewPackages') }}
            </NuxtLink>
          </div>
        </div>
      </div>
    </section>

    <!-- SERVICE ROWS -->
    <section class="services__list">
      <div class="lv-container">
        <article
          v-for="(service, index) in services"
          :key="service.key"
          class="service-row"
          :class="{ 'service-row--reverse': index % 2 === 1 }"
          data-reveal
        >
          <div class="service-row__media lv-media">
            <img :src="service.image" :alt="service.title" loading="lazy" />
            <span class="service-row__num">0{{ index + 1 }}</span>
          </div>

          <div class="service-row__copy">
            <span class="service-row__icon"><i :class="service.icon"></i></span>
            <h3>{{ service.title }}</h3>
            <p>{{ service.text }}</p>
            <span class="service-row__meta">{{ $t('lux.services.idealFor') }} · {{ service.idealFor }}</span>
            <NuxtLink :to="localePath(service.to)" class="lv-link">
              {{ $t('lux.common.discover') }}
              <i class="fas fa-arrow-right"></i>
            </NuxtLink>
          </div>
        </article>
      </div>
    </section>

    <!-- PROCESS -->
    <section class="lv-section lv-section--dark">
      <div class="lv-container">
        <div class="lv-head">
          <div>
            <span class="lv-eyebrow">{{ $t('lux.services.processKicker') }}</span>
            <h2 class="lv-h2 lv-head__title">{{ $t('lux.services.processTitle') }}</h2>
          </div>
          <div class="lv-head__aside">
            <p class="lv-lead">{{ $t('services.intro') }}</p>
          </div>
        </div>

        <div class="process">
          <article
            v-for="(step, index) in process"
            :key="step.title"
            class="process__step"
            data-reveal
            :style="{ '--reveal-delay': `${index * 0.08}s` }"
          >
            <span class="process__num">0{{ index + 1 }}</span>
            <h3>{{ step.title }}</h3>
            <p>{{ step.text }}</p>
          </article>
        </div>
      </div>
    </section>

    <!-- CTA -->
    <section class="services__cta">
      <div class="lv-container services__cta-inner" data-reveal>
        <div>
          <span class="lv-eyebrow">{{ $t('services.ctaTitle') }}</span>
          <h2 class="lv-h2 services__cta-title">{{ $t('lux.services.ctaTitle') }}</h2>
          <p>{{ $t('lux.services.ctaText') }}</p>
        </div>
        <div class="services__cta-actions">
          <NuxtLink :to="localePath('/contact')" class="lv-btn lv-btn--gold">
            {{ $t('services.contactUs') }}
            <i class="fas fa-arrow-right"></i>
          </NuxtLink>
          <NuxtLink :to="localePath('/book')" class="lv-btn lv-btn--ghost">
            {{ $t('services.reserve') }}
          </NuxtLink>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
const { t } = useI18n()
const localePath = useLocalePath()

const services = computed(() => [
  {
    key: 'lodging',
    icon: 'fas fa-bed',
    title: t('services.lodgingTitle'),
    text: t('services.lodgingText'),
    idealFor: t('lux.home.exp.stayTitle'),
    image: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1200&q=82',
    to: '/hotel'
  },
  {
    key: 'hall',
    icon: 'fas fa-building-columns',
    title: t('services.hallTitle'),
    text: t('services.hallText'),
    idealFor: t('lux.home.exp.hallsTitle'),
    image: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=82',
    to: '/book'
  },
  {
    key: 'catering',
    icon: 'fas fa-utensils',
    title: t('services.cateringTitle'),
    text: t('services.cateringText'),
    idealFor: t('lux.home.exp.diningTitle'),
    image: 'https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1200&q=82',
    to: '/package'
  },
  {
    key: 'outdoor',
    icon: 'fas fa-tree',
    title: t('services.outdoorTitle'),
    text: t('services.outdoorText'),
    idealFor: t('lux.home.exp.outdoorTitle'),
    image: 'https://images.unsplash.com/photo-1478146059778-26028b07395a?auto=format&fit=crop&w=1200&q=82',
    to: '/gallery'
  },
  {
    key: 'security',
    icon: 'fas fa-shield-halved',
    title: t('services.securityTitle'),
    text: t('services.securityText'),
    idealFor: t('lux.home.stats.service'),
    image: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=82',
    to: '/contact'
  },
  {
    key: 'partnerships',
    icon: 'fas fa-handshake',
    title: t('services.partnershipsTitle'),
    text: t('services.partnershipsText'),
    idealFor: t('about.clientsItems.businesses'),
    image: 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1200&q=82',
    to: '/contact'
  }
])

const process = computed(() => [
  { title: t('lux.services.steps.oneTitle'), text: t('lux.services.steps.oneText') },
  { title: t('lux.services.steps.twoTitle'), text: t('lux.services.steps.twoText') },
  { title: t('lux.services.steps.threeTitle'), text: t('lux.services.steps.threeText') },
  { title: t('lux.services.steps.fourTitle'), text: t('lux.services.steps.fourText') }
])
</script>

<style scoped>
.services {
  background: var(--lv-cream);
}

/* Intro ------------------------------------------------------------------ */
.services__intro {
  padding-bottom: clamp(1rem, 2vw, 2rem);
}

.services__intro-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 0.9fr);
  gap: clamp(2rem, 5vw, 5rem);
  align-items: end;
}

.services__intro-title {
  margin-top: 1rem;
  max-width: 18ch;
}

.services__intro-copy {
  display: grid;
  gap: 1.5rem;
}

.services__intro-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.7rem;
}

/* Rows ------------------------------------------------------------------- */
.services__list {
  padding-bottom: clamp(3rem, 6vw, 5rem);
}

.service-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 0.85fr);
  gap: clamp(2rem, 5vw, 5rem);
  align-items: center;
  padding: clamp(1.6rem, 3vw, 2.4rem) 0;
  border-top: 1px solid var(--lv-line);
}

.service-row:last-child {
  border-bottom: 1px solid var(--lv-line);
}

.service-row--reverse .service-row__media {
  order: 2;
}

.service-row__media {
  position: relative;
  aspect-ratio: 16 / 10;
  border-radius: 20px;
}

.service-row__num {
  position: absolute;
  top: 1rem;
  left: 1rem;
  padding: 0.35rem 0.65rem;
  border-radius: 999px;
  background: rgba(250, 247, 241, 0.92);
  color: var(--lv-ink);
  font-size: 0.6rem;
  font-weight: 800;
  letter-spacing: 0.14em;
}

.service-row__copy {
  display: grid;
  justify-items: start;
  gap: 0.8rem;
  max-width: 50ch;
}

.service-row__icon {
  width: 46px;
  height: 46px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--lv-cream-2);
  color: var(--lv-gold-dark);
  font-size: 0.95rem;
  margin-bottom: 0.2rem;
}

.service-row__copy h3 {
  font-size: clamp(1.8rem, 3vw, 2.5rem);
  line-height: 1.05;
}

.service-row__copy p {
  color: var(--lv-muted);
  line-height: 1.85;
}

.service-row__meta {
  font-size: 0.64rem;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--lv-gold-dark);
}

/* Process ---------------------------------------------------------------- */
.process {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0;
  border-top: 1px solid rgba(250, 247, 241, 0.14);
}

.process__step {
  display: grid;
  align-content: start;
  gap: 0.7rem;
  padding: 2rem 1.6rem 0 0;
  border-right: 1px solid rgba(250, 247, 241, 0.14);
}

.process__step:last-child {
  border-right: 0;
}

.process__step + .process__step {
  padding-left: 1.6rem;
}

.process__num {
  font-family: var(--lv-serif);
  font-size: 1.5rem;
  color: var(--lv-gold-light);
}

.process__step h3 {
  font-size: 1.55rem;
}

.process__step p {
  font-size: 0.88rem;
  line-height: 1.75;
  color: rgba(250, 247, 241, 0.62);
}

/* CTA -------------------------------------------------------------------- */
.services__cta {
  position: relative;
  padding-block: clamp(4rem, 7vw, 6.5rem);
  background:
    linear-gradient(90deg, rgba(10, 18, 15, 0.88), rgba(10, 18, 15, 0.68)),
    url('https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=2000&q=85') center / cover;
  color: var(--lv-cream);
}

.services__cta-inner {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 2rem;
  flex-wrap: wrap;
}

.services__cta-inner > div:first-child {
  display: grid;
  gap: 0.8rem;
  max-width: 640px;
}

.services__cta-inner .lv-eyebrow {
  color: var(--lv-gold-light);
}

.services__cta-title {
  color: var(--lv-cream);
  font-size: clamp(2rem, 3.8vw, 3.2rem);
}

.services__cta-inner p {
  color: rgba(250, 247, 241, 0.72);
  line-height: 1.8;
}

.services__cta-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.7rem;
}

/* Responsive ------------------------------------------------------------- */
@media (max-width: 1000px) {
  .process {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .process__step {
    border-right: 0;
    border-bottom: 1px solid rgba(250, 247, 241, 0.14);
    padding: 1.6rem 0;
  }

  .process__step + .process__step {
    padding-left: 0;
  }
}

@media (max-width: 900px) {
  .services__intro-grid,
  .service-row {
    grid-template-columns: 1fr;
  }

  .service-row--reverse .service-row__media {
    order: 0;
  }

  .service-row__copy {
    max-width: none;
  }
}

@media (max-width: 560px) {
  .process {
    grid-template-columns: 1fr;
  }
}
</style>
