<template>
  <div class="home">
    <!-- HERO -->
    <section class="hero">
      <div class="hero__media">
        <div
          v-for="(slide, index) in slides"
          :key="slide.title"
          class="hero__slide"
          :class="{ 'is-active': currentSlide === index }"
          :style="{ backgroundImage: `url(${slide.image})` }"
        ></div>
      </div>
      <div class="hero__veil"></div>
      <div class="hero__grain" aria-hidden="true"></div>

      <div class="lv-container hero__inner">
        <div class="hero__copy">
          <span class="hero__kicker">
            <i class="fas fa-location-dot"></i>
            {{ $t('lux.home.heroKicker') }}
          </span>
          <h1 class="hero__title">{{ slides[currentSlide].title }}</h1>
          <p class="hero__text">{{ slides[currentSlide].subtitle }}</p>
          <div class="hero__actions">
            <NuxtLink :to="localePath('/book')" class="lv-btn lv-btn--gold">
              {{ $t('home.hero.reserveOnline') }}
              <i class="fas fa-arrow-right"></i>
            </NuxtLink>
            <NuxtLink :to="localePath('/gallery')" class="lv-btn lv-btn--ghost">
              {{ $t('home.hero.viewGallery') }}
              <i class="far fa-images"></i>
            </NuxtLink>
          </div>
        </div>

        <div class="hero__rail">
          <div class="hero__counter">
            <strong>0{{ currentSlide + 1 }}</strong>
            <span class="hero__counter-line"></span>
            <span>0{{ slides.length }}</span>
          </div>
          <div class="hero__dots">
            <button
              v-for="(slide, index) in slides"
              :key="slide.title + index"
              type="button"
              class="hero__dot"
              :class="{ 'is-active': currentSlide === index }"
              :aria-label="`Slide ${index + 1}`"
              @click="setSlide(index)"
            ></button>
          </div>
          <span class="hero__note">{{ $t('lux.home.heroNote') }}</span>
        </div>
      </div>

      <span class="hero__scroll">{{ $t('lux.common.scroll') }}</span>
    </section>

    <!-- QUICK BOOKING -->
    <section class="quick">
      <div class="lv-container">
        <form class="quick__bar" @submit.prevent="goBook">
          <div class="quick__intro">
            <span class="quick__dot"></span>
            <div>
              <strong>{{ $t('lux.home.quickTitle') }}</strong>
              <small>{{ $t('lux.home.quickText') }}</small>
            </div>
          </div>

          <label class="quick__field">
            <span>{{ $t('lux.home.space') }}</span>
            <select v-model="selectedHall">
              <option value="">{{ $t('lux.home.allSpaces') }}</option>
              <option v-for="hall in halls" :key="hall.id" :value="hall.id">{{ hall.name }}</option>
            </select>
          </label>

          <label class="quick__field">
            <span>{{ $t('lux.home.arrival') }}</span>
            <input v-model="arrival" type="date" :min="today" />
          </label>

          <label class="quick__field">
            <span>{{ $t('lux.home.departure') }}</span>
            <input v-model="departure" type="date" :min="arrival || today" />
          </label>

          <button class="quick__cta" type="submit">
            {{ $t('lux.home.check') }}
            <i class="fas fa-arrow-right"></i>
          </button>
        </form>
      </div>
    </section>

    <!-- STORY -->
    <section class="lv-section story">
      <div class="lv-container story__grid">
        <div class="story__media" data-reveal>
          <div class="story__main lv-media">
            <img
              src="https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=82"
              alt="LaBertha Villa"
              loading="lazy"
            />
          </div>
          <div class="story__small lv-media">
            <img
              src="https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=800&q=82"
              alt="Séjour à LaBertha Villa"
              loading="lazy"
            />
          </div>
          <div class="story__seal">
            <span>Est.</span>
            <strong>2013</strong>
            <span>Karurama</span>
          </div>
        </div>

        <div class="story__copy">
          <span class="lv-eyebrow" data-reveal>{{ $t('lux.home.storyKicker') }}</span>
          <h2 class="lv-h2 story__title" data-reveal style="--reveal-delay: 0.08s">
            {{ $t('lux.home.storyTitle') }}
          </h2>
          <p class="lv-lead" data-reveal style="--reveal-delay: 0.14s">{{ $t('lux.home.storyText') }}</p>
          <p class="story__text" data-reveal style="--reveal-delay: 0.2s">{{ $t('lux.home.storyText2') }}</p>

          <div class="story__stats" data-reveal style="--reveal-delay: 0.26s">
            <div>
              <strong>12<sup>+</sup></strong>
              <span>{{ $t('lux.home.stats.years') }}</span>
            </div>
            <div>
              <strong>{{ halls.length || 3 }}</strong>
              <span>{{ $t('lux.home.stats.spaces') }}</span>
            </div>
            <div>
              <strong>500</strong>
              <span>{{ $t('lux.home.stats.guests') }}</span>
            </div>
          </div>

          <div data-reveal style="--reveal-delay: 0.32s">
            <NuxtLink :to="localePath('/about')" class="lv-btn lv-btn--primary">
              {{ $t('lux.home.storyCta') }}
              <i class="fas fa-arrow-right"></i>
            </NuxtLink>
          </div>
        </div>
      </div>
    </section>

    <!-- HALLS -->
    <section class="lv-section lv-section--sand halls" id="halls">
      <div class="lv-container">
        <div class="lv-head">
          <div>
            <span class="lv-eyebrow">{{ $t('lux.home.hallsKicker') }}</span>
            <h2 class="lv-h2 lv-head__title">{{ $t('lux.home.hallsTitle') }}</h2>
          </div>
          <div class="lv-head__aside">
            <p class="lv-lead">{{ $t('lux.home.hallsText') }}</p>
            <NuxtLink :to="localePath('/services')" class="lv-link">
              {{ $t('lux.common.discover') }}
              <i class="fas fa-arrow-right"></i>
            </NuxtLink>
          </div>
        </div>

        <div v-if="halls.length" class="halls__grid">
          <article
            v-for="(hall, index) in halls"
            :key="hall.id"
            class="hall"
            data-reveal
            :style="{ '--reveal-delay': `${Math.min(index, 5) * 0.08}s` }"
          >
            <div class="hall__media lv-media">
              <img :src="hallImage(hall, index)" :alt="hall.name" loading="lazy" />
              <span class="hall__num">0{{ index + 1 }}</span>
              <span class="hall__cap"><i class="fas fa-user-group"></i>{{ hall.capacity }} {{ $t('lux.common.guests') }}</span>
            </div>
            <div class="hall__body">
              <div class="hall__top">
                <h3>{{ hall.name }}</h3>
                <span class="hall__price">
                  {{ formatNumberSpaces(hall.price_per_day) }}
                  <small>Fbu {{ $t('lux.common.perDay') }}</small>
                </span>
              </div>

              <div v-if="hallServices(hall).length" class="hall__services">
                <span v-for="service in hallServices(hall).slice(0, 4)" :key="service">{{ service }}</span>
              </div>

              <NuxtLink :to="localePath('/book')" class="lv-link hall__link">
                {{ $t('lux.common.reserve') }}
                <i class="fas fa-arrow-right"></i>
              </NuxtLink>
            </div>
          </article>
        </div>

        <div v-else class="halls__empty lv-card" data-reveal>
          <i class="fas fa-building-columns"></i>
          <p>{{ $t('lux.home.hallsEmpty') }}</p>
          <NuxtLink :to="localePath('/contact')" class="lv-btn lv-btn--primary">
            {{ $t('lux.common.contact') }}
            <i class="fas fa-arrow-right"></i>
          </NuxtLink>
        </div>
      </div>
    </section>

    <!-- EXPERIENCES -->
    <section class="lv-section lv-section--dark exp">
      <div class="lv-container">
        <div class="lv-head">
          <div>
            <span class="lv-eyebrow">{{ $t('lux.home.expKicker') }}</span>
            <h2 class="lv-h2 lv-head__title">{{ $t('lux.home.expTitle') }}</h2>
          </div>
          <div class="lv-head__aside">
            <p class="lv-lead">{{ $t('lux.home.expText') }}</p>
          </div>
        </div>

        <div class="exp__grid">
          <NuxtLink
            v-for="(item, index) in experiences"
            :key="item.key"
            :to="localePath(item.to)"
            class="exp__card"
            :style="{ backgroundImage: `url(${item.image})`, '--reveal-delay': `${index * 0.08}s` }"
            data-reveal
          >
            <span class="exp__veil"></span>
            <div class="exp__body">
              <span class="exp__index">0{{ index + 1 }}</span>
              <h3>{{ item.title }}</h3>
              <p>{{ item.text }}</p>
              <span class="exp__link">
                {{ $t('lux.common.discover') }}
                <i class="fas fa-arrow-right"></i>
              </span>
            </div>
          </NuxtLink>
        </div>
      </div>
    </section>

    <!-- WHY -->
    <section class="lv-section why">
      <div class="lv-container why__grid">
        <div class="why__intro">
          <span class="lv-eyebrow" data-reveal>{{ $t('lux.home.whyKicker') }}</span>
          <h2 class="lv-h2" data-reveal style="--reveal-delay: 0.08s">{{ $t('lux.home.whyTitle') }}</h2>
          <p class="lv-lead" data-reveal style="--reveal-delay: 0.14s">{{ $t('lux.home.storyText2') }}</p>
          <div class="why__signature" data-reveal style="--reveal-delay: 0.2s">
            <span class="why__signature-line"></span>
            <span class="lv-italic">LaBertha Villa</span>
          </div>
        </div>

        <div class="why__list">
          <article
            v-for="(item, index) in reasons"
            :key="item.title"
            class="why__item"
            data-reveal
            :style="{ '--reveal-delay': `${index * 0.08}s` }"
          >
            <span class="why__num">0{{ index + 1 }}</span>
            <div>
              <h3>{{ item.title }}</h3>
              <p>{{ item.text }}</p>
            </div>
          </article>
        </div>
      </div>
    </section>

    <!-- GALLERY STRIP -->
    <section class="lv-section gallery">
      <div class="lv-container">
        <div class="lv-head">
          <div>
            <span class="lv-eyebrow">{{ $t('lux.home.galleryKicker') }}</span>
            <h2 class="lv-h2 lv-head__title">{{ $t('lux.home.galleryTitle') }}</h2>
          </div>
          <div class="lv-head__aside">
            <p class="lv-lead">{{ $t('lux.home.galleryText') }}</p>
            <NuxtLink :to="localePath('/gallery')" class="lv-link">
              {{ $t('lux.common.viewGallery') }}
              <i class="fas fa-arrow-right"></i>
            </NuxtLink>
          </div>
        </div>

        <div class="gallery__grid">
          <NuxtLink
            v-for="(image, index) in galleryImages"
            :key="image.src"
            :to="localePath('/gallery')"
            class="gallery__item"
            :class="`gallery__item--${index}`"
            data-reveal
            :style="{ '--reveal-delay': `${index * 0.06}s` }"
          >
            <img :src="image.src" :alt="image.alt" loading="lazy" />
            <span class="gallery__cap">
              <span>{{ image.alt }}</span>
              <i class="fas fa-arrow-up-right-from-square"></i>
            </span>
          </NuxtLink>
        </div>
      </div>
    </section>

    <!-- TESTIMONIALS -->
    <section class="lv-section lv-section--sand testi">
      <div class="lv-container">
        <div class="lv-head">
          <div>
            <span class="lv-eyebrow">{{ $t('lux.home.testiKicker') }}</span>
            <h2 class="lv-h2 lv-head__title">{{ $t('lux.home.testiTitle') }}</h2>
          </div>
        </div>

        <div class="testi__grid">
          <figure
            v-for="(item, index) in testimonials"
            :key="item.name"
            class="testi__card lv-card"
            data-reveal
            :style="{ '--reveal-delay': `${index * 0.08}s` }"
          >
            <i class="fas fa-quote-left testi__quote-icon"></i>
            <blockquote>{{ item.text }}</blockquote>
            <figcaption>
              <strong>{{ item.name }}</strong>
              <span>{{ item.role }}</span>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>

    <!-- CTA -->
    <section class="cta">
      <div class="cta__bg"></div>
      <div class="cta__veil"></div>
      <div class="lv-container cta__inner">
        <span class="lv-eyebrow" data-reveal>{{ $t('lux.home.ctaKicker') }}</span>
        <h2 class="lv-h2 cta__title" data-reveal style="--reveal-delay: 0.08s">{{ $t('lux.home.ctaTitle') }}</h2>
        <p data-reveal style="--reveal-delay: 0.14s">{{ $t('lux.home.ctaText') }}</p>
        <div class="cta__actions" data-reveal style="--reveal-delay: 0.2s">
          <NuxtLink :to="localePath('/book')" class="lv-btn lv-btn--gold">
            {{ $t('lux.common.bookNow') }}
            <i class="fas fa-arrow-right"></i>
          </NuxtLink>
          <NuxtLink :to="localePath('/contact')" class="lv-btn lv-btn--ghost">
            {{ $t('lux.common.contact') }}
          </NuxtLink>
        </div>
      </div>
    </section>

    <!-- LOCATION -->
    <section class="lv-section location">
      <div class="lv-container location__grid">
        <div class="location__copy">
          <span class="lv-eyebrow" data-reveal>{{ $t('lux.home.locationKicker') }}</span>
          <h2 class="lv-h2" data-reveal style="--reveal-delay: 0.08s">{{ $t('lux.home.locationTitle') }}</h2>
          <p class="lv-lead" data-reveal style="--reveal-delay: 0.14s">{{ $t('lux.home.locationText') }}</p>

          <div class="location__details" data-reveal style="--reveal-delay: 0.2s">
            <div>
              <i class="fas fa-location-dot"></i>
              <span>Karurama, Cibitoke<br />Bujumbura, Burundi</span>
            </div>
            <div>
              <i class="fas fa-clock"></i>
              <span>{{ $t('lux.home.hoursValue') }}</span>
            </div>
            <div>
              <i class="fas fa-phone"></i>
              <a href="tel:+25766476643">+257 66 47 66 43</a>
            </div>
          </div>

          <div class="location__actions" data-reveal style="--reveal-delay: 0.26s">
            <a
              href="https://www.google.com/maps/search/?api=1&query=-2.8778673,29.1145199"
              target="_blank"
              rel="noopener"
              class="lv-btn lv-btn--primary"
            >
              {{ $t('lux.home.directions') }}
              <i class="fas fa-arrow-up-right-from-square"></i>
            </a>
            <NuxtLink :to="localePath('/contact')" class="lv-btn lv-btn--outline">
              {{ $t('lux.common.contact') }}
            </NuxtLink>
          </div>
        </div>

        <div class="location__map" data-reveal>
          <iframe
            title="Carte LaBertha Villa"
            :src="mapSrc"
            loading="lazy"
            referrerpolicy="no-referrer-when-downgrade"
          ></iframe>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { api } from '~/composables/useApi'
import { useMoney } from '~/composables/useMoney'

const { formatNumberSpaces } = useMoney()
const { t } = useI18n()
const localePath = useLocalePath()
const router = useRouter()

const currentSlide = ref(0)
let sliderTimer

const slides = computed(() => [
  {
    title: t('home.slides.s1Title'),
    subtitle: t('home.slides.s1Subtitle'),
    image: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=2000&q=85'
  },
  {
    title: t('home.slides.s2Title'),
    subtitle: t('home.slides.s2Subtitle'),
    image: 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=2000&q=85'
  },
  {
    title: t('home.slides.s3Title'),
    subtitle: t('home.slides.s3Subtitle'),
    image: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=2000&q=85'
  }
])

const hallImages = [
  'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=82',
  'https://images.unsplash.com/photo-1431540015161-0bf868a2d407?auto=format&fit=crop&w=1200&q=82',
  'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1200&q=82',
  'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1200&q=82'
]

const halls = ref([])
const selectedHall = ref('')

// Mirror of the public hall catalogue, used when the API is unreachable so the
// "Nos espaces" section never renders empty on the public site.
const fallbackHalls = [
  {
    id: 1,
    name: 'LaGombo Conference Hall',
    capacity: 500,
    price_per_day: '400000.00',
    additional_services: [
      { name: 'Sonorisation' },
      { name: 'Lieu photo' },
      { name: 'Traiteur' },
      { name: 'Décor personnalisé' }
    ]
  },
  {
    id: 2,
    name: "Bak'Lea Conference Hall",
    capacity: 50,
    price_per_day: '200000.00',
    additional_services: [{ name: 'Sonorisation' }, { name: 'Chaises' }, { name: 'Décors' }]
  },
  {
    id: 3,
    name: 'BIMBO VIP Residence Hall',
    capacity: 15,
    price_per_day: '100000.00',
    additional_services: [{ name: 'Projection' }]
  },
  {
    id: 4,
    name: 'Matrona Garden',
    capacity: 40,
    price_per_day: '200000.00',
    additional_services: [{ name: 'Sonorisation' }, { name: 'Chaises' }, { name: 'Décor personnalisé' }]
  },
  {
    id: 5,
    name: 'Matrona Spaces',
    capacity: 30,
    price_per_day: '150000.00',
    additional_services: [{ name: 'Animation' }]
  }
]
const arrival = ref('')
const departure = ref('')

const today = computed(() => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
})

const experiences = computed(() => [
  {
    key: 'stay',
    title: t('lux.home.exp.stayTitle'),
    text: t('lux.home.exp.stayText'),
    to: '/hotel',
    image: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1000&q=82'
  },
  {
    key: 'halls',
    title: t('lux.home.exp.hallsTitle'),
    text: t('lux.home.exp.hallsText'),
    to: '/book',
    image: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1000&q=82'
  },
  {
    key: 'dining',
    title: t('lux.home.exp.diningTitle'),
    text: t('lux.home.exp.diningText'),
    to: '/services',
    image: 'https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1000&q=82'
  },
  {
    key: 'outdoor',
    title: t('lux.home.exp.outdoorTitle'),
    text: t('lux.home.exp.outdoorText'),
    to: '/gallery',
    image: 'https://images.unsplash.com/photo-1478146059778-26028b07395a?auto=format&fit=crop&w=1000&q=82'
  }
])

const reasons = computed(() => [
  { title: t('lux.home.why.oneTitle'), text: t('lux.home.why.oneText') },
  { title: t('lux.home.why.twoTitle'), text: t('lux.home.why.twoText') },
  { title: t('lux.home.why.threeTitle'), text: t('lux.home.why.threeText') }
])

const galleryImages = computed(() => [
  {
    src: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=82',
    alt: t('gallery.items.weddingSetup')
  },
  {
    src: 'https://images.unsplash.com/photo-1431540015161-0bf868a2d407?auto=format&fit=crop&w=900&q=82',
    alt: t('gallery.items.conferenceHall')
  },
  {
    src: 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=900&q=82',
    alt: t('gallery.items.eveningDecor')
  },
  {
    src: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=82',
    alt: t('gallery.items.privateReception')
  },
  {
    src: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=900&q=82',
    alt: t('gallery.items.banquet')
  }
])

const testimonials = computed(() => [
  { text: t('lux.home.testi.one'), name: t('lux.home.testi.oneName'), role: t('lux.home.testi.oneRole') },
  { text: t('lux.home.testi.two'), name: t('lux.home.testi.twoName'), role: t('lux.home.testi.twoRole') },
  { text: t('lux.home.testi.three'), name: t('lux.home.testi.threeName'), role: t('lux.home.testi.threeRole') }
])

const hallImage = (hall, index) => hall?.image || hallImages[index % hallImages.length]

const hallServices = (hall) => {
  const services = Array.isArray(hall?.additional_services) ? hall.additional_services : []
  return services
    .map((service) => (typeof service === 'string' ? service : service?.name))
    .filter(Boolean)
}

const lat = -2.8778673
const lon = 29.1145199
const mapSrc = computed(() => {
  const bbox = `${lon - 0.02}%2C${lat - 0.02}%2C${lon + 0.02}%2C${lat + 0.02}`
  return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat}%2C${lon}`
})

const setSlide = (index) => {
  currentSlide.value = index
}

const goBook = () => {
  const query = {}
  if (selectedHall.value) query.hall = selectedHall.value
  if (arrival.value) query.start = arrival.value
  if (departure.value) query.end = departure.value
  router.push({ path: localePath('/book'), query })
}

const fetchHalls = async () => {
  try {
    const response = await api.get('halls/')
    halls.value = Array.isArray(response.data) ? response.data : []
  } catch {
    halls.value = fallbackHalls
  }
}

const startSlider = () => {
  sliderTimer = setInterval(() => {
    currentSlide.value = (currentSlide.value + 1) % slides.value.length
  }, 6500)
}

onMounted(() => {
  fetchHalls()
  startSlider()
})

onBeforeUnmount(() => {
  clearInterval(sliderTimer)
})
</script>

<style scoped>
.home {
  background: var(--lv-cream);
}

/* HERO ------------------------------------------------------------------- */
.hero {
  position: relative;
  min-height: 100svh;
  display: flex;
  align-items: center;
  padding: 7rem 0 9rem;
  overflow: hidden;
  background: #0c1512;
}

.hero__media,
.hero__veil,
.hero__grain {
  position: absolute;
  inset: 0;
}

.hero__slide {
  position: absolute;
  inset: 0;
  background-size: cover;
  background-position: center;
  opacity: 0;
  transform: scale(1.06);
  transition: opacity 1.6s var(--lv-ease), transform 7s linear;
}

.hero__slide.is-active {
  opacity: 1;
  transform: scale(1);
}

.hero__veil {
  background:
    linear-gradient(90deg, rgba(8, 15, 12, 0.82) 0%, rgba(8, 15, 12, 0.5) 45%, rgba(8, 15, 12, 0.25) 100%),
    linear-gradient(180deg, rgba(8, 15, 12, 0.55) 0%, transparent 30%, rgba(8, 15, 12, 0.75) 100%);
}

.hero__grain {
  opacity: 0.35;
  pointer-events: none;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.28'/%3E%3C/svg%3E");
  mix-blend-mode: overlay;
}

.hero__inner {
  position: relative;
  z-index: 2;
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: end;
  gap: 3rem;
  width: 100%;
}

.hero__copy {
  max-width: 880px;
  animation: heroIn 1.1s var(--lv-ease) both;
}

@keyframes heroIn {
  from { opacity: 0; transform: translateY(28px); }
  to { opacity: 1; transform: none; }
}

.hero__kicker {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  padding: 0.55rem 1rem;
  border-radius: 999px;
  border: 1px solid rgba(250, 247, 241, 0.28);
  background: rgba(250, 247, 241, 0.08);
  backdrop-filter: blur(8px);
  color: rgba(250, 247, 241, 0.88);
  font-size: 0.66rem;
  font-weight: 800;
  letter-spacing: 0.18em;
  text-transform: uppercase;
}

.hero__kicker i {
  color: var(--lv-gold-light);
  font-size: 0.7rem;
}

.hero__title {
  margin: 1.5rem 0 1.3rem;
  color: var(--lv-cream);
  font-size: clamp(2.9rem, 6.6vw, 5.6rem);
  font-weight: 500;
  line-height: 0.98;
  letter-spacing: -0.03em;
  max-width: 15ch;
}

.hero__text {
  max-width: 55ch;
  color: rgba(250, 247, 241, 0.76);
  font-size: clamp(1rem, 1.4vw, 1.12rem);
  line-height: 1.8;
}

.hero__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.8rem;
  margin-top: 2rem;
}

.hero__rail {
  display: grid;
  justify-items: end;
  gap: 1.5rem;
  padding-bottom: 0.6rem;
}

.hero__counter {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  color: rgba(250, 247, 241, 0.55);
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.1em;
}

.hero__counter strong {
  font-family: var(--lv-serif);
  font-size: 1.6rem;
  font-weight: 500;
  color: var(--lv-cream);
}

.hero__counter-line {
  width: 46px;
  height: 1px;
  background: rgba(250, 247, 241, 0.35);
}

.hero__dots {
  display: grid;
  gap: 0.55rem;
  justify-items: end;
}

.hero__dot {
  width: 26px;
  height: 2px;
  border: 0;
  background: rgba(250, 247, 241, 0.28);
  cursor: pointer;
  transition: width 0.4s var(--lv-ease), background 0.4s ease;
}

.hero__dot.is-active {
  width: 46px;
  background: var(--lv-gold-light);
}

.hero__note {
  writing-mode: vertical-rl;
  font-size: 0.6rem;
  font-weight: 800;
  letter-spacing: 0.28em;
  text-transform: uppercase;
  color: rgba(250, 247, 241, 0.45);
}

.hero__scroll {
  position: absolute;
  left: 50%;
  bottom: 2.4rem;
  transform: translateX(-50%);
  z-index: 2;
  font-size: 0.58rem;
  font-weight: 800;
  letter-spacing: 0.26em;
  text-transform: uppercase;
  color: rgba(250, 247, 241, 0.5);
}

.hero__scroll::after {
  content: '';
  display: block;
  width: 1px;
  height: 34px;
  margin: 0.6rem auto 0;
  background: linear-gradient(to bottom, rgba(250, 247, 241, 0.5), transparent);
}

/* QUICK BAR -------------------------------------------------------------- */
.quick {
  position: relative;
  z-index: 5;
  margin-top: -58px;
}

.quick__bar {
  display: grid;
  grid-template-columns: 1.15fr repeat(3, minmax(0, 0.9fr)) auto;
  align-items: center;
  gap: 0.5rem;
  padding: 0.9rem;
  border-radius: 20px;
  background: rgba(250, 247, 241, 0.97);
  border: 1px solid rgba(20, 33, 28, 0.08);
  box-shadow: 0 40px 90px -50px rgba(20, 33, 28, 0.55);
  backdrop-filter: blur(18px);
}

.quick__intro {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.35rem 1rem 0.35rem 0.7rem;
}

.quick__dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: var(--lv-gold);
  box-shadow: 0 0 0 5px rgba(180, 138, 82, 0.14);
  flex-shrink: 0;
}

.quick__intro strong {
  display: block;
  font-family: var(--lv-serif);
  font-size: 1.15rem;
  font-weight: 600;
  color: var(--lv-ink);
  line-height: 1.2;
}

.quick__intro small {
  display: block;
  color: var(--lv-muted);
  font-size: 0.72rem;
}

.quick__field {
  display: grid;
  gap: 0.15rem;
  padding: 0.45rem 0.95rem;
  border-left: 1px solid var(--lv-line);
}

.quick__field span {
  font-size: 0.58rem;
  font-weight: 800;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--lv-muted);
}

.quick__field input,
.quick__field select {
  width: 100%;
  border: 0;
  background: transparent;
  color: var(--lv-ink);
  font-family: var(--lv-sans);
  font-size: 0.86rem;
  font-weight: 700;
  outline: none;
  cursor: pointer;
}

.quick__field input {
  min-height: 22px;
}

.quick__field select {
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6'%3E%3Cpath d='M1 1l4 4 4-4' fill='none' stroke='%236e7c74' stroke-width='1.4'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 2px center;
  padding-right: 1rem;
}

.quick__cta {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 1.05rem 1.5rem;
  border-radius: 14px;
  border: 0;
  background: var(--lv-ink);
  color: var(--lv-cream);
  font-size: 0.68rem;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  cursor: pointer;
  transition: background 0.3s ease, transform 0.35s var(--lv-ease);
}

.quick__cta:hover {
  background: var(--lv-gold);
  transform: translateY(-1px);
}

.quick__cta i {
  font-size: 0.62rem;
}

/* STORY ------------------------------------------------------------------ */
.story {
  padding-top: clamp(5rem, 9vw, 8rem);
}

.story__grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr);
  gap: clamp(2.5rem, 6vw, 6rem);
  align-items: center;
}

.story__media {
  position: relative;
  padding-bottom: 3rem;
}

.story__main {
  aspect-ratio: 4 / 4.6;
  border-radius: 260px 260px 24px 24px;
}

.story__small {
  position: absolute;
  right: -1rem;
  bottom: 0;
  width: 46%;
  aspect-ratio: 4 / 3.2;
  border: 8px solid var(--lv-cream);
  border-radius: 20px;
  box-shadow: var(--lv-shadow);
}

.story__seal {
  position: absolute;
  top: 1.2rem;
  left: -1.6rem;
  width: 108px;
  height: 108px;
  border-radius: 50%;
  background: var(--lv-ink);
  color: var(--lv-cream);
  display: grid;
  place-content: center;
  text-align: center;
  gap: 0.1rem;
  border: 1px solid rgba(250, 247, 241, 0.16);
  box-shadow: var(--lv-shadow);
}

.story__seal span {
  font-size: 0.55rem;
  font-weight: 800;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: rgba(250, 247, 241, 0.6);
}

.story__seal strong {
  font-family: var(--lv-serif);
  font-size: 1.55rem;
  font-weight: 500;
  line-height: 1;
}

.story__copy {
  display: grid;
  justify-items: start;
  gap: 1.2rem;
}

.story__title {
  max-width: 18ch;
}

.story__text {
  color: var(--lv-muted);
  line-height: 1.85;
  max-width: 56ch;
}

.story__stats {
  display: flex;
  flex-wrap: wrap;
  gap: clamp(1.5rem, 3vw, 3rem);
  margin: 0.8rem 0;
  padding: 1.4rem 0;
  border-top: 1px solid var(--lv-line);
  border-bottom: 1px solid var(--lv-line);
  width: 100%;
}

.story__stats div {
  display: grid;
  gap: 0.2rem;
}

.story__stats strong {
  font-family: var(--lv-serif);
  font-size: clamp(2rem, 3vw, 2.7rem);
  font-weight: 500;
  color: var(--lv-ink);
  line-height: 1;
}

.story__stats sup {
  font-size: 0.9rem;
  color: var(--lv-gold);
  top: -0.9em;
}

.story__stats span {
  font-size: 0.66rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--lv-muted);
}

/* HALLS ------------------------------------------------------------------ */
.halls__grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: clamp(1.2rem, 2.4vw, 2rem);
}

.hall {
  display: grid;
  grid-template-rows: auto 1fr;
  background: #fff;
  border: 1px solid var(--lv-line-soft);
  border-radius: 20px;
  overflow: hidden;
  transition: transform 0.5s var(--lv-ease), box-shadow 0.5s var(--lv-ease);
}

.hall:hover {
  transform: translateY(-6px);
  box-shadow: var(--lv-shadow);
}

.hall__media {
  position: relative;
  aspect-ratio: 4 / 3;
  border-radius: 0;
  overflow: hidden;
}

.hall__media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 1.1s var(--lv-ease);
}

.hall:hover .hall__media img {
  transform: scale(1.05);
}

.hall__num {
  position: absolute;
  top: 1rem;
  left: 1rem;
  font-size: 0.6rem;
  font-weight: 800;
  letter-spacing: 0.14em;
  color: var(--lv-cream);
  background: rgba(16, 27, 23, 0.5);
  border: 1px solid rgba(250, 247, 241, 0.28);
  padding: 0.3rem 0.55rem;
  border-radius: 999px;
  backdrop-filter: blur(6px);
}

.hall__cap {
  position: absolute;
  bottom: 1rem;
  left: 1rem;
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.4rem 0.7rem;
  border-radius: 999px;
  background: rgba(250, 247, 241, 0.94);
  color: var(--lv-ink);
  font-size: 0.66rem;
  font-weight: 800;
  letter-spacing: 0.05em;
}

.hall__cap i {
  color: var(--lv-gold-dark);
  font-size: 0.7rem;
}

.hall__body {
  display: grid;
  align-content: start;
  gap: 0.9rem;
  padding: 1.4rem 1.4rem 1.5rem;
}

.hall__top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
}

.hall__top h3 {
  font-size: 1.55rem;
  line-height: 1.1;
}

.hall__price {
  white-space: nowrap;
  font-family: var(--lv-serif);
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--lv-gold-dark);
  text-align: right;
  line-height: 1.1;
}

.hall__price small {
  display: block;
  font-family: var(--lv-sans);
  font-size: 0.58rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--lv-muted);
}

.hall__services {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
}

.hall__services span {
  padding: 0.3rem 0.6rem;
  border-radius: 999px;
  background: var(--lv-cream-2);
  color: var(--lv-muted);
  font-size: 0.62rem;
  font-weight: 700;
  letter-spacing: 0.03em;
}

.hall__link {
  margin-top: 0.2rem;
  justify-self: start;
}

.halls__empty {
  display: grid;
  justify-items: center;
  gap: 1.25rem;
  padding: 3.5rem 1.5rem;
  text-align: center;
}

.halls__empty i {
  font-size: 2rem;
  color: var(--lv-gold);
}

.halls__empty p {
  max-width: 46ch;
  color: var(--lv-muted);
}

/* EXPERIENCE ------------------------------------------------------------- */
.exp__grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 1rem;
}

.exp__card {
  position: relative;
  min-height: 440px;
  display: flex;
  align-items: flex-end;
  padding: 1.5rem;
  border-radius: 20px;
  overflow: hidden;
  background-size: cover;
  background-position: center;
  isolation: isolate;
}

.exp__veil {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(10, 18, 15, 0.05) 10%, rgba(10, 18, 15, 0.86) 100%);
  transition: background 0.5s ease;
  z-index: -1;
}

.exp__card:hover .exp__veil {
  background: linear-gradient(180deg, rgba(10, 18, 15, 0.1) 0%, rgba(10, 18, 15, 0.92) 100%);
}

.exp__body {
  display: grid;
  gap: 0.5rem;
  color: var(--lv-cream);
}

.exp__index {
  font-size: 0.6rem;
  font-weight: 800;
  letter-spacing: 0.18em;
  color: var(--lv-gold-light);
}

.exp__body h3 {
  color: var(--lv-cream);
  font-size: 1.8rem;
  line-height: 1;
}

.exp__body p {
  font-size: 0.82rem;
  line-height: 1.65;
  color: rgba(250, 247, 241, 0.7);
  max-width: 30ch;
}

.exp__link {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  margin-top: 0.4rem;
  font-size: 0.62rem;
  font-weight: 800;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--lv-gold-light);
  opacity: 0;
  transform: translateY(6px);
  transition: opacity 0.4s ease, transform 0.4s var(--lv-ease);
}

.exp__link i {
  font-size: 0.58rem;
}

.exp__card:hover .exp__link {
  opacity: 1;
  transform: none;
}

/* WHY -------------------------------------------------------------------- */
.why__grid {
  display: grid;
  grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
  gap: clamp(2.5rem, 6vw, 6rem);
  align-items: start;
}

.why__intro {
  display: grid;
  justify-items: start;
  gap: 1.3rem;
  position: sticky;
  top: 120px;
}

.why__signature {
  display: flex;
  align-items: center;
  gap: 0.8rem;
  margin-top: 0.8rem;
}

.why__signature-line {
  width: 52px;
  height: 1px;
  background: var(--lv-gold);
}

.why__signature .lv-italic {
  font-size: 1.4rem;
  color: var(--lv-ink);
}

.why__list {
  display: grid;
}

.why__item {
  display: grid;
  grid-template-columns: 60px 1fr;
  gap: 1.2rem;
  padding: 1.8rem 0;
  border-top: 1px solid var(--lv-line);
}

.why__item:last-child {
  border-bottom: 1px solid var(--lv-line);
}

.why__num {
  font-family: var(--lv-serif);
  font-size: 1.5rem;
  color: var(--lv-gold);
  line-height: 1;
}

.why__item h3 {
  font-size: 1.6rem;
  margin-bottom: 0.45rem;
}

.why__item p {
  color: var(--lv-muted);
  line-height: 1.8;
  font-size: 0.92rem;
}

/* GALLERY ---------------------------------------------------------------- */
.gallery__grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  grid-template-rows: repeat(2, 220px);
  gap: 0.75rem;
}

.gallery__item {
  position: relative;
  overflow: hidden;
  border-radius: 16px;
  background: var(--lv-sand);
}

.gallery__item--0 {
  grid-column: span 2;
  grid-row: span 2;
}

.gallery__item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 1.1s var(--lv-ease);
}

.gallery__item:hover img {
  transform: scale(1.06);
}

.gallery__cap {
  position: absolute;
  inset: auto 0 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 1.6rem 1rem 0.9rem;
  background: linear-gradient(to top, rgba(10, 18, 15, 0.8), transparent);
  color: var(--lv-cream);
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  opacity: 0;
  transform: translateY(8px);
  transition: opacity 0.4s ease, transform 0.4s var(--lv-ease);
}

.gallery__cap i {
  font-size: 0.62rem;
}

.gallery__item:hover .gallery__cap {
  opacity: 1;
  transform: none;
}

/* TESTIMONIALS ----------------------------------------------------------- */
.testi__grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1rem;
}

.testi__card {
  position: relative;
  display: grid;
  align-content: start;
  gap: 1.4rem;
  padding: 2rem 1.8rem;
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.7);
  box-shadow: none;
}

.testi__quote-icon {
  font-size: 1.3rem;
  color: var(--lv-gold);
  opacity: 0.65;
}

.testi__card blockquote {
  font-family: var(--lv-serif);
  font-size: 1.35rem;
  line-height: 1.35;
  color: var(--lv-ink);
  font-style: italic;
}

.testi__card figcaption {
  display: grid;
  gap: 0.15rem;
  padding-top: 1rem;
  border-top: 1px solid var(--lv-line);
}

.testi__card figcaption strong {
  font-size: 0.78rem;
  font-weight: 800;
  letter-spacing: 0.05em;
  color: var(--lv-ink);
}

.testi__card figcaption span {
  font-size: 0.7rem;
  color: var(--lv-muted);
}

/* CTA -------------------------------------------------------------------- */
.cta {
  position: relative;
  padding-block: clamp(5rem, 9vw, 8rem);
  overflow: hidden;
  text-align: center;
  color: var(--lv-cream);
}

.cta__bg {
  position: absolute;
  inset: 0;
  background: url('https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=2000&q=85') center / cover;
  transform: scale(1.04);
}

.cta__veil {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(10, 18, 15, 0.72), rgba(10, 18, 15, 0.86));
}

.cta__inner {
  position: relative;
  z-index: 2;
  display: grid;
  justify-items: center;
  gap: 1.2rem;
}

.cta__inner .lv-eyebrow {
  color: var(--lv-gold-light);
}

.cta__title {
  max-width: 20ch;
  color: var(--lv-cream);
}

.cta__inner p {
  max-width: 58ch;
  color: rgba(250, 247, 241, 0.72);
  line-height: 1.8;
}

.cta__actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.8rem;
  margin-top: 0.8rem;
}

/* LOCATION --------------------------------------------------------------- */
.location__grid {
  display: grid;
  grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.15fr);
  gap: clamp(2rem, 5vw, 4.5rem);
  align-items: center;
}

.location__copy {
  display: grid;
  justify-items: start;
  gap: 1.2rem;
}

.location__details {
  display: grid;
  gap: 1rem;
  margin: 0.6rem 0;
}

.location__details div {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  font-size: 0.9rem;
  color: var(--lv-muted);
}

.location__details i {
  color: var(--lv-gold-dark);
  font-size: 0.78rem;
  margin-top: 0.35rem;
}

.location__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.7rem;
}

.location__map {
  border-radius: 24px;
  overflow: hidden;
  min-height: 420px;
  border: 1px solid var(--lv-line);
  box-shadow: var(--lv-shadow);
  background: var(--lv-cream-2);
}

.location__map iframe {
  width: 100%;
  height: 100%;
  min-height: 420px;
  border: 0;
  filter: grayscale(0.2) contrast(1.02);
}

/* RESPONSIVE ------------------------------------------------------------- */
@media (max-width: 1100px) {
  .quick__bar {
    grid-template-columns: 1fr 1fr 1fr;
  }

  .quick__intro {
    grid-column: 1 / -1;
    border-bottom: 1px solid var(--lv-line);
    padding-bottom: 0.9rem;
  }

  .quick__cta {
    grid-column: 1 / -1;
    justify-content: center;
  }

  .quick__field:first-of-type {
    border-left: 0;
  }

  .exp__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .exp__card {
    min-height: 380px;
  }
}

@media (max-width: 960px) {
  .hero__inner {
    grid-template-columns: 1fr;
  }

  .hero__rail {
    display: none;
  }

  .story__grid,
  .why__grid,
  .location__grid {
    grid-template-columns: 1fr;
  }

  .why__intro {
    position: static;
  }

  .story__media {
    max-width: 520px;
  }

  .halls__grid,
  .testi__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .halls__grid .hall:last-child:nth-child(odd) {
    grid-column: 1 / -1;
    max-width: 520px;
  }

  .gallery__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    grid-template-rows: repeat(3, 200px);
  }

  .gallery__item--0 {
    grid-row: span 2;
  }

  .gallery__item--4 {
    grid-column: span 2;
  }
}

@media (max-width: 720px) {
  .hero {
    min-height: 92svh;
    padding: 6rem 0 7rem;
  }

  .hero__title {
    max-width: 100%;
  }

  .hero__actions .lv-btn {
    flex: 1 1 auto;
    justify-content: center;
  }

  .quick {
    margin-top: -34px;
  }

  .quick__bar {
    grid-template-columns: 1fr;
    gap: 0.15rem;
  }

  .quick__field {
    border-left: 0;
    border-top: 1px solid var(--lv-line);
    padding-block: 0.7rem;
  }

  .quick__intro {
    border-bottom: 0;
  }

  .story__seal {
    left: 0;
    width: 92px;
    height: 92px;
  }

  .halls__grid,
  .testi__grid,
  .exp__grid {
    grid-template-columns: 1fr;
  }

  .halls__grid .hall:last-child:nth-child(odd) {
    grid-column: auto;
    max-width: none;
  }

  .exp__card {
    min-height: 340px;
  }

  .gallery__grid {
    grid-template-columns: 1fr;
    grid-template-rows: repeat(5, 220px);
  }

  .gallery__item--0,
  .gallery__item--4 {
    grid-column: auto;
    grid-row: auto;
  }

  .why__item {
    grid-template-columns: 44px 1fr;
    gap: 0.9rem;
    padding: 1.4rem 0;
  }

  .location__map,
  .location__map iframe {
    min-height: 320px;
  }
}
</style>
