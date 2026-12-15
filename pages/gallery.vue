<template>
  <div class="gallery">
    <ReusablePageHeader />

    <section class="lv-section">
      <div class="lv-container">
        <div class="gallery__bar" data-reveal>
          <div class="gallery__filters" role="tablist" :aria-label="$t('lux.gallery.kicker')">
            <button
              v-for="filter in filters"
              :key="filter.value"
              type="button"
              role="tab"
              class="gallery__filter"
              :class="{ 'is-active': activeFilter === filter.value }"
              :aria-selected="activeFilter === filter.value"
              @click="activeFilter = filter.value"
            >
              {{ filter.label }}
            </button>
          </div>
          <span class="gallery__count">{{ filteredImages.length }} {{ $t('lux.common.seeDetails') }}</span>
        </div>

        <p class="gallery__intro lv-lead" data-reveal>{{ $t('lux.gallery.intro') }}</p>

        <TransitionGroup name="gallery" tag="div" class="gallery__grid">
          <button
            v-for="(image, index) in filteredImages"
            :key="image.src"
            type="button"
            class="gallery__tile"
            :class="{ 'gallery__tile--tall': image.tall }"
            :aria-label="`${image.alt} — ${$t('lux.common.seeDetails')}`"
            @click="openLightbox(index)"
          >
            <img :src="image.src" :alt="image.alt" loading="lazy" />
            <span class="gallery__overlay">
              <span class="gallery__caption">
                <small>{{ image.categoryLabel }}</small>
                <strong>{{ image.alt }}</strong>
              </span>
              <span class="gallery__zoom"><i class="fas fa-expand"></i></span>
            </span>
          </button>
        </TransitionGroup>
      </div>
    </section>

    <section class="gallery__cta">
      <div class="lv-container gallery__cta-inner" data-reveal>
        <div>
          <span class="lv-eyebrow">{{ $t('lux.gallery.kicker') }}</span>
          <h2 class="lv-h2 gallery__cta-title">{{ $t('lux.gallery.ctaTitle') }}</h2>
          <p>{{ $t('lux.gallery.ctaText') }}</p>
        </div>
        <div class="gallery__cta-actions">
          <NuxtLink :to="localePath('/contact')" class="lv-btn lv-btn--gold">
            {{ $t('lux.common.contact') }}
            <i class="fas fa-arrow-right"></i>
          </NuxtLink>
          <NuxtLink :to="localePath('/book')" class="lv-btn lv-btn--ghost">
            {{ $t('lux.common.bookNow') }}
          </NuxtLink>
        </div>
      </div>
    </section>

    <!-- LIGHTBOX -->
    <Teleport to="body">
      <Transition name="lightbox">
        <div
          v-if="lightboxOpen"
          class="lightbox"
          role="dialog"
          aria-modal="true"
          @click.self="closeLightbox"
        >
          <button type="button" class="lightbox__close" :aria-label="$t('lux.gallery.closeLabel')" @click="closeLightbox">
            <i class="fas fa-times"></i>
          </button>
          <button type="button" class="lightbox__nav lightbox__nav--prev" :aria-label="$t('lux.common.back')" @click="prevImage">
            <i class="fas fa-chevron-left"></i>
          </button>
          <figure class="lightbox__figure">
            <img :src="filteredImages[lightboxIndex]?.src" :alt="filteredImages[lightboxIndex]?.alt" />
            <figcaption>
              <strong>{{ filteredImages[lightboxIndex]?.alt }}</strong>
              <span>{{ filteredImages[lightboxIndex]?.categoryLabel }}</span>
            </figcaption>
          </figure>
          <button type="button" class="lightbox__nav lightbox__nav--next" :aria-label="$t('lux.common.seeDetails')" @click="nextImage">
            <i class="fas fa-chevron-right"></i>
          </button>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup>
const { t } = useI18n()
const localePath = useLocalePath()

const activeFilter = ref('all')
const lightboxOpen = ref(false)
const lightboxIndex = ref(0)

const filters = computed(() => [
  { value: 'all', label: t('lux.gallery.filterAll') },
  { value: 'wedding', label: t('lux.gallery.filterWeddings') },
  { value: 'conference', label: t('lux.gallery.filterConferences') },
  { value: 'reception', label: t('lux.gallery.filterReceptions') }
])

const images = computed(() => [
  {
    src: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1400&q=82',
    alt: t('gallery.items.weddingSetup'),
    category: 'wedding',
    tall: true
  },
  {
    src: 'https://images.unsplash.com/photo-1431540015161-0bf868a2d407?auto=format&fit=crop&w=1200&q=82',
    alt: t('gallery.items.conferenceHall'),
    category: 'conference'
  },
  {
    src: 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1200&q=82',
    alt: t('gallery.items.eveningDecor'),
    category: 'reception'
  },
  {
    src: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=82',
    alt: t('gallery.items.privateReception'),
    category: 'wedding'
  },
  {
    src: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1200&q=82',
    alt: t('gallery.items.banquet'),
    category: 'reception',
    tall: true
  },
  {
    src: 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1200&q=82',
    alt: t('gallery.items.corporateEvent'),
    category: 'conference'
  },
  {
    src: 'https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1200&q=82',
    alt: t('lux.gallery.altDining'),
    category: 'reception'
  },
  {
    src: 'https://images.unsplash.com/photo-1478146059778-26028b07395a?auto=format&fit=crop&w=1200&q=82',
    alt: t('lux.gallery.altOutdoor'),
    category: 'wedding',
    tall: true
  },
  {
    src: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1200&q=82',
    alt: t('lux.gallery.altSuite'),
    category: 'reception'
  }
])

const categoryLabel = (category) => {
  if (category === 'wedding') return t('lux.gallery.filterWeddings')
  if (category === 'conference') return t('lux.gallery.filterConferences')
  return t('lux.gallery.filterReceptions')
}

const filteredImages = computed(() => {
  const list = activeFilter.value === 'all'
    ? images.value
    : images.value.filter((image) => image.category === activeFilter.value)
  return list.map((image) => ({ ...image, categoryLabel: categoryLabel(image.category) }))
})

const openLightbox = (index) => {
  lightboxIndex.value = index
  lightboxOpen.value = true
  if (typeof document !== 'undefined') document.body.style.overflow = 'hidden'
}

const closeLightbox = () => {
  lightboxOpen.value = false
  if (typeof document !== 'undefined') document.body.style.overflow = ''
}

const nextImage = () => {
  if (!filteredImages.value.length) return
  lightboxIndex.value = (lightboxIndex.value + 1) % filteredImages.value.length
}

const prevImage = () => {
  if (!filteredImages.value.length) return
  lightboxIndex.value = (lightboxIndex.value - 1 + filteredImages.value.length) % filteredImages.value.length
}

const onKeydown = (event) => {
  if (!lightboxOpen.value) return
  if (event.key === 'Escape') closeLightbox()
  if (event.key === 'ArrowRight') nextImage()
  if (event.key === 'ArrowLeft') prevImage()
}

watch(activeFilter, () => {
  lightboxIndex.value = 0
})

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  if (typeof document !== 'undefined') document.body.style.overflow = ''
})
</script>

<style scoped>
.gallery {
  background: var(--lv-cream);
}

.gallery__bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.5rem;
  flex-wrap: wrap;
  padding-bottom: 1.2rem;
  border-bottom: 1px solid var(--lv-line);
}

.gallery__filters {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}

.gallery__filter {
  padding: 0.6rem 1.1rem;
  border-radius: 999px;
  border: 1px solid var(--lv-line);
  background: transparent;
  color: var(--lv-muted);
  font-size: 0.68rem;
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  cursor: pointer;
  transition: background 0.3s ease, color 0.3s ease, border-color 0.3s ease;
}

.gallery__filter:hover {
  border-color: var(--lv-gold);
  color: var(--lv-gold-dark);
}

.gallery__filter.is-active {
  background: var(--lv-ink);
  border-color: var(--lv-ink);
  color: var(--lv-cream);
}

.gallery__count {
  font-size: 0.66rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--lv-muted);
}

.gallery__intro {
  margin: 1.6rem 0 2.2rem;
}

.gallery__grid {
  columns: 3;
  column-gap: 1rem;
}

.gallery__tile {
  position: relative;
  display: block;
  width: 100%;
  margin: 0 0 1rem;
  padding: 0;
  border: 0;
  border-radius: 18px;
  overflow: hidden;
  break-inside: avoid;
  background: var(--lv-sand);
  cursor: zoom-in;
}

.gallery__tile img {
  width: 100%;
  height: 260px;
  object-fit: cover;
  transition: transform 1s var(--lv-ease);
}

.gallery__tile--tall img {
  height: 400px;
}

.gallery__tile:hover img {
  transform: scale(1.05);
}

.gallery__overlay {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1rem;
  padding: 1.2rem;
  background: linear-gradient(to top, rgba(10, 18, 15, 0.82), rgba(10, 18, 15, 0) 55%);
  opacity: 0;
  transition: opacity 0.4s ease;
  text-align: left;
}

.gallery__tile:hover .gallery__overlay {
  opacity: 1;
}

.gallery__caption {
  display: grid;
  gap: 0.2rem;
  color: var(--lv-cream);
}

.gallery__caption small {
  font-size: 0.58rem;
  font-weight: 800;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--lv-gold-light);
}

.gallery__caption strong {
  font-family: var(--lv-serif);
  font-size: 1.2rem;
  font-weight: 500;
  line-height: 1.15;
}

.gallery__zoom {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  border: 1px solid rgba(250, 247, 241, 0.35);
  color: var(--lv-cream);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 0.7rem;
  flex-shrink: 0;
}

/* Transition group ------------------------------------------------------- */
.gallery-move,
.gallery-enter-active,
.gallery-leave-active {
  transition: opacity 0.45s ease, transform 0.45s var(--lv-ease);
}

.gallery-enter-from,
.gallery-leave-to {
  opacity: 0;
  transform: scale(0.97);
}

.gallery-leave-active {
  position: absolute;
}

/* CTA -------------------------------------------------------------------- */
.gallery__cta {
  padding-block: clamp(4rem, 7vw, 6rem);
  background:
    linear-gradient(90deg, rgba(10, 18, 15, 0.9), rgba(10, 18, 15, 0.7)),
    url('https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=2000&q=85') center / cover;
  color: var(--lv-cream);
}

.gallery__cta-inner {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 2rem;
  flex-wrap: wrap;
}

.gallery__cta-inner > div:first-child {
  display: grid;
  gap: 0.8rem;
  max-width: 620px;
}

.gallery__cta-inner .lv-eyebrow {
  color: var(--lv-gold-light);
}

.gallery__cta-title {
  color: var(--lv-cream);
  font-size: clamp(2rem, 3.8vw, 3.2rem);
}

.gallery__cta-inner p {
  color: rgba(250, 247, 241, 0.72);
  line-height: 1.8;
}

.gallery__cta-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.7rem;
}

/* Lightbox --------------------------------------------------------------- */
.lightbox {
  position: fixed;
  inset: 0;
  z-index: 3000;
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: 1rem;
  padding: clamp(1rem, 3vw, 2.5rem);
  background: rgba(8, 14, 11, 0.94);
  backdrop-filter: blur(10px);
}

.lightbox__figure {
  display: grid;
  justify-items: center;
  gap: 1rem;
  margin: 0;
  min-width: 0;
}

.lightbox__figure img {
  max-width: 100%;
  max-height: 78vh;
  object-fit: contain;
  border-radius: 14px;
  box-shadow: 0 40px 120px rgba(0, 0, 0, 0.5);
}

.lightbox__figure figcaption {
  display: grid;
  justify-items: center;
  gap: 0.25rem;
  text-align: center;
  color: var(--lv-cream);
}

.lightbox__figure figcaption strong {
  font-family: var(--lv-serif);
  font-size: 1.35rem;
  font-weight: 500;
}

.lightbox__figure figcaption span {
  font-size: 0.62rem;
  font-weight: 800;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: var(--lv-gold-light);
}

.lightbox__close,
.lightbox__nav {
  width: 46px;
  height: 46px;
  border-radius: 50%;
  border: 1px solid rgba(250, 247, 241, 0.28);
  background: rgba(250, 247, 241, 0.06);
  color: var(--lv-cream);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background 0.3s ease, border-color 0.3s ease;
}

.lightbox__close:hover,
.lightbox__nav:hover {
  background: var(--lv-gold);
  border-color: var(--lv-gold);
}

.lightbox__close {
  position: absolute;
  top: 1.2rem;
  right: 1.2rem;
  z-index: 2;
}

.lightbox-enter-active,
.lightbox-leave-active {
  transition: opacity 0.35s ease;
}

.lightbox-enter-from,
.lightbox-leave-to {
  opacity: 0;
}

@media (max-width: 900px) {
  .gallery__grid {
    columns: 2;
  }

  .gallery__tile img,
  .gallery__tile--tall img {
    height: 240px;
  }
}

@media (max-width: 600px) {
  .gallery__grid {
    columns: 1;
  }

  .gallery__tile img,
  .gallery__tile--tall img {
    height: 280px;
  }

  .lightbox {
    grid-template-columns: 1fr;
    justify-items: center;
  }

  .lightbox__nav {
    position: absolute;
    bottom: 1.2rem;
  }

  .lightbox__nav--prev {
    left: 1.2rem;
  }

  .lightbox__nav--next {
    right: 1.2rem;
  }

  .lightbox__figure img {
    max-height: 68vh;
  }
}
</style>
