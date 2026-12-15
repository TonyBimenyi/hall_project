<template>
  <div class="resto">
    <ReusablePageHeader
      :kicker="$t('lux.restaurant.kicker')"
      :heading="$t('lux.restaurant.title')"
      :text="$t('lux.restaurant.intro')"
      image="https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=2000&q=82"
    />

    <!-- STORY -->
    <section class="lv-section">
      <div class="lv-container resto__story">
        <div class="resto__story-media" data-reveal>
          <div class="lv-media">
            <img
              src="https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1400&q=82"
              :alt="$t('lux.restaurant.altTable')"
              loading="lazy"
            />
          </div>
          <div class="resto__hours">
            <span class="lv-eyebrow">{{ $t('lux.restaurant.hoursTitle') }}</span>
            <strong>{{ $t('lux.restaurant.hoursValue') }}</strong>
            <p>{{ $t('lux.restaurant.hoursNote') }}</p>
          </div>
        </div>

        <div class="resto__story-copy" data-reveal style="--reveal-delay: 0.1s">
          <span class="lv-eyebrow">{{ $t('lux.restaurant.storyKicker') }}</span>
          <h2 class="lv-h2">{{ $t('lux.restaurant.storyTitle') }}</h2>
          <p class="lv-lead">{{ $t('lux.restaurant.storyText') }}</p>
          <p>{{ $t('lux.restaurant.storyText2') }}</p>
        </div>
      </div>
    </section>

    <!-- EXPERIENCE -->
    <section class="lv-section lv-section--sand">
      <div class="lv-container">
        <div class="lv-head">
          <div>
            <span class="lv-eyebrow">{{ $t('lux.restaurant.experienceKicker') }}</span>
            <h2 class="lv-h2 lv-head__title">{{ $t('lux.restaurant.experienceTitle') }}</h2>
          </div>
        </div>

        <div class="resto__grid">
          <article
            v-for="(card, index) in experiences"
            :key="card.title"
            class="resto__card"
            data-reveal
            :style="{ '--reveal-delay': `${index * 0.06}s` }"
          >
            <span class="resto__card-icon"><i :class="card.icon"></i></span>
            <h3>{{ card.title }}</h3>
            <p>{{ card.text }}</p>
          </article>
        </div>
      </div>
    </section>

    <!-- MENU -->
    <section class="lv-section">
      <div class="lv-container">
        <div class="lv-head">
          <div>
            <span class="lv-eyebrow">{{ $t('lux.restaurant.menuKicker') }}</span>
            <h2 class="lv-h2 lv-head__title">{{ $t('lux.restaurant.menuTitle') }}</h2>
          </div>
          <div class="lv-head__aside">
            <p class="lv-lead">{{ $t('lux.restaurant.menuText') }}</p>
          </div>
        </div>

        <div class="resto__menu">
          <div
            v-for="(item, index) in menu"
            :key="item.title"
            class="resto__menu-item"
            data-reveal
            :style="{ '--reveal-delay': `${index * 0.05}s` }"
          >
            <span class="resto__menu-num">0{{ index + 1 }}</span>
            <div>
              <h3>{{ item.title }}</h3>
              <p>{{ item.text }}</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- EVENTS -->
    <section class="resto__events">
      <div class="lv-container resto__events-inner">
        <div class="resto__events-copy" data-reveal>
          <span class="lv-eyebrow">{{ $t('lux.restaurant.eventsKicker') }}</span>
          <h2 class="lv-h2 resto__events-title">{{ $t('lux.restaurant.eventsTitle') }}</h2>
          <p>{{ $t('lux.restaurant.eventsText') }}</p>
          <div class="resto__events-actions">
            <NuxtLink :to="localePath('/contact')" class="lv-btn lv-btn--gold">
              {{ $t('lux.common.contact') }}
              <i class="fas fa-arrow-right"></i>
            </NuxtLink>
            <NuxtLink :to="localePath('/book')" class="lv-btn lv-btn--ghost">
              {{ $t('lux.common.bookNow') }}
            </NuxtLink>
          </div>
        </div>
        <div class="resto__events-media lv-media" data-reveal style="--reveal-delay: 0.1s">
          <img
            src="https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=1400&q=82"
            :alt="$t('lux.restaurant.altDish')"
            loading="lazy"
          />
        </div>
      </div>
    </section>

    <!-- CTA -->
    <section class="lv-section resto__cta">
      <div class="lv-container resto__cta-inner" data-reveal>
        <div>
          <span class="lv-eyebrow">{{ $t('lux.restaurant.kicker') }}</span>
          <h2 class="lv-h2 resto__cta-title">{{ $t('lux.restaurant.ctaTitle') }}</h2>
          <p>{{ $t('lux.restaurant.ctaText') }}</p>
        </div>
        <div class="resto__cta-actions">
          <NuxtLink :to="localePath('/book')" class="lv-btn lv-btn--primary">
            {{ $t('lux.common.bookNow') }}
            <i class="fas fa-arrow-right"></i>
          </NuxtLink>
          <NuxtLink :to="localePath('/contact')" class="lv-btn lv-btn--outline">
            {{ $t('lux.common.contact') }}
          </NuxtLink>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
const { t } = useI18n()
const localePath = useLocalePath()

const experiences = computed(() => [
  { icon: 'fas fa-utensils', title: t('lux.restaurant.exp.tableTitle'), text: t('lux.restaurant.exp.tableText') },
  { icon: 'fas fa-champagne-glasses', title: t('lux.restaurant.exp.buffetTitle'), text: t('lux.restaurant.exp.buffetText') },
  { icon: 'fas fa-sun', title: t('lux.restaurant.exp.terraceTitle'), text: t('lux.restaurant.exp.terraceText') },
  { icon: 'fas fa-key', title: t('lux.restaurant.exp.privateTitle'), text: t('lux.restaurant.exp.privateText') }
])

const menu = computed(() => [
  { title: t('lux.restaurant.menu.startersTitle'), text: t('lux.restaurant.menu.startersText') },
  { title: t('lux.restaurant.menu.mainsTitle'), text: t('lux.restaurant.menu.mainsText') },
  { title: t('lux.restaurant.menu.dessertsTitle'), text: t('lux.restaurant.menu.dessertsText') },
  { title: t('lux.restaurant.menu.drinksTitle'), text: t('lux.restaurant.menu.drinksText') }
])
</script>

<style scoped>
.resto {
  background: var(--lv-cream);
}

/* Story ------------------------------------------------------------------- */
.resto__story {
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
  gap: clamp(2rem, 5vw, 4.5rem);
  align-items: center;
}

.resto__story-media {
  position: relative;
}

.resto__story-media .lv-media {
  aspect-ratio: 4 / 5;
  border-radius: 26px;
}

.resto__story-media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.resto__hours {
  position: absolute;
  right: -14px;
  bottom: 26px;
  display: grid;
  gap: 0.35rem;
  max-width: 260px;
  padding: 1.25rem 1.4rem;
  border-radius: 18px;
  background: var(--lv-ink);
  color: var(--lv-cream);
  box-shadow: var(--lv-shadow);
}

.resto__hours .lv-eyebrow {
  color: var(--lv-gold-light);
}

.resto__hours strong {
  font-family: var(--lv-serif);
  font-size: 1.35rem;
  font-weight: 600;
  line-height: 1.1;
}

.resto__hours p {
  font-size: 0.72rem;
  color: rgba(250, 247, 241, 0.66);
}

.resto__story-copy {
  display: grid;
  gap: 1rem;
  justify-items: start;
}

.resto__story-copy p:not(.lv-lead) {
  color: var(--lv-muted);
  line-height: 1.8;
}

/* Experience -------------------------------------------------------------- */
.resto__grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 1rem;
}

.resto__card {
  display: grid;
  align-content: start;
  gap: 0.75rem;
  padding: 1.6rem 1.4rem;
  background: #fff;
  border: 1px solid var(--lv-line-soft);
  border-radius: 20px;
  transition: transform 0.45s var(--lv-ease), box-shadow 0.45s var(--lv-ease);
}

.resto__card:hover {
  transform: translateY(-4px);
  box-shadow: var(--lv-shadow);
}

.resto__card-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 46px;
  height: 46px;
  border-radius: 14px;
  background: var(--lv-cream-2);
  color: var(--lv-gold-dark);
  font-size: 1rem;
}

.resto__card h3 {
  font-size: 1.5rem;
  line-height: 1.1;
}

.resto__card p {
  font-size: 0.85rem;
  line-height: 1.7;
  color: var(--lv-muted);
}

/* Menu -------------------------------------------------------------------- */
.resto__menu {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0;
  border-top: 1px solid var(--lv-line);
}

.resto__menu-item {
  display: flex;
  gap: 1.25rem;
  padding: 1.7rem 1.5rem 1.7rem 0;
  border-bottom: 1px solid var(--lv-line);
}

.resto__menu-item:nth-child(odd) {
  border-right: 1px solid var(--lv-line);
}

.resto__menu-item:nth-child(even) {
  padding-left: 1.5rem;
}

.resto__menu-num {
  font-family: var(--lv-serif);
  font-size: 1.05rem;
  color: var(--lv-gold);
  line-height: 1.4;
}

.resto__menu-item h3 {
  font-size: 1.5rem;
  line-height: 1.1;
  margin-bottom: 0.35rem;
}

.resto__menu-item p {
  font-size: 0.86rem;
  line-height: 1.7;
  color: var(--lv-muted);
}

/* Events ------------------------------------------------------------------ */
.resto__events {
  padding-block: clamp(4rem, 7vw, 6rem);
  background: var(--lv-ink);
  color: rgba(250, 247, 241, 0.74);
}

.resto__events-inner {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 0.9fr);
  gap: clamp(2rem, 5vw, 4rem);
  align-items: center;
}

.resto__events-copy {
  display: grid;
  gap: 1rem;
  justify-items: start;
}

.resto__events .lv-eyebrow {
  color: var(--lv-gold-light);
}

.resto__events-title {
  color: var(--lv-cream);
  font-size: clamp(2rem, 4vw, 3.2rem);
}

.resto__events-copy p {
  max-width: 52ch;
  color: rgba(250, 247, 241, 0.68);
  line-height: 1.8;
}

.resto__events-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.7rem;
  margin-top: 0.5rem;
}

.resto__events-media {
  aspect-ratio: 5 / 4;
  border-radius: 24px;
}

.resto__events-media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* CTA --------------------------------------------------------------------- */
.resto__cta-inner {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 2rem;
  flex-wrap: wrap;
  padding: clamp(2rem, 4vw, 3rem);
  border-radius: 26px;
  background: var(--lv-cream-2);
  border: 1px solid var(--lv-line);
}

.resto__cta-inner > div:first-child {
  display: grid;
  gap: 0.7rem;
  max-width: 620px;
}

.resto__cta-title {
  font-size: clamp(1.9rem, 3.4vw, 2.8rem);
}

.resto__cta-inner p {
  color: var(--lv-muted);
}

.resto__cta-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.7rem;
}

/* Responsive -------------------------------------------------------------- */
@media (max-width: 1080px) {
  .resto__story {
    grid-template-columns: 1fr;
  }

  .resto__story-media .lv-media {
    aspect-ratio: 16 / 10;
  }

  .resto__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .resto__events-inner {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 720px) {
  .resto__hours {
    right: 12px;
    bottom: 12px;
    left: 12px;
    max-width: none;
  }

  .resto__grid {
    grid-template-columns: 1fr;
  }

  .resto__menu {
    grid-template-columns: 1fr;
  }

  .resto__menu-item,
  .resto__menu-item:nth-child(even) {
    padding: 1.4rem 0;
    border-right: 0;
  }
}
</style>
