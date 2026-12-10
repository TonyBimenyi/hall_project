<template>
  <div class="hotel-page">
    <!-- HERO -->
    <section class="hotel-hero">
      <div class="hero-bg"></div>
      <div class="hero-overlay"></div>
      <div class="hero-inner container">
        <span class="eyebrow">{{ t('hotel.hero.eyebrow') }}</span>
        <h1>{{ t('hotel.hero.title') }}</h1>
        <p>{{ t('hotel.hero.subtitle') }}</p>
        <div class="hero-actions">
          <a href="#rooms" class="btn btn-secondary">{{ t('hotel.hero.exploreRooms') }}</a>
          <NuxtLink :to="localePath('/contact')" class="btn hero-ghost">{{ t('hotel.hero.contactUs') }}</NuxtLink>
        </div>
        <div class="hero-stats">
          <div class="hero-stat">
            <strong>{{ rooms.length || '—' }}</strong>
            <span>{{ t('hotel.hero.statRoomsLabel') }}</span>
          </div>
          <div class="hero-stat">
            <strong>{{ t('hotel.hero.statServiceValue') }}</strong>
            <span>{{ t('hotel.hero.statServiceLabel') }}</span>
          </div>
          <div class="hero-stat">
            <strong>{{ t('hotel.hero.statPlaceValue') }}</strong>
            <span>{{ t('hotel.hero.statPlaceLabel') }}</span>
          </div>
        </div>
      </div>
    </section>

    <!-- INTRO -->
    <section class="section intro">
      <div class="container intro-grid">
        <div class="intro-media">
          <img src="https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1200&q=80" alt="LaBertha Villa room" loading="lazy" />
          <div class="intro-badge">
            <i class="fas fa-star"></i>
            <span>{{ t('hotel.intro.kicker') }}</span>
          </div>
        </div>
        <div class="intro-copy">
          <span class="kicker">{{ t('hotel.intro.kicker') }}</span>
          <h2>{{ t('hotel.intro.title') }}</h2>
          <p>{{ t('hotel.intro.text1') }}</p>
          <p>{{ t('hotel.intro.text2') }}</p>
          <ul class="check-list">
            <li v-for="point in introPoints" :key="point">
              <i class="fas fa-circle-check"></i>{{ t(`hotel.intro.points.${point}`) }}
            </li>
          </ul>
          <NuxtLink :to="localePath('/hotel/booking')" class="btn btn-primary">{{ t('hotel.intro.cta') }}</NuxtLink>
        </div>
      </div>
    </section>

    <!-- ROOMS (live data from the database) -->
    <section id="rooms" class="section rooms">
      <div class="container">
        <div class="section-head">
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
            <article v-for="room in displayRooms" :key="room.id" class="room-card">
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
                <p class="room-meta"><i class="fas fa-door-number"></i>{{ t('hotel.rooms.roomNumber') }} {{ room.room_number }}</p>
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
                    <strong>{{ room.price }}</strong>
                    <span>/ {{ t('hotel.rooms.night') }}</span>
                  </div>
                  <NuxtLink
                    :to="localePath({ path: '/hotel/booking', query: { room: String(room.id) } })"
                    class="btn btn-primary btn-sm"
                  >
                    {{ t('hotel.rooms.book') }}
                  </NuxtLink>
                </div>
              </div>
            </article>
          </div>

          <div v-else class="rooms-empty">
            <i class="fas fa-bed"></i>
            <h3>{{ t('hotel.rooms.empty.title') }}</h3>
            <p>{{ t('hotel.rooms.empty.text') }}</p>
            <NuxtLink :to="localePath('/contact')" class="btn btn-outline">{{ t('hotel.rooms.empty.cta') }}</NuxtLink>
          </div>
        </template>

        <p class="rooms-note"><i class="fas fa-circle-info"></i>{{ t('hotel.rooms.note') }}</p>
      </div>
    </section>

    <!-- AMENITIES -->
    <section class="section amenities">
      <div class="container">
        <div class="section-head">
          <span class="kicker">{{ t('hotel.amenities.kicker') }}</span>
          <h2>{{ t('hotel.amenities.title') }}</h2>
          <p>{{ t('hotel.amenities.subtitle') }}</p>
        </div>
        <div class="amenities-grid">
          <article v-for="item in amenities" :key="item.key" class="amenity">
            <span class="amenity-icon"><i :class="item.icon"></i></span>
            <h3>{{ item.title }}</h3>
            <p>{{ item.text }}</p>
          </article>
        </div>
      </div>
    </section>

    <!-- EXPERIENCE -->
    <section class="experience">
      <div class="container experience-grid">
        <div class="exp-mosaic">
          <img v-for="image in experienceImages" :key="image" :src="image" alt="LaBertha Villa experience" loading="lazy" />
        </div>
        <div class="exp-copy">
          <span class="kicker kicker-light">{{ t('hotel.experience.kicker') }}</span>
          <h2>{{ t('hotel.experience.title') }}</h2>
          <p>{{ t('hotel.experience.text') }}</p>
          <ul class="check-list check-list-light">
            <li v-for="point in experiencePoints" :key="point">
              <i class="fas fa-circle-check"></i>{{ t(`hotel.experience.points.${point}`) }}
            </li>
          </ul>
          <NuxtLink :to="localePath('/gallery')" class="btn btn-secondary">{{ t('hotel.experience.cta') }}</NuxtLink>
        </div>
      </div>
    </section>

    <!-- CTA -->
    <section class="section cta-section">
      <div class="container">
        <div class="hotel-cta">
          <div>
            <h2>{{ t('hotel.cta.title') }}</h2>
            <p>{{ t('hotel.cta.text') }}</p>
          </div>
          <div class="cta-actions">
            <NuxtLink :to="localePath('/hotel/booking')" class="btn btn-primary">{{ t('hotel.cta.book') }}</NuxtLink>
            <NuxtLink :to="localePath('/contact')" class="btn btn-outline">{{ t('hotel.cta.contact') }}</NuxtLink>
          </div>
        </div>
      </div>
    </section>

    <!-- LOCATION -->
    <section class="section location">
      <div class="container">
        <div class="section-head">
          <span class="kicker">{{ t('hotel.location.kicker') }}</span>
          <h2>{{ t('hotel.location.title') }}</h2>
          <p>{{ t('hotel.location.subtitle') }}</p>
        </div>
        <div class="location-card">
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
            <NuxtLink :to="localePath('/contact')" class="btn btn-outline btn-sm location-btn">
              {{ t('hotel.hero.contactUs') }}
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

const amenities = computed(() =>
  ['wifi', 'breakfast', 'parking', 'security', 'restaurant', 'housekeeping', 'events', 'reception'].map((key) => ({
    key,
    icon: t(`hotel.amenities.items.${key}.icon`),
    title: t(`hotel.amenities.items.${key}.title`),
    text: t(`hotel.amenities.items.${key}.text`)
  }))
)

const experienceImages = [
  'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=900&q=80'
]

const lat = -2.8778673
const lon = 29.1145199
const mapSrc = computed(() => {
  const bbox = `${lon - 0.02}%2C${lat - 0.02}%2C${lon + 0.02}%2C${lat + 0.02}`
  return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat}%2C${lon}`
})

onMounted(fetchRooms)
</script>

<style scoped>
.hotel-page {
  background: var(--gray-50);
  overflow: hidden;
}

.container {
  width: 100%;
  max-width: 1240px;
  margin: 0 auto;
  padding: 0 1rem;
}

/* Shared building blocks */
.kicker {
  display: inline-block;
  color: var(--primary);
  font-weight: 800;
  font-size: 0.78rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  margin-bottom: 0.7rem;
}

.kicker-light {
  color: var(--accent);
}

.section {
  padding: clamp(3.5rem, 7vw, 6rem) 0;
}

.section-head {
  max-width: 720px;
  margin: 0 auto 2.5rem;
  text-align: center;
}

.section-head h2,
.intro-copy h2,
.exp-copy h2,
.hotel-cta h2 {
  font-family: var(--font-serif);
  color: var(--gray-900);
  line-height: 1.2;
  margin: 0 0 0.8rem;
}

.section-head h2 {
  font-size: clamp(1.9rem, 4vw, 2.7rem);
}

.section-head p {
  margin: 0;
  color: var(--gray-500);
  font-size: 1.02rem;
  line-height: 1.7;
}

.check-list {
  list-style: none;
  padding: 0;
  margin: 0 0 1.6rem;
  display: grid;
  gap: 0.7rem;
}

.check-list li {
  display: flex;
  align-items: flex-start;
  gap: 0.65rem;
  color: var(--gray-700);
  font-weight: 600;
}

.check-list li i {
  color: var(--primary);
  margin-top: 0.15rem;
}

/* Hero */
.hotel-hero {
  position: relative;
  min-height: clamp(540px, 88vh, 820px);
  display: flex;
  align-items: center;
}

.hero-bg {
  position: absolute;
  inset: 0;
  background: url('https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=2000&q=80') center / cover no-repeat;
}

.hero-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, rgba(10, 18, 40, 0.92) 0%, rgba(15, 23, 42, 0.7) 55%, rgba(15, 23, 42, 0.35) 100%);
}

.hero-inner {
  position: relative;
  z-index: 1;
  padding-top: 72px;
  color: #fff;
  max-width: 900px;
}

.eyebrow {
  display: inline-block;
  color: var(--accent);
  font-weight: 800;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  font-size: 0.8rem;
  margin-bottom: 1.1rem;
}

.hero-inner h1 {
  font-family: var(--font-serif);
  font-size: clamp(2.4rem, 6vw, 4.4rem);
  line-height: 1.08;
  margin: 0 0 1.1rem;
  color: #fff;
}

.hero-inner > p {
  max-width: 640px;
  font-size: clamp(1rem, 2vw, 1.2rem);
  line-height: 1.7;
  color: rgba(255, 255, 255, 0.85);
  margin: 0 0 2rem;
}

.hero-actions {
  display: flex;
  gap: 0.8rem;
  flex-wrap: wrap;
  margin-bottom: 3rem;
}

.hero-ghost {
  background: rgba(255, 255, 255, 0.08);
  color: #fff;
  border: 1px solid rgba(255, 255, 255, 0.4);
  backdrop-filter: blur(4px);
}

.hero-ghost:hover {
  background: rgba(255, 255, 255, 0.18);
}

.hero-stats {
  display: flex;
  gap: 2.5rem;
  flex-wrap: wrap;
  padding-top: 1.6rem;
  border-top: 1px solid rgba(255, 255, 255, 0.18);
}

.hero-stat {
  display: grid;
  gap: 0.15rem;
}

.hero-stat strong {
  font-family: var(--font-serif);
  font-size: 1.7rem;
  color: var(--accent);
}

.hero-stat span {
  font-size: 0.82rem;
  color: rgba(255, 255, 255, 0.75);
}

/* Intro */
.intro-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: clamp(2rem, 5vw, 4.5rem);
  align-items: center;
}

.intro-media {
  position: relative;
  border-radius: var(--rounded-2xl);
  overflow: hidden;
  box-shadow: var(--shadow-xl);
}

.intro-media img {
  width: 100%;
  height: 100%;
  min-height: 420px;
  display: block;
  object-fit: cover;
}

.intro-badge {
  position: absolute;
  right: 1.2rem;
  bottom: 1.2rem;
  display: flex;
  align-items: center;
  gap: 0.6rem;
  background: rgba(255, 255, 255, 0.95);
  color: var(--gray-900);
  padding: 0.7rem 1rem;
  border-radius: var(--rounded-full);
  font-weight: 800;
  box-shadow: var(--shadow-lg);
}

.intro-badge i {
  color: var(--accent);
}

.intro-copy h2 {
  font-size: clamp(1.9rem, 4vw, 2.7rem);
}

.intro-copy p {
  color: var(--gray-500);
  line-height: 1.75;
  margin: 0 0 1rem;
}

/* Rooms */
.rooms {
  background: #fff;
}

.rooms-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(290px, 1fr));
  gap: 1.5rem;
}

.room-card {
  background: var(--gray-50);
  border: 1px solid var(--gray-200);
  border-radius: var(--rounded-xl);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  transition: var(--transition-all);
}

.room-card:hover {
  transform: translateY(-6px);
  box-shadow: var(--shadow-lg);
  border-color: rgba(212, 175, 55, 0.5);
}

.room-media {
  position: relative;
  height: 210px;
  overflow: hidden;
}

.room-media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: var(--transition-slow);
}

.room-card:hover .room-media img {
  transform: scale(1.06);
}

.room-tag {
  position: absolute;
  top: 0.9rem;
  left: 0.9rem;
  background: var(--accent);
  color: var(--gray-900);
  font-size: 0.72rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  padding: 0.35rem 0.7rem;
  border-radius: var(--rounded-full);
}

.room-body {
  padding: 1.35rem;
  display: flex;
  flex-direction: column;
  flex: 1;
}

.room-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.5rem;
  margin-bottom: 0.4rem;
}

.room-head h3 {
  font-family: var(--font-serif);
  font-size: 1.3rem;
  color: var(--gray-900);
  margin: 0;
}

.room-capacity {
  color: var(--gray-500);
  font-size: 0.8rem;
  font-weight: 700;
  white-space: nowrap;
}

.room-capacity i {
  color: var(--primary);
  margin-right: 0.3rem;
}

.room-meta {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  color: var(--gray-400);
  font-size: 0.8rem;
  margin: 0 0 1rem;
}

.room-services {
  list-style: none;
  padding: 0;
  margin: 0 0 1.4rem;
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}

.room-services li {
  background: rgba(215, 111, 2, 0.08);
  color: var(--gray-700);
  border: 1px solid rgba(215, 111, 2, 0.18);
  border-radius: var(--rounded-full);
  padding: 0.3rem 0.65rem;
  font-size: 0.76rem;
  font-weight: 600;
}

.room-services li:has(.see-more) {
  background: transparent;
  border-color: transparent;
  padding: 0.3rem 0;
}

.see-more {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  color: var(--primary);
  font-weight: 800;
  font-size: 0.76rem;
  text-decoration: underline;
  text-underline-offset: 2px;
  cursor: pointer;
}

.see-more i {
  font-size: 0.65rem;
}

.room-footer {
  margin-top: auto;
  padding-top: 1.1rem;
  border-top: 1px solid var(--gray-200);
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 0.75rem;
}

.room-price small {
  display: block;
  color: var(--gray-400);
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

.room-price strong {
  font-family: var(--font-serif);
  font-size: 1.4rem;
  color: var(--primary);
}

.room-price span {
  color: var(--gray-500);
  font-size: 0.8rem;
}

.rooms-note {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  text-align: center;
  color: var(--gray-400);
  font-size: 0.85rem;
  margin: 1.8rem 0 0;
}

.rooms-note i {
  color: var(--primary);
}

.rooms-empty {
  text-align: center;
  padding: 3rem 1.5rem;
  border: 1px dashed var(--gray-300);
  border-radius: var(--rounded-xl);
}

.rooms-empty i {
  font-size: 2.4rem;
  color: var(--accent);
  margin-bottom: 0.8rem;
}

.rooms-empty h3 {
  font-family: var(--font-serif);
  margin: 0 0 0.4rem;
}

.rooms-empty p {
  color: var(--gray-500);
  margin: 0 0 1.2rem;
}

/* Loading placeholders */
.room-skeleton {
  pointer-events: none;
}

.skeleton-media,
.skeleton-line {
  background: linear-gradient(90deg, #eef2f7 25%, #e2e8f0 37%, #eef2f7 63%);
  background-size: 400% 100%;
  animation: shimmer 1.4s ease infinite;
  border-radius: var(--rounded-md);
}

.skeleton-media {
  height: 210px;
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

@keyframes shimmer {
  0% { background-position: 100% 0; }
  100% { background-position: 0 0; }
}

/* Amenities */
.amenities {
  background: var(--gray-50);
}

.amenities-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 1.2rem;
}

.amenity {
  background: #fff;
  border: 1px solid var(--gray-200);
  border-radius: var(--rounded-lg);
  padding: 1.6rem 1.3rem;
  text-align: center;
  transition: var(--transition-all);
}

.amenity:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-md);
  border-color: rgba(212, 175, 55, 0.5);
}

.amenity-icon {
  width: 58px;
  height: 58px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: rgba(212, 175, 55, 0.16);
  color: var(--primary);
  font-size: 1.4rem;
  margin-bottom: 1rem;
}

.amenity h3 {
  font-size: 1.05rem;
  color: var(--gray-900);
  margin: 0 0 0.5rem;
}

.amenity p {
  color: var(--gray-500);
  font-size: 0.9rem;
  line-height: 1.6;
  margin: 0;
}

/* Experience */
.experience {
  background: var(--primary-dark);
  padding: clamp(3.5rem, 7vw, 6rem) 0;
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
  gap: 0.8rem;
  height: 100%;
  min-height: 380px;
}

.exp-mosaic img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: var(--rounded-lg);
  display: block;
}

.exp-mosaic img:first-child {
  grid-row: span 2;
}

.exp-copy h2 {
  color: #fff;
  font-size: clamp(1.9rem, 4vw, 2.7rem);
}

.exp-copy > p {
  color: rgba(255, 255, 255, 0.75);
  line-height: 1.8;
  margin: 0 0 1.5rem;
}

.check-list-light li {
  color: rgba(255, 255, 255, 0.9);
}

.check-list-light li i {
  color: var(--accent);
}

/* CTA */
.cta-section {
  padding-top: clamp(3rem, 6vw, 5rem);
  padding-bottom: 0;
}

.hotel-cta {
  background: #fff;
  border: 1px solid var(--gray-200);
  border-left: 5px solid var(--accent);
  border-radius: var(--rounded-xl);
  padding: clamp(1.6rem, 4vw, 2.6rem);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.5rem;
  box-shadow: var(--shadow-md);
}

.hotel-cta h2 {
  font-size: clamp(1.5rem, 3vw, 2.1rem);
  margin-bottom: 0.5rem;
}

.hotel-cta p {
  color: var(--gray-500);
  line-height: 1.65;
  margin: 0;
  max-width: 620px;
}

.cta-actions {
  display: flex;
  gap: 0.7rem;
  flex-wrap: wrap;
  flex-shrink: 0;
}

/* Location */
.location {
  padding-bottom: clamp(4rem, 8vw, 7rem);
}

.location-card {
  display: grid;
  grid-template-columns: 1.4fr 1fr;
  background: #fff;
  border: 1px solid var(--gray-200);
  border-radius: var(--rounded-xl);
  overflow: hidden;
  box-shadow: var(--shadow-md);
}

.map {
  padding: 0.6rem;
  min-height: 340px;
}

.map iframe {
  width: 100%;
  height: 100%;
  min-height: 330px;
  border: 0;
  border-radius: var(--rounded-lg);
}

.location-info {
  padding: clamp(1.5rem, 3vw, 2.4rem);
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 1.3rem;
}

.info-row {
  display: flex;
  align-items: flex-start;
  gap: 1rem;
}

.info-icon {
  width: 42px;
  height: 42px;
  flex-shrink: 0;
  border-radius: var(--rounded-md);
  background: rgba(212, 175, 55, 0.16);
  color: var(--primary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.info-row small {
  display: block;
  color: var(--gray-400);
  text-transform: uppercase;
  letter-spacing: 0.06em;
  font-size: 0.72rem;
  margin-bottom: 0.2rem;
}

.info-row strong {
  color: var(--gray-800);
  font-size: 0.98rem;
  line-height: 1.5;
}

.location-btn {
  align-self: flex-start;
  margin-top: 0.4rem;
}

@media (max-width: 980px) {
  .intro-grid,
  .experience-grid,
  .location-card {
    grid-template-columns: 1fr;
  }

  .intro-media img {
    min-height: 320px;
  }

  .exp-mosaic {
    min-height: 300px;
  }

  .hotel-cta {
    flex-direction: column;
    align-items: flex-start;
  }
}

@media (max-width: 620px) {
  .hero-stats {
    gap: 1.4rem;
  }

  .room-footer {
    flex-direction: column;
    align-items: stretch;
  }

  .room-footer .btn {
    width: 100%;
  }
}
</style>
