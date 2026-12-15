<template>
  <div class="hotel-page" ref="pageEl">
    <!-- HERO -->
    <section class="h-hero" id="top">
      <img
        class="h-hero__img"
        src="https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=2400&q=85"
        alt=""
        aria-hidden="true"
        fetchpriority="high"
      />
      <div class="h-hero__overlay"></div>
      <div class="h-hero__glow"></div>

      <div class="container h-hero__inner">
        <div class="h-hero__copy">
          <span class="h-eyebrow reveal">{{ t('hotel.hero.eyebrow') }}</span>
          <h1 class="reveal" style="--reveal-delay: 0.08s">{{ t('hotel.hero.title') }}</h1>
          <p class="reveal" style="--reveal-delay: 0.16s">{{ t('hotel.hero.subtitle') }}</p>
          <div class="h-hero__actions reveal" style="--reveal-delay: 0.24s">
            <a href="#rooms" class="btn btn-primary btn-lg">
              {{ t('hotel.hero.exploreRooms') }}
              <i class="fas fa-arrow-down"></i>
            </a>
            <NuxtLink :to="localePath('/contact')" class="btn btn-ghost btn-lg">
              {{ t('hotel.hero.contactUs') }}
            </NuxtLink>
          </div>
        </div>

        <aside class="h-stats reveal" style="--reveal-delay: 0.32s" :aria-label="t('hotel.hero.statRoomsLabel')">
          <div class="h-stat">
            <strong>{{ rooms.length || '—' }}</strong>
            <span>{{ t('hotel.hero.statRoomsLabel') }}</span>
          </div>
          <div class="h-stat">
            <strong>{{ t('hotel.hero.statServiceValue') }}</strong>
            <span>{{ t('hotel.hero.statServiceLabel') }}</span>
          </div>
          <div class="h-stat">
            <strong>{{ t('hotel.hero.statPlaceValue') }}</strong>
            <span>{{ t('hotel.hero.statPlaceLabel') }}</span>
          </div>
        </aside>
      </div>

      <a href="#rooms" class="h-scroll" :aria-label="t('hotel.hero.exploreRooms')">
        <i class="fas fa-chevron-down"></i>
      </a>
    </section>

    <!-- INTRO -->
    <section class="section intro" id="welcome">
      <div class="container intro-grid">
        <div class="intro-media reveal">
          <img
            src="https://images.unsplash.com/photo-1551882547-ff40c63d76d4?auto=format&fit=crop&w=1400&q=85"
            :alt="t('hotel.intro.title')"
            loading="lazy"
          />
          <div class="intro-badge">
            <i class="fas fa-star"></i>
            <span>{{ t('hotel.intro.kicker') }}</span>
          </div>
        </div>

        <div class="intro-copy">
          <span class="kicker reveal">{{ t('hotel.intro.kicker') }}</span>
          <h2 class="reveal" style="--reveal-delay: 0.06s">{{ t('hotel.intro.title') }}</h2>
          <p class="reveal" style="--reveal-delay: 0.12s">{{ t('hotel.intro.text1') }}</p>
          <p class="reveal" style="--reveal-delay: 0.18s">{{ t('hotel.intro.text2') }}</p>
          <ul class="check-list reveal" style="--reveal-delay: 0.24s">
            <li v-for="point in introPoints" :key="point">
              <i class="fas fa-circle-check"></i>{{ t(`hotel.intro.points.${point}`) }}
            </li>
          </ul>
          <NuxtLink :to="localePath('/hotel/booking')" class="btn btn-primary reveal" style="--reveal-delay: 0.3s">
            {{ t('hotel.intro.cta') }}
            <i class="fas fa-arrow-right"></i>
          </NuxtLink>
        </div>
      </div>
    </section>

    <!-- ROOMS (live data from the database) -->
    <section id="rooms" class="section rooms">
      <div class="container">
        <div class="section-head reveal">
          <span class="kicker">{{ t('hotel.rooms.kicker') }}</span>
          <h2>{{ t('hotel.rooms.title') }}</h2>
          <p>{{ t('hotel.rooms.subtitle') }}</p>
        </div>

        <div v-if="loadingRooms" class="rooms-grid">
          <div v-for="n in 4" :key="n" class="room-card room-skeleton">
            <div class="skeleton-media"></div>
            <div class="room-body">
              <div class="skeleton-line skeleton-w-70"></div>
              <div class="skeleton-line skeleton-w-40"></div>
              <div class="skeleton-line skeleton-w-60"></div>
              <div class="skeleton-line skeleton-w-50"></div>
            </div>
          </div>
        </div>

        <template v-else>
          <div v-if="displayRooms.length" class="rooms-grid">
            <article
              v-for="(room, index) in visibleRooms"
              :key="room.id"
              class="room-card reveal"
              :style="{ '--reveal-delay': `${Math.min(index, 5) * 0.07}s` }"
            >
              <div class="room-media">
                <img :src="room.image" :alt="room.name" loading="lazy" />
                <span class="room-tag">{{ room.room_type_label }}</span>
              </div>

              <div class="room-body">
                <div class="room-head">
                  <h3>{{ room.name }}</h3>
                  <span class="room-capacity">
                    <i class="fas fa-user-group"></i>{{ room.capacity }} {{ t('hotel.rooms.perPerson') }}
                  </span>
                </div>

                <p class="room-meta">
                  <i class="fas fa-door-open"></i>{{ t('hotel.rooms.roomNumber') }} {{ room.room_number }}
                </p>

                <ul v-if="room.services.length" class="room-services">
                  <li v-for="service in visibleServices(room)" :key="service">{{ service }}</li>
                  <li v-if="room.services.length > maxServices">
                    <button type="button" class="see-more" @click="toggleServices(room.id)">
                      {{ expandedServices[room.id] ? t('hotel.rooms.seeLess') : `+${room.services.length - maxServices} ${t('hotel.rooms.seeMore')}` }}
                      <i :class="expandedServices[room.id] ? 'fas fa-chevron-up' : 'fas fa-chevron-down'"></i>
                    </button>
                  </li>
                </ul>

                <div class="room-footer">
                  <div class="room-price">
                    <small>{{ t('hotel.rooms.from') }}</small>
                    <span class="room-price__value">
                      <strong>{{ room.price }}</strong>
                    </span>
                    <span class="room-price__night">/ {{ t('hotel.rooms.night') }}</span>
                  </div>
                  <NuxtLink
                    :to="localePath({ path: '/hotel/booking', query: { room: String(room.id) } })"
                    class="btn btn-outline btn-sm"
                  >
                    {{ t('hotel.rooms.book') }}
                    <i class="fas fa-arrow-right"></i>
                  </NuxtLink>
                </div>
              </div>
            </article>
          </div>

          <div v-if="displayRooms.length > roomsPreviewCount" class="rooms-toggle-wrap reveal">
            <button
              type="button"
              class="btn rooms-toggle"
              :aria-expanded="roomsExpanded"
              @click="roomsExpanded = !roomsExpanded"
            >
              {{ roomsExpanded ? t('hotel.rooms.seeLess') : t('hotel.rooms.seeMore') }}
              <i :class="roomsExpanded ? 'fas fa-chevron-up' : 'fas fa-chevron-down'"></i>
            </button>
          </div>

          <div v-if="!displayRooms.length" class="rooms-empty reveal">
            <span class="rooms-empty__icon"><i class="fas fa-bed"></i></span>
            <h3>{{ t('hotel.rooms.empty.title') }}</h3>
            <p>{{ t('hotel.rooms.empty.text') }}</p>
            <NuxtLink :to="localePath('/contact')" class="btn btn-outline">{{ t('hotel.rooms.empty.cta') }}</NuxtLink>
          </div>
        </template>

        <p class="rooms-note reveal"><i class="fas fa-circle-info"></i>{{ t('hotel.rooms.note') }}</p>
      </div>
    </section>

    <!-- AMENITIES -->
    <section id="amenities" class="section amenities">
      <div class="container">
        <div class="section-head reveal">
          <span class="kicker">{{ t('hotel.amenities.kicker') }}</span>
          <h2>{{ t('hotel.amenities.title') }}</h2>
          <p>{{ t('hotel.amenities.subtitle') }}</p>
        </div>

        <div class="amenities-grid">
          <article
            v-for="(item, index) in amenities"
            :key="item.key"
            class="amenity reveal"
            :style="{ '--reveal-delay': `${Math.min(index, 7) * 0.05}s` }"
          >
            <span class="amenity-icon"><i :class="amenityIcon(item)"></i></span>
            <div>
              <h3>{{ item.title }}</h3>
              <p>{{ item.text }}</p>
            </div>
          </article>
        </div>
      </div>
    </section>

    <!-- EXPERIENCE -->
    <section id="experience" class="experience">
      <div class="container experience-grid">
        <div class="exp-mosaic reveal">
          <img v-for="image in experienceImages" :key="image" :src="image" alt="" loading="lazy" />
        </div>

        <div class="exp-copy">
          <span class="kicker kicker-light reveal">{{ t('hotel.experience.kicker') }}</span>
          <h2 class="reveal" style="--reveal-delay: 0.06s">{{ t('hotel.experience.title') }}</h2>
          <p class="reveal" style="--reveal-delay: 0.12s">{{ t('hotel.experience.text') }}</p>
          <ul class="check-list check-list-light reveal" style="--reveal-delay: 0.18s">
            <li v-for="point in experiencePoints" :key="point">
              <i class="fas fa-circle-check"></i>{{ t(`hotel.experience.points.${point}`) }}
            </li>
          </ul>
          <NuxtLink :to="localePath('/gallery')" class="btn btn-secondary reveal" style="--reveal-delay: 0.24s">
            {{ t('hotel.experience.cta') }}
            <i class="fas fa-arrow-right"></i>
          </NuxtLink>
        </div>
      </div>
    </section>

    <!-- CTA -->
    <section class="section cta-section">
      <div class="container">
        <div class="hotel-cta reveal">
          <span class="hotel-cta__pattern" aria-hidden="true"></span>
          <div class="hotel-cta__copy">
            <span class="kicker kicker-light">{{ t('hotel.intro.kicker') }}</span>
            <h2>{{ t('hotel.cta.title') }}</h2>
            <p>{{ t('hotel.cta.text') }}</p>
          </div>
          <div class="cta-actions">
            <NuxtLink :to="localePath('/hotel/booking')" class="btn btn-primary btn-lg">
              {{ t('hotel.cta.book') }}
              <i class="fas fa-arrow-right"></i>
            </NuxtLink>
            <NuxtLink :to="localePath('/contact')" class="btn btn-outline btn-lg">{{ t('hotel.cta.contact') }}</NuxtLink>
          </div>
        </div>
      </div>
    </section>

    <!-- LOCATION -->
    <section class="section location" id="location">
      <div class="container">
        <div class="section-head reveal">
          <span class="kicker">{{ t('hotel.location.kicker') }}</span>
          <h2>{{ t('hotel.location.title') }}</h2>
          <p>{{ t('hotel.location.subtitle') }}</p>
        </div>

        <div class="location-card reveal">
          <div class="map">
            <iframe title="LaBertha Villa map" :src="mapSrc" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>
          </div>

          <div class="location-info">
            <div class="info-row">
              <span class="info-icon"><i class="fas fa-location-dot"></i></span>
              <div>
                <small>{{ t('hotel.location.addressLabel') }}</small>
                <strong>{{ t('hotel.location.address') }}</strong>
              </div>
            </div>
            <div class="info-row">
              <span class="info-icon"><i class="fas fa-phone"></i></span>
              <div>
                <small>{{ t('hotel.location.phoneLabel') }}</small>
                <strong>+257 66 47 66 43</strong>
              </div>
            </div>
            <div class="info-row">
              <span class="info-icon"><i class="fas fa-clock"></i></span>
              <div>
                <small>{{ t('hotel.location.hoursLabel') }}</small>
                <strong>{{ t('hotel.location.hours') }}</strong>
              </div>
            </div>
            <NuxtLink :to="localePath('/contact')" class="btn btn-primary btn-sm location-btn">
              {{ t('hotel.hero.contactUs') }}
              <i class="fas fa-arrow-right"></i>
            </NuxtLink>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { api } from '~/composables/useApi'
import { useMoney } from '~/composables/useMoney'

const { t } = useI18n()
const localePath = useLocalePath()
const { formatNumberSpaces } = useMoney()

const introPoints = ['comfort', 'location', 'events']
const experiencePoints = ['calm', 'events', 'team']

const rooms = ref([])
const loadingRooms = ref(true)

// Presentational images only — room details, prices and services come from the database.
const roomImages = {
  single: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=900&q=80',
  double: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=900&q=80',
  twin: 'https://images.unsplash.com/photo-1584132967334-10e028bd69f7?auto=format&fit=crop&w=900&q=80',
  suite: 'https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=900&q=80',
  family: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=900&q=80'
}
const defaultRoomImage = 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=900&q=80'

const maxServices = 4
const expandedServices = ref({})

// Guests care about a few essentials first — show those before the rest.
const serviceRank = (name) => {
  const value = name.toLowerCase()
  const priorities = [
    ['petit-déjeuner', 'breakfast', 'déjeuner'],
    ['wifi', 'wi-fi', 'internet'],
    ['parking', 'garage'],
    ['climatisation', 'air condition', 'ac'],
    ['salle de bain', 'bathroom', 'douche'],
    ['tv', 'télévision'],
    ['restaurant', 'restauration']
  ]
  const index = priorities.findIndex((keywords) => keywords.some((keyword) => value.includes(keyword)))
  return index === -1 ? priorities.length : index
}

const displayRooms = computed(() =>
  rooms.value.map((room) => ({
    ...room,
    price: formatNumberSpaces(room.price_per_night),
    services: (Array.isArray(room.additional_services) ? room.additional_services : [])
      .map((service) => (service && service.name ? String(service.name).trim() : ''))
      .filter(Boolean)
      .sort((a, b) => serviceRank(a) - serviceRank(b) || a.localeCompare(b)),
    image: roomImages[room.room_type] || defaultRoomImage
  }))
)

/* Show a preview first; "see more" reveals the rest (e.g. all 6 rooms). */
const roomsPreviewCount = 4
const roomsExpanded = ref(false)

const visibleRooms = computed(() =>
  roomsExpanded.value ? displayRooms.value : displayRooms.value.slice(0, roomsPreviewCount)
)

const visibleServices = (room) =>
  expandedServices.value[room.id] ? room.services : room.services.slice(0, maxServices)

const toggleServices = (id) => {
  expandedServices.value = { ...expandedServices.value, [id]: !expandedServices.value[id] }
}

const fetchRooms = async () => {
  loadingRooms.value = true
  try {
    const res = await api.get('rooms/public/')
    rooms.value = Array.isArray(res.data) ? res.data : []
  } catch {
    rooms.value = []
  } finally {
    loadingRooms.value = false
  }
}

// A few icon names differ between Font Awesome builds; normalise what we render.
const iconFixes = {
  'fas fa-party-horn': 'fas fa-champagne-glasses',
  'fas fa-glass-cheers': 'fas fa-champagne-glasses'
}

const amenityIcon = (item) => iconFixes[item.icon] || item.icon

const amenities = computed(() =>
  ['wifi', 'breakfast', 'parking', 'security', 'restaurant', 'housekeeping', 'events', 'reception'].map((key) => ({
    key,
    icon: t(`hotel.amenities.items.${key}.icon`),
    title: t(`hotel.amenities.items.${key}.title`),
    text: t(`hotel.amenities.items.${key}.text`)
  }))
)

const experienceImages = [
  'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=900&q=80'
]

const lat = -2.8778673
const lon = 29.1145199
const mapSrc = computed(() => {
  const bbox = `${lon - 0.02}%2C${lat - 0.02}%2C${lon + 0.02}%2C${lat + 0.02}`
  return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat}%2C${lon}`
})

/* --- Scroll reveal ------------------------------------------------------- */
let revealObserver = null

const pageEl = ref(null)

const revealAll = () => {
  if (!import.meta.client) return

  const els = Array.from(document.querySelectorAll('.hotel-page .reveal'))

  const reduced =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches

  if (reduced || typeof IntersectionObserver === 'undefined') {
    els.forEach((el) => el.classList.add('is-visible'))
    return
  }

  if (!revealObserver) {
    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            revealObserver.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
    )
  }

  els.forEach((el) => revealObserver.observe(el))
}

watch(loadingRooms, async (value) => {
  if (!value) {
    await nextTick()
    revealAll()
  }
})

watch(roomsExpanded, async () => {
  await nextTick()
  revealAll()
})

onMounted(async () => {
  // Only hide content for scroll-reveal once we know JS is running.
  if (pageEl.value) pageEl.value.classList.add('is-reveal-ready')

  revealAll()
  await fetchRooms()
  await nextTick()
  revealAll()
})

onBeforeUnmount(() => {
  if (revealObserver) revealObserver.disconnect()
  revealObserver = null
})
</script>

<style scoped>
/* =========================================================================
   LaBertha Villa — Hotel
   Modern luxury redesign. Scoped styles; uses the site's global tokens.
   ========================================================================= */

.hotel-page {
  /* Local palette layered on the global brand tokens */
  --h-ink: #14110f;
  --h-ink-2: #1d1815;
  --h-cream: #faf6f0;
  --h-cream-2: #f3ece2;
  --h-ivory: #fffdf9;
  --h-orange: var(--primary, #d76f02);
  --h-orange-dark: #a85101;
  --h-gold: var(--accent, #d4af37);
  --h-gold-soft: rgba(212, 175, 55, 0.18);
  --h-text: #3c342e;
  --h-muted: #7c7168;
  --h-line: rgba(20, 17, 15, 0.09);
  --h-radius: 24px;
  --h-shadow: 0 24px 60px -40px rgba(20, 17, 15, 0.35);
  --h-shadow-lift: 0 44px 90px -44px rgba(20, 17, 15, 0.5);

  background: var(--h-cream);
  color: var(--h-text);
  overflow-x: hidden;
  position: relative;
}

.hotel-page :deep(h1),
.hotel-page h1,
.hotel-page h2,
.hotel-page h3,
.hotel-page h4 {
  color: var(--h-ink);
  font-family: var(--font-serif);
  letter-spacing: -0.01em;
}

.container {
  width: 100%;
  max-width: 1240px;
  margin: 0 auto;
  padding: 0 1.25rem;
}

.section {
  padding: clamp(4.5rem, 8vw, 7.5rem) 0;
  scroll-margin-top: 88px;
}

/* ------------------------------ Hero ------------------------------------ */

.h-hero {
  position: relative;
  min-height: clamp(640px, 94vh, 900px);
  display: flex;
  align-items: center;
  isolation: isolate;
  color: #fff;
  scroll-margin-top: 0;
}

.h-hero__img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transform: scale(1.04);
  animation: hKenBurns 26s ease-in-out infinite alternate;
  z-index: -3;
}

@keyframes hKenBurns {
  from { transform: scale(1.04) translate3d(0, 0, 0); }
  to   { transform: scale(1.12) translate3d(-1.2%, -0.8%, 0); }
}

.h-hero__overlay {
  position: absolute;
  inset: 0;
  z-index: -2;
  background:
    radial-gradient(110% 75% at 12% 18%, rgba(212, 175, 55, 0.2) 0%, transparent 55%),
    linear-gradient(90deg, rgba(10, 9, 8, 0.94) 0%, rgba(12, 11, 10, 0.78) 42%, rgba(12, 11, 10, 0.42) 72%, rgba(12, 11, 10, 0.55) 100%),
    linear-gradient(to top, rgba(10, 9, 8, 0.65) 0%, transparent 45%);
}

.h-hero__glow {
  position: absolute;
  inset: auto auto -30% -10%;
  width: 55vw;
  height: 55vw;
  max-width: 720px;
  max-height: 720px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(212, 175, 55, 0.14), transparent 65%);
  filter: blur(40px);
  z-index: -1;
  pointer-events: none;
  animation: hFloat 14s ease-in-out infinite alternate;
}

@keyframes hFloat {
  from { transform: translate3d(0, 0, 0); }
  to   { transform: translate3d(4%, -6%, 0); }
}

.h-hero__inner {
  position: relative;
  z-index: 1;
  padding-top: clamp(7rem, 12vh, 9rem);
  padding-bottom: clamp(5rem, 10vh, 7rem);
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr);
  gap: clamp(2rem, 5vw, 4.5rem);
  align-items: end;
  width: 100%;
  max-width: 1240px;
  margin: 0 auto;
  padding-left: 1.25rem;
  padding-right: 1.25rem;
}

.h-hero__copy {
  max-width: 640px;
}

.h-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  padding: 0.45rem 0.95rem;
  border-radius: var(--rounded-full, 9999px);
  border: 1px solid rgba(212, 175, 55, 0.45);
  background: rgba(255, 255, 255, 0.06);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  color: var(--h-gold);
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  margin-bottom: 1.4rem;
}

.h-eyebrow::before {
  content: "";
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--h-gold);
  box-shadow: 0 0 12px rgba(212, 175, 55, 0.9);
}

.h-hero h1 {
  color: #fff;
  font-size: clamp(2.6rem, 6vw, 4.8rem);
  line-height: 1.04;
  margin: 0 0 1.3rem;
  max-width: 15ch;
}

.h-hero__copy > p {
  color: rgba(255, 255, 255, 0.82);
  font-size: clamp(1rem, 1.4vw, 1.15rem);
  line-height: 1.75;
  margin: 0 0 2.1rem;
  max-width: 540px;
}

.h-hero__actions {
  display: flex;
  gap: 0.9rem;
  flex-wrap: wrap;
}

/* Buttons ------------------------------------------------------------------ */

.hotel-page .btn {
  border-radius: 9999px;
  font-weight: 700;
  letter-spacing: 0.01em;
  gap: 0.55rem;
}

.hotel-page .btn i {
  font-size: 0.85em;
  transition: transform 0.25s ease;
}

.hotel-page .btn-primary {
  background: var(--h-orange);
  color: #fff;
  box-shadow: 0 18px 40px -18px rgba(215, 111, 2, 0.65);
}

.hotel-page .btn-primary:hover {
  background: var(--h-gold);
  color: var(--h-ink);
  transform: translateY(-3px);
  box-shadow: 0 24px 50px -20px rgba(212, 175, 55, 0.55);
}

.hotel-page .btn-primary:hover i {
  transform: translateX(3px);
}

.hotel-page a[href="#rooms"].btn-primary i {
  transform: translateY(1px);
}

.hotel-page a[href="#rooms"].btn-primary:hover i {
  transform: translateY(3px);
}

.btn-ghost {
  background: rgba(255, 255, 255, 0.07);
  color: #fff;
  border: 1px solid rgba(255, 255, 255, 0.38);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
}

.btn-ghost:hover {
  background: rgba(255, 255, 255, 0.16);
  border-color: rgba(255, 255, 255, 0.65);
  transform: translateY(-3px);
}

.hotel-page .btn-outline {
  border: 1.5px solid rgba(212, 175, 55, 0.55);
  color: var(--h-orange-dark);
  background: transparent;
}

.hotel-page .btn-outline:hover {
  background: var(--h-gold);
  border-color: var(--h-gold);
  color: var(--h-ink);
  transform: translateY(-3px);
}

.hotel-page .btn-outline:hover i {
  transform: translateX(3px);
}

.hotel-page .btn-secondary {
  background: var(--h-gold);
  color: var(--h-ink);
  box-shadow: 0 18px 40px -18px rgba(212, 175, 55, 0.55);
}

.hotel-page .btn-secondary:hover {
  transform: translateY(-3px);
  box-shadow: 0 24px 50px -20px rgba(212, 175, 55, 0.7);
}

/* Hero stats ---------------------------------------------------------------- */

.h-stats {
  display: grid;
  gap: 1.1rem;
  padding: 1.5rem 1.6rem;
  border-radius: var(--h-radius);
  background: rgba(255, 255, 255, 0.07);
  border: 1px solid rgba(255, 255, 255, 0.16);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  box-shadow: 0 30px 60px -30px rgba(0, 0, 0, 0.5);
}

.h-stat {
  display: grid;
  gap: 0.2rem;
  padding-bottom: 1.1rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.14);
}

.h-stat:last-child {
  padding-bottom: 0;
  border-bottom: none;
}

.h-stat strong {
  font-family: var(--font-serif);
  font-size: clamp(1.45rem, 2.4vw, 1.9rem);
  color: var(--h-gold);
  line-height: 1.15;
}

.h-stat span {
  font-size: 0.82rem;
  color: rgba(255, 255, 255, 0.72);
  letter-spacing: 0.02em;
}

.h-scroll {
  position: absolute;
  bottom: 1.6rem;
  left: 50%;
  transform: translateX(-50%);
  z-index: 1;
  width: 46px;
  height: 46px;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.32);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--h-gold);
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
}

.h-scroll i {
  animation: hBounce 1.9s ease-in-out infinite;
}

@keyframes hBounce {
  0%, 100% { transform: translateY(-3px); opacity: 0.6; }
  50%      { transform: translateY(3px); opacity: 1; }
}

/* ------------------------------ Kickers ----------------------------------- */

.kicker {
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  color: var(--h-orange);
  font-weight: 800;
  font-size: 0.72rem;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  margin-bottom: 0.9rem;
}

.kicker::before {
  content: "";
  width: 28px;
  height: 1px;
  background: currentColor;
  opacity: 0.6;
}

.kicker-light {
  color: var(--h-gold);
}

.section-head {
  max-width: 720px;
  margin: 0 auto clamp(2.5rem, 5vw, 3.5rem);
  text-align: center;
}

.section-head h2,
.intro-copy h2,
.exp-copy h2,
.hotel-cta h2 {
  font-size: clamp(1.95rem, 4vw, 3.1rem);
  line-height: 1.12;
  margin: 0 0 0.9rem;
}

.section-head p {
  margin: 0;
  color: var(--h-muted);
  font-size: 1.03rem;
  line-height: 1.75;
}

/* Check list ---------------------------------------------------------------- */

.check-list {
  list-style: none;
  padding: 0;
  margin: 0 0 1.8rem;
  display: grid;
  gap: 0.75rem;
}

.check-list li {
  display: flex;
  align-items: flex-start;
  gap: 0.7rem;
  color: var(--h-text);
  font-weight: 600;
}

.check-list li i {
  color: var(--h-orange);
  margin-top: 0.3rem;
  font-size: 0.9rem;
}

/* ------------------------------ Intro ------------------------------------- */

.intro {
  background: var(--h-ivory);
  position: relative;
}

.intro-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: clamp(2rem, 5vw, 4.5rem);
  align-items: center;
}

.intro-media {
  position: relative;
  border-radius: var(--h-radius);
  overflow: hidden;
  box-shadow: var(--h-shadow-lift);
}

.intro-media img {
  width: 100%;
  height: 100%;
  min-height: 460px;
  display: block;
  object-fit: cover;
  border-radius: var(--h-radius);
  transition: transform 0.8s cubic-bezier(0.22, 0.61, 0.36, 1);
  position: relative;
  z-index: 1;
}

.intro-media:hover img {
  transform: scale(1.04);
}

.intro-badge {
  position: absolute;
  right: clamp(1.4rem, 3vw, 2.4rem);
  bottom: clamp(1.4rem, 3vw, 2.4rem);
  display: flex;
  align-items: center;
  gap: 0.6rem;
  background: rgba(255, 255, 255, 0.94);
  color: var(--h-ink);
  padding: 0.7rem 1.1rem;
  border-radius: var(--rounded-full, 9999px);
  font-weight: 800;
  font-size: 0.88rem;
  box-shadow: 0 18px 40px -18px rgba(20, 17, 15, 0.5);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  z-index: 2;
}

.intro-badge i {
  color: var(--h-gold);
}

.intro-copy h2 {
  margin-top: 0.2rem;
}

.intro-copy p {
  color: var(--h-muted);
  line-height: 1.8;
  margin: 0 0 1.1rem;
}

/* ------------------------------ Rooms ------------------------------------- */

.rooms {
  background: var(--h-cream);
  position: relative;
}

.rooms-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: clamp(1.1rem, 2vw, 1.6rem);
}

.room-card {
  background: var(--h-ivory);
  border: 1px solid var(--h-line);
  border-radius: var(--h-radius);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  transition: transform 0.45s cubic-bezier(0.22, 0.61, 0.36, 1), box-shadow 0.45s ease, border-color 0.45s ease;
  box-shadow: var(--h-shadow);
  position: relative;
}

.room-card::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.7);
}

.room-card:hover {
  transform: translateY(-8px);
  box-shadow: var(--h-shadow-lift);
  border-color: rgba(212, 175, 55, 0.45);
}

.room-media {
  position: relative;
  height: 262px;
  overflow: hidden;
}

.room-media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.9s cubic-bezier(0.22, 0.61, 0.36, 1);
}

.room-card:hover .room-media img {
  transform: scale(1.08);
}

.room-media::after {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, rgba(12, 11, 10, 0.5) 0%, transparent 55%);
  opacity: 0.75;
  transition: opacity 0.4s ease;
}

.room-card:hover .room-media::after {
  opacity: 1;
}

.room-tag {
  position: absolute;
  top: 0.9rem;
  left: 0.9rem;
  background: rgba(12, 11, 10, 0.72);
  color: var(--h-gold);
  border: 1px solid rgba(212, 175, 55, 0.35);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  font-size: 0.7rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  padding: 0.4rem 0.8rem;
  border-radius: var(--rounded-full, 9999px);
  z-index: 1;
}

.room-body {
  padding: clamp(1.1rem, 2vw, 1.5rem);
  display: flex;
  flex-direction: column;
  flex: 1;
}

.room-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.5rem;
  margin-bottom: 0.45rem;
}

.room-head h3 {
  font-size: 1.28rem;
  margin: 0;
  color: var(--h-ink);
}

.room-capacity {
  color: var(--h-muted);
  font-size: 0.78rem;
  font-weight: 700;
  white-space: nowrap;
}

.room-capacity i {
  color: var(--h-orange);
  margin-right: 0.3rem;
}

.room-meta {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  color: var(--h-muted);
  font-size: 0.8rem;
  margin: 0 0 1.05rem;
}

.room-meta i {
  color: var(--h-gold);
}

.room-services {
  list-style: none;
  padding: 0;
  margin: 0 0 1.35rem;
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
}

.room-services li {
  background: var(--h-cream);
  color: var(--h-text);
  border: 1px solid var(--h-line);
  border-radius: var(--rounded-full, 9999px);
  padding: 0.32rem 0.7rem;
  font-size: 0.74rem;
  font-weight: 600;
}

.room-services li:has(.see-more) {
  background: transparent;
  border-color: transparent;
  padding: 0.32rem 0;
}

.see-more {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  color: var(--h-orange);
  font-weight: 800;
  font-size: 0.74rem;
  text-decoration: underline;
  text-underline-offset: 2px;
  cursor: pointer;
}

.see-more i {
  font-size: 0.62rem;
}

.room-footer {
  margin-top: auto;
  padding-top: 1.1rem;
  border-top: 1px solid var(--h-line);
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 0.75rem;
}

.room-price small {
  display: block;
  color: var(--h-muted);
  font-size: 0.7rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  margin-bottom: 0.15rem;
}

.room-price__value {
  display: inline-block;
}

.room-price__value strong {
  font-family: var(--font-serif);
  font-size: 1.45rem;
  color: var(--h-orange);
  letter-spacing: -0.01em;
}

.room-price__night {
  color: var(--h-muted);
  font-size: 0.78rem;
  margin-left: 0.15rem;
}

.rooms-toggle-wrap {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: clamp(1.8rem, 3.5vw, 2.6rem);
}

.rooms-toggle {
  background: var(--h-ink);
  color: var(--h-gold);
  border: 1px solid rgba(212, 175, 55, 0.4);
  padding: 0.95rem 1.8rem;
  font-size: 0.92rem;
  letter-spacing: 0.02em;
  box-shadow: 0 18px 40px -24px rgba(20, 17, 15, 0.55);
}

.rooms-toggle:hover {
  background: var(--h-gold);
  border-color: var(--h-gold);
  color: var(--h-ink);
  transform: translateY(-3px);
  box-shadow: 0 24px 50px -24px rgba(212, 175, 55, 0.55);
}

.rooms-toggle i {
  font-size: 0.78rem;
  transition: transform 0.25s ease;
}

.rooms-note {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  text-align: center;
  color: var(--h-muted);
  font-size: 0.85rem;
  margin: clamp(1.6rem, 3vw, 2.2rem) 0 0;
}

.rooms-note i {
  color: var(--h-orange);
}

.rooms-empty {
  text-align: center;
  padding: clamp(2.5rem, 5vw, 3.5rem) 1.5rem;
  border: 1px dashed var(--gray-300, #cbd5e1);
  border-radius: var(--h-radius);
  background: var(--h-ivory);
}

.rooms-empty__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 72px;
  height: 72px;
  border-radius: 50%;
  background: var(--h-gold-soft);
  color: var(--h-orange);
  font-size: 1.8rem;
  margin-bottom: 1rem;
}

.rooms-empty h3 {
  font-family: var(--font-serif);
  margin: 0 0 0.5rem;
}

.rooms-empty p {
  color: var(--h-muted);
  margin: 0 0 1.3rem;
  max-width: 460px;
  margin-left: auto;
  margin-right: auto;
}

/* Loading placeholders */
.room-skeleton {
  pointer-events: none;
}

.room-skeleton::after { display: none; }

.skeleton-media,
.skeleton-line {
  background: linear-gradient(90deg, #efe9df 25%, #e4dccf 37%, #efe9df 63%);
  background-size: 400% 100%;
  animation: hShimmer 1.4s ease infinite;
  border-radius: var(--rounded-md, 0.5rem);
}

.skeleton-media {
  height: 262px;
  border-radius: 0;
}

.skeleton-line {
  height: 12px;
  margin-bottom: 0.7rem;
}

.skeleton-w-70 { width: 70%; }
.skeleton-w-60 { width: 60%; }
.skeleton-w-50 { width: 50%; }
.skeleton-w-40 { width: 40%; }

@keyframes hShimmer {
  0% { background-position: 100% 0; }
  100% { background-position: 0 0; }
}

/* ------------------------------ Amenities --------------------------------- */

.amenities {
  background: var(--h-cream-2);
  position: relative;
}

.amenities-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: clamp(1rem, 1.6vw, 1.4rem);
}

.amenity {
  background: var(--h-ivory);
  border: 1px solid var(--h-line);
  border-radius: 20px;
  padding: clamp(1.3rem, 2.2vw, 1.7rem);
  display: flex;
  align-items: flex-start;
  gap: 1rem;
  transition: transform 0.4s cubic-bezier(0.22, 0.61, 0.36, 1), box-shadow 0.4s ease, border-color 0.4s ease;
  box-shadow: 0 18px 44px -36px rgba(20, 17, 15, 0.4);
}

.amenity:hover {
  transform: translateY(-5px);
  box-shadow: var(--h-shadow-lift);
  border-color: rgba(212, 175, 55, 0.4);
}

.amenity-icon {
  width: 52px;
  height: 52px;
  flex-shrink: 0;
  border-radius: 14px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, rgba(212, 175, 55, 0.24), rgba(215, 111, 2, 0.14));
  color: var(--h-orange);
  font-size: 1.2rem;
  transition: transform 0.4s ease, background 0.4s ease;
}

.amenity:hover .amenity-icon {
  transform: scale(1.08) rotate(-3deg);
}

.amenity h3 {
  font-size: 1.05rem;
  color: var(--h-ink);
  margin: 0 0 0.4rem;
  font-family: var(--font-sans);
  font-weight: 800;
  letter-spacing: 0;
}

.amenity p {
  color: var(--h-muted);
  font-size: 0.88rem;
  line-height: 1.6;
  margin: 0;
}

/* ------------------------------ Experience -------------------------------- */

.experience {
  background:
    radial-gradient(90% 120% at 85% 0%, rgba(212, 175, 55, 0.12), transparent 55%),
    var(--h-ink);
  padding: clamp(4.5rem, 8vw, 7.5rem) 0;
  color: rgba(255, 255, 255, 0.85);
  scroll-margin-top: 88px;
}

.experience h2,
.experience h3 {
  color: #fff;
}

.experience-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: clamp(2rem, 5vw, 4.5rem);
  align-items: center;
}

.exp-mosaic {
  display: grid;
  grid-template-columns: 1fr 1fr;
  grid-template-rows: 1fr 1fr;
  gap: 0.9rem;
  height: 100%;
  min-height: 420px;
  border-radius: var(--h-radius);
  padding: 0.55rem;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.exp-mosaic img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 14px;
  display: block;
  transition: transform 0.6s ease;
}

.exp-mosaic img:first-child {
  grid-row: span 2;
}

.exp-mosaic img:hover {
  transform: scale(1.03);
}

.exp-copy h2 {
  font-size: clamp(1.95rem, 4vw, 3.1rem);
  margin: 0.2rem 0 1rem;
}

.exp-copy > p {
  color: rgba(255, 255, 255, 0.72);
  line-height: 1.8;
  margin: 0 0 1.6rem;
}

.check-list-light li {
  color: rgba(255, 255, 255, 0.9);
}

.check-list-light li i {
  color: var(--h-gold);
}

/* ------------------------------ CTA --------------------------------------- */

.cta-section {
  padding-top: clamp(3.5rem, 6vw, 5rem);
  background: var(--h-cream);
}

.hotel-cta {
  position: relative;
  overflow: hidden;
  border-radius: clamp(24px, 3vw, 32px);
  padding: clamp(2rem, 4.5vw, 3.6rem);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: clamp(1.5rem, 3vw, 2.5rem);
  flex-wrap: wrap;
  background:
    radial-gradient(120% 160% at 0% 0%, rgba(212, 175, 55, 0.22) 0%, transparent 55%),
    radial-gradient(100% 140% at 100% 100%, rgba(215, 111, 2, 0.18) 0%, transparent 55%),
    linear-gradient(135deg, var(--h-ink) 0%, var(--h-ink-2) 100%);
  color: rgba(255, 255, 255, 0.85);
  box-shadow: 0 50px 100px -50px rgba(20, 17, 15, 0.6);
  border: 1px solid rgba(212, 175, 55, 0.18);
}

.hotel-cta__pattern {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background-image:
    linear-gradient(rgba(255, 255, 255, 0.045) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 255, 255, 0.045) 1px, transparent 1px);
  background-size: 46px 46px;
  mask-image: radial-gradient(120% 120% at 50% 0%, #000 30%, transparent 75%);
  -webkit-mask-image: radial-gradient(120% 120% at 50% 0%, #000 30%, transparent 75%);
  opacity: 0.6;
}

.hotel-cta__copy {
  position: relative;
  z-index: 1;
  max-width: 640px;
}

.hotel-cta h2 {
  color: #fff;
  margin-bottom: 0.6rem;
}

.hotel-cta p {
  color: rgba(255, 255, 255, 0.72);
  line-height: 1.7;
  margin: 0;
}

.cta-actions {
  position: relative;
  z-index: 1;
  display: flex;
  gap: 0.8rem;
  flex-wrap: wrap;
  flex-shrink: 0;
}

.hotel-cta .btn-outline {
  border-color: rgba(212, 175, 55, 0.55);
  color: var(--h-gold);
}

.hotel-cta .btn-outline:hover {
  background: var(--h-gold);
  border-color: var(--h-gold);
  color: var(--h-ink);
}

/* ------------------------------ Location ---------------------------------- */

.location {
  background: var(--h-ivory);
  padding-bottom: clamp(4.5rem, 8vw, 7rem);
}

.location-card {
  display: grid;
  grid-template-columns: 1.4fr 1fr;
  background: #fff;
  border: 1px solid var(--h-line);
  border-radius: var(--h-radius);
  overflow: hidden;
  box-shadow: var(--h-shadow-lift);
}

.map {
  padding: 0.7rem;
  min-height: 380px;
  background: var(--h-cream);
}

.map iframe {
  width: 100%;
  height: 100%;
  min-height: 360px;
  border: 0;
  border-radius: 14px;
  filter: saturate(0.92);
}

.location-info {
  padding: clamp(1.6rem, 3vw, 2.6rem);
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 1.4rem;
  background: var(--h-ivory);
}

.info-row {
  display: flex;
  align-items: flex-start;
  gap: 1rem;
}

.info-icon {
  width: 44px;
  height: 44px;
  flex-shrink: 0;
  border-radius: 12px;
  background: var(--h-gold-soft);
  color: var(--h-orange);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.info-row small {
  display: block;
  color: var(--h-muted);
  text-transform: uppercase;
  letter-spacing: 0.08em;
  font-size: 0.7rem;
  margin-bottom: 0.25rem;
}

.info-row strong {
  color: var(--h-ink);
  font-size: 0.98rem;
  line-height: 1.5;
}

.location-btn {
  align-self: flex-start;
  margin-top: 0.4rem;
}

/* ------------------------------ Reveal ------------------------------------ */
/* Content is visible by default; scroll-reveal only applies once JS is ready. */

.reveal {
  opacity: 1;
  transform: none;
}

.hotel-page.is-reveal-ready .reveal {
  opacity: 0;
  transform: translateY(30px);
  transition:
    opacity 0.8s cubic-bezier(0.22, 0.61, 0.36, 1),
    transform 0.8s cubic-bezier(0.22, 0.61, 0.36, 1);
  transition-delay: var(--reveal-delay, 0s);
  will-change: opacity, transform;
}

.hotel-page.is-reveal-ready .reveal.is-visible {
  opacity: 1;
  transform: none;
}

/* ------------------------------ Responsive -------------------------------- */

@media (max-width: 980px) {
  .h-hero__inner,
  .intro-grid,
  .experience-grid,
  .location-card {
    grid-template-columns: 1fr;
  }

  .h-hero {
    min-height: auto;
  }

  .h-hero__inner {
    align-items: start;
    padding-top: clamp(6.5rem, 14vh, 8rem);
    padding-bottom: 5rem;
  }

  .h-hero h1 {
    max-width: 18ch;
  }

  .h-stats {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 1rem;
  }

  .h-stat {
    padding-bottom: 0;
    border-bottom: none;
    border-right: 1px solid rgba(255, 255, 255, 0.14);
    padding-right: 1rem;
  }

  .h-stat:last-child {
    border-right: none;
    padding-right: 0;
  }

  .intro-media img {
    min-height: 380px;
  }

  .exp-mosaic {
    min-height: 340px;
  }

  .h-scroll { display: none; }
}

@media (max-width: 620px) {
  .h-hero__actions .btn {
    width: 100%;
    justify-content: center;
  }

  .h-stats {
    grid-template-columns: 1fr;
  }

  .h-stat {
    border-right: none;
    border-bottom: 1px solid rgba(255, 255, 255, 0.14);
    padding-bottom: 0.9rem;
    padding-right: 0;
  }

  .h-stat:last-child {
    border-bottom: none;
    padding-bottom: 0;
  }

  .room-footer {
    flex-direction: column;
    align-items: stretch;
  }

  .room-footer .btn {
    width: 100%;
    justify-content: center;
  }

  .hotel-cta .btn {
    width: 100%;
    justify-content: center;
  }

  .cta-actions { width: 100%; }

  .rooms-grid {
    grid-template-columns: 1fr;
  }
}

/* ------------------------------ Motion prefs ------------------------------ */

@media (prefers-reduced-motion: reduce) {
  .hotel-page *,
  .hotel-page *::before,
  .hotel-page *::after {
    animation-duration: 0.001ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.001ms !important;
  }

  .reveal,
  .hotel-page.is-reveal-ready .reveal {
    opacity: 1;
    transform: none;
    transition: none;
  }

  .h-hero__img {
    animation: none;
    transform: none;
  }
}
</style>
