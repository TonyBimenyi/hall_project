<template>
  <section class="lv-page-hero">
    <div class="lv-page-hero__bg" :style="{ backgroundImage: `url(${heroImage})` }"></div>
    <div class="lv-page-hero__veil"></div>
    <div class="lv-container lv-page-hero__inner">
      <div class="lv-page-hero__crumb">
        <NuxtLink :to="localePath('/')">{{ $t('lux.common.home') }}</NuxtLink>
        <i class="fas fa-chevron-right"></i>
        <span>{{ title }}</span>
      </div>
      <span class="lv-eyebrow">{{ kicker }}</span>
      <h1>{{ title }}</h1>
      <p>{{ subtitle }}</p>
    </div>
    <button type="button" class="lv-page-hero__scroll" :aria-label="$t('lux.common.scroll')" @click="scrollDown">
      <i class="fas fa-arrow-down"></i>
    </button>
  </section>
</template>

<script setup>
import { useRoute } from 'vue-router'

const route = useRoute()
const { t } = useI18n()
const localePath = useLocalePath()

const props = defineProps({
  kicker: { type: String, default: '' },
  heading: { type: String, default: '' },
  text: { type: String, default: '' },
  image: { type: String, default: '' }
})

const imagesByPath = {
  '/about': 'https://images.unsplash.com/photo-1478146059778-26028b07395a?auto=format&fit=crop&w=1800&q=82',
  '/services': 'https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1800&q=82',
  '/gallery': 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1800&q=82',
  '/contact': 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1800&q=82',
  '/book': 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1800&q=82',
  '/package': 'https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=1800&q=82',
  '/dashboard': 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1800&q=82'
}

const normalizedPath = computed(() => {
  let path = route.path || '/'
  path = path.replace(/^\/(fr|en)(\/|$)/, '/')
  if (path.length > 1 && path.endsWith('/')) path = path.slice(0, -1)
  return path
})

const headerKey = computed(() => {
  const path = normalizedPath.value
  if (path === '/' || path === '') return 'default'
  const key = path.replace(/^\//, '')
  return ['about', 'services', 'gallery', 'contact', 'book', 'package', 'dashboard'].includes(key) ? key : 'default'
})

const heroImage = computed(
  () =>
    props.image ||
    imagesByPath[normalizedPath.value] ||
    'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1800&q=82'
)

const kickerKeys = {
  about: 'lux.about.kicker',
  services: 'lux.services.kicker',
  gallery: 'lux.gallery.kicker',
  contact: 'lux.contact.kicker',
  book: 'lux.home.hallsKicker',
  package: 'lux.package.kicker',
  dashboard: 'lux.dashboard.kicker',
  default: 'lux.home.heroNote'
}

const title = computed(() => props.heading || t(`pageHeader.${headerKey.value}.title`))
const subtitle = computed(() => props.text || t(`pageHeader.${headerKey.value}.subtitle`))
const kicker = computed(() => props.kicker || t(kickerKeys[headerKey.value] || kickerKeys.default))

const scrollDown = () => {
  if (typeof window !== 'undefined') {
    window.scrollBy({ top: Math.round(window.innerHeight * 0.7), behavior: 'smooth' })
  }
}
</script>
