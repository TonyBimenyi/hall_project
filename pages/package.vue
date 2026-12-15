<template>
  <div class="packages">
    <ReusablePageHeader />

    <!-- INTRO -->
    <section class="lv-section">
      <div class="lv-container packages__intro">
        <div class="packages__intro-copy">
          <span class="lv-eyebrow" data-reveal>{{ $t('lux.package.kicker') }}</span>
          <h2 class="lv-h2" data-reveal style="--reveal-delay: 0.08s">{{ $t('lux.package.title') }}</h2>
          <p class="lv-lead" data-reveal style="--reveal-delay: 0.14s">{{ $t('lux.package.intro') }}</p>
        </div>

        <div class="packages__meta" data-reveal style="--reveal-delay: 0.2s">
          <div v-for="meta in meta" :key="meta.label" class="packages__meta-item">
            <span>{{ meta.label }}</span>
            <strong>{{ meta.value }}</strong>
          </div>
        </div>
      </div>
    </section>

    <!-- CARDS -->
    <section class="packages__cards-section">
      <div class="lv-container">
        <div class="packages__grid">
          <article
            v-for="(pack, index) in packages"
            :key="pack.key"
            class="pack"
            :class="{ 'pack--featured': pack.featured }"
            data-reveal
            :style="{ '--reveal-delay': `${index * 0.08}s` }"
          >
            <span v-if="pack.featured" class="pack__badge">{{ pack.tag }}</span>

            <header class="pack__head">
              <span class="pack__index">0{{ index + 1 }}</span>
              <h3>{{ pack.name }}</h3>
              <p>{{ pack.desc }}</p>
            </header>

            <div class="pack__divider"></div>
            <span class="pack__label">{{ $t('lux.package.includes') }}</span>

            <ul class="pack__list">
              <li v-for="item in pack.items" :key="item">
                <i class="fas fa-check"></i>
                <span>{{ item }}</span>
              </li>
            </ul>

            <NuxtLink :to="localePath(pack.to)" class="pack__action" :class="{ 'pack__action--solid': pack.featured }">
              {{ pack.action }}
              <i class="fas fa-arrow-right"></i>
            </NuxtLink>
          </article>
        </div>
      </div>
    </section>

    <!-- ADDONS -->
    <section class="lv-section lv-section--sand">
      <div class="lv-container">
        <div class="lv-head">
          <div>
            <span class="lv-eyebrow">{{ $t('lux.package.kicker') }}</span>
            <h2 class="lv-h2 lv-head__title">{{ $t('lux.package.addonsTitle') }}</h2>
          </div>
          <div class="lv-head__aside">
            <p class="lv-lead">{{ $t('lux.package.addonsText') }}</p>
          </div>
        </div>

        <div class="addons">
          <article
            v-for="(addon, index) in addons"
            :key="addon.title"
            class="addon"
            data-reveal
            :style="{ '--reveal-delay': `${index * 0.06}s` }"
          >
            <i :class="addon.icon"></i>
            <span>{{ addon.title }}</span>
          </article>
        </div>

        <div class="packages__note" data-reveal>
          <i class="fas fa-circle-info"></i>
          <p>{{ $t('package.page.intro') }}</p>
        </div>
      </div>
    </section>

    <!-- CTA -->
    <section class="packages__cta">
      <div class="lv-container packages__cta-inner" data-reveal>
        <div>
          <span class="lv-eyebrow">{{ $t('lux.package.kicker') }}</span>
          <h2 class="lv-h2 packages__cta-title">{{ $t('lux.package.ctaTitle') }}</h2>
          <p>{{ $t('lux.package.ctaText') }}</p>
        </div>
        <div class="packages__cta-actions">
          <NuxtLink :to="localePath('/contact')" class="lv-btn lv-btn--gold">
            {{ $t('package.page.cards.premium.action') }}
            <i class="fas fa-arrow-right"></i>
          </NuxtLink>
          <NuxtLink :to="localePath('/gallery')" class="lv-btn lv-btn--ghost">
            {{ $t('package.viewGallery') }}
          </NuxtLink>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
const { t } = useI18n()
const localePath = useLocalePath()

const meta = computed(() => [
  { label: t('package.page.meta.booking'), value: t('package.page.meta.bookingValue') },
  { label: t('package.page.meta.confirmation'), value: t('package.page.meta.confirmationValue') },
  { label: t('package.page.meta.support'), value: t('package.page.meta.supportValue') }
])

const packages = computed(() => [
  {
    key: 'essential',
    name: t('package.page.cards.essential.name'),
    desc: t('package.page.cards.essential.desc'),
    tag: t('package.popular'),
    items: [
      t('package.page.cards.essential.items.i1'),
      t('package.page.cards.essential.items.i2'),
      t('package.page.cards.essential.items.i3'),
      t('package.page.cards.essential.items.i4')
    ],
    action: t('package.page.cards.essential.action'),
    to: '/book',
    featured: false
  },
  {
    key: 'premium',
    name: t('package.page.cards.premium.name'),
    desc: t('package.page.cards.premium.desc'),
    tag: t('package.recommended'),
    items: [
      t('package.page.cards.premium.items.i1'),
      t('package.page.cards.premium.items.i2'),
      t('package.page.cards.premium.items.i3'),
      t('package.page.cards.premium.items.i4')
    ],
    action: t('package.page.cards.premium.action'),
    to: '/contact',
    featured: true
  },
  {
    key: 'signature',
    name: t('package.page.cards.signature.name'),
    desc: t('package.page.cards.signature.desc'),
    tag: t('package.custom'),
    items: [
      t('package.page.cards.signature.items.i1'),
      t('package.page.cards.signature.items.i2'),
      t('package.page.cards.signature.items.i3'),
      t('package.page.cards.signature.items.i4')
    ],
    action: t('package.page.cards.signature.action'),
    to: '/contact',
    featured: false
  }
])

const addons = computed(() => [
  { icon: 'fas fa-seedling', title: t('lux.package.addons.decor') },
  { icon: 'fas fa-music', title: t('lux.package.addons.sound') },
  { icon: 'fas fa-utensils', title: t('lux.package.addons.catering') },
  { icon: 'fas fa-camera', title: t('lux.package.addons.photo') },
  { icon: 'fas fa-clipboard-check', title: t('lux.package.addons.coordination') },
  { icon: 'fas fa-table-cells-large', title: t('lux.package.addons.layout') }
])
</script>

<style scoped>
.packages {
  background: var(--lv-cream);
}

/* Intro ------------------------------------------------------------------ */
.packages__intro {
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr);
  gap: clamp(2rem, 5vw, 5rem);
  align-items: end;
}

.packages__intro-copy {
  display: grid;
  justify-items: start;
  gap: 1.1rem;
}

.packages__meta {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1rem;
  padding: 1.4rem 1.6rem;
  border-radius: 18px;
  background: var(--lv-cream-2);
  border: 1px solid var(--lv-line-soft);
}

.packages__meta-item {
  display: grid;
  gap: 0.3rem;
}

.packages__meta-item span {
  font-size: 0.58rem;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--lv-muted);
}

.packages__meta-item strong {
  font-family: var(--lv-serif);
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--lv-ink);
}

/* Cards ------------------------------------------------------------------ */
.packages__cards-section {
  padding-bottom: clamp(4rem, 8vw, 7rem);
}

.packages__grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1rem;
  align-items: stretch;
}

.pack {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
  padding: 2.1rem 1.8rem;
  border-radius: 22px;
  background: #fff;
  border: 1px solid var(--lv-line-soft);
  box-shadow: var(--lv-shadow-soft);
  transition: transform 0.45s var(--lv-ease), box-shadow 0.45s var(--lv-ease);
}

.pack:hover {
  transform: translateY(-5px);
  box-shadow: var(--lv-shadow);
}

.pack--featured {
  background: var(--lv-ink);
  border-color: var(--lv-ink);
  color: rgba(250, 247, 241, 0.72);
  box-shadow: 0 40px 90px -50px rgba(20, 33, 28, 0.75);
}

.pack__badge {
  position: absolute;
  top: -0.85rem;
  left: 50%;
  transform: translateX(-50%);
  padding: 0.4rem 0.9rem;
  border-radius: 999px;
  background: var(--lv-gold);
  color: #fff;
  font-size: 0.58rem;
  font-weight: 800;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  white-space: nowrap;
}

.pack__head {
  display: grid;
  gap: 0.35rem;
}

.pack__index {
  font-size: 0.6rem;
  font-weight: 800;
  letter-spacing: 0.18em;
  color: var(--lv-gold);
}

.pack__head h3 {
  font-size: 2.1rem;
  line-height: 1;
}

.pack--featured .pack__head h3 {
  color: var(--lv-cream);
}

.pack__head p {
  color: var(--lv-muted);
  font-size: 0.88rem;
  line-height: 1.7;
}

.pack--featured .pack__head p {
  color: rgba(250, 247, 241, 0.62);
}

.pack__divider {
  height: 1px;
  background: var(--lv-line);
  margin: 0.4rem 0;
}

.pack--featured .pack__divider {
  background: rgba(250, 247, 241, 0.14);
}

.pack__label {
  font-size: 0.58rem;
  font-weight: 800;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--lv-muted);
}

.pack--featured .pack__label {
  color: var(--lv-gold-light);
}

.pack__list {
  display: grid;
  gap: 0.7rem;
  margin-bottom: 1rem;
}

.pack__list li {
  display: flex;
  align-items: flex-start;
  gap: 0.65rem;
  font-size: 0.88rem;
  line-height: 1.55;
  color: var(--lv-text);
}

.pack--featured .pack__list li {
  color: rgba(250, 247, 241, 0.78);
}

.pack__list i {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: rgba(180, 138, 82, 0.14);
  color: var(--lv-gold-dark);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 0.5rem;
  flex-shrink: 0;
  margin-top: 0.15rem;
}

.pack--featured .pack__list i {
  background: rgba(250, 247, 241, 0.1);
  color: var(--lv-gold-light);
}

.pack__action {
  margin-top: auto;
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.6rem;
  padding: 0.95rem 1.2rem;
  border-radius: 999px;
  border: 1px solid var(--lv-line);
  color: var(--lv-ink);
  font-size: 0.66rem;
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  transition: background 0.3s ease, color 0.3s ease, border-color 0.3s ease;
}

.pack__action i {
  font-size: 0.6rem;
  transition: transform 0.35s var(--lv-ease);
}

.pack__action:hover {
  background: var(--lv-ink);
  border-color: var(--lv-ink);
  color: var(--lv-cream);
}

.pack__action:hover i {
  transform: translateX(3px);
}

.pack__action--solid {
  background: var(--lv-gold);
  border-color: var(--lv-gold);
  color: #fff;
}

.pack__action--solid:hover {
  background: var(--lv-gold-dark);
  border-color: var(--lv-gold-dark);
  color: #fff;
}

/* Addons ----------------------------------------------------------------- */
.addons {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.8rem;
}

.addon {
  display: flex;
  align-items: center;
  gap: 0.9rem;
  padding: 1.2rem 1.3rem;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.72);
  border: 1px solid var(--lv-line-soft);
  color: var(--lv-text);
  font-size: 0.86rem;
  font-weight: 700;
  transition: background 0.3s ease, transform 0.35s var(--lv-ease);
}

.addon:hover {
  background: #fff;
  transform: translateY(-3px);
}

.addon i {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--lv-ink);
  color: var(--lv-gold-light);
  font-size: 0.8rem;
  flex-shrink: 0;
}

.packages__note {
  display: flex;
  align-items: flex-start;
  gap: 0.7rem;
  margin-top: 1.6rem;
  color: var(--lv-muted);
  font-size: 0.82rem;
  line-height: 1.7;
}

.packages__note i {
  color: var(--lv-gold-dark);
  margin-top: 0.2rem;
}

/* CTA -------------------------------------------------------------------- */
.packages__cta {
  padding-block: clamp(4rem, 7vw, 6rem);
  background:
    linear-gradient(90deg, rgba(10, 18, 15, 0.9), rgba(10, 18, 15, 0.7)),
    url('https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=2000&q=85') center / cover;
  color: var(--lv-cream);
}

.packages__cta-inner {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 2rem;
  flex-wrap: wrap;
}

.packages__cta-inner > div:first-child {
  display: grid;
  gap: 0.8rem;
  max-width: 620px;
}

.packages__cta-inner .lv-eyebrow {
  color: var(--lv-gold-light);
}

.packages__cta-title {
  color: var(--lv-cream);
  font-size: clamp(2rem, 3.8vw, 3.2rem);
}

.packages__cta-inner p {
  color: rgba(250, 247, 241, 0.72);
  line-height: 1.8;
}

.packages__cta-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.7rem;
}

/* Responsive ------------------------------------------------------------- */
@media (max-width: 1000px) {
  .packages__grid {
    grid-template-columns: 1fr;
    max-width: 560px;
    margin-inline: auto;
  }

  .pack--featured {
    order: -1;
  }
}

@media (max-width: 900px) {
  .packages__intro {
    grid-template-columns: 1fr;
    align-items: start;
  }

  .addons {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 560px) {
  .packages__meta {
    grid-template-columns: 1fr;
  }

  .addons {
    grid-template-columns: 1fr;
  }
}
</style>
