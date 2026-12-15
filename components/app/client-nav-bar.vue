<template>
  <header class="lv-nav" :class="{ 'is-solid': solid, 'is-open': isMenuOpen }">
    <div class="lv-nav__bar">
      <NuxtLink :to="localePath('/')" class="lv-brand" aria-label="LaBertha Villa">
        <span class="lv-brand__mark">
          <img src="../../labertha-logo.png" alt="LaBertha Villa" />
        </span>
        <span class="lv-brand__text">
          <strong>LaBertha</strong>
          <small>{{ $t('lux.brand.tagline') }}</small>
        </span>
      </NuxtLink>

      <nav class="lv-links" aria-label="Navigation principale">
        <template v-for="link in navLinks" :key="link.key">
          <div v-if="link.children" class="lv-drop" :class="{ 'is-active': isGroupActive(link) }">
            <span class="lv-link-item lv-link-item--drop" tabindex="0">
              {{ $t(link.key) }}
              <i class="fas fa-chevron-down"></i>
            </span>
            <div class="lv-drop__panel">
              <NuxtLink
                v-for="child in link.children"
                :key="child.key"
                :to="localePath(child.to)"
                class="lv-drop__item"
                :class="{ active: isActive(child.to) }"
              >
                <span>{{ $t(child.key) }}</span>
                <i class="fas fa-arrow-right"></i>
              </NuxtLink>
            </div>
          </div>
          <NuxtLink
            v-else
            :to="localePath(link.to)"
            class="lv-link-item"
            :class="{ active: isActive(link.to) }"
          >
            {{ $t(link.key) }}
          </NuxtLink>
        </template>
      </nav>

      <div class="lv-nav__actions">
        <div class="lv-lang">
          <NuxtLink :to="switchLocalePath('fr')" :class="{ active: locale === 'fr' }">FR</NuxtLink>
          <span>/</span>
          <NuxtLink :to="switchLocalePath('en')" :class="{ active: locale === 'en' }">EN</NuxtLink>
        </div>

        <NuxtLink v-if="!isLoggedIn" :to="localePath('/login')" class="lv-signin">
          {{ $t('nav.signIn') }}
        </NuxtLink>
        <template v-else>
          <NuxtLink :to="dashboardPath" class="lv-signin">{{ $t('nav.dashboard') }}</NuxtLink>
          <button class="lv-signin lv-signin--muted" type="button" @click="logout">{{ $t('nav.logout') }}</button>
        </template>

        <NuxtLink :to="localePath('/book')" class="lv-nav__cta">
          {{ $t('lux.common.book') }}
          <i class="fas fa-arrow-right"></i>
        </NuxtLink>

        <button
          class="lv-burger"
          type="button"
          :aria-expanded="isMenuOpen"
          :aria-label="isMenuOpen ? $t('lux.common.close') : $t('lux.common.menu')"
          @click="isMenuOpen = !isMenuOpen"
        >
          <span></span>
          <span></span>
        </button>
      </div>
    </div>

    <Teleport to="body">
      <Transition name="lv-drawer">
        <div v-if="isMenuOpen" class="client-site lv-drawer">
        <div class="lv-drawer__inner">
          <div class="lv-drawer__head">
            <span class="lv-eyebrow">{{ $t('lux.home.heroNote') }}</span>
            <div class="lv-drawer__lang">
              <NuxtLink :to="switchLocalePath('fr')" :class="{ active: locale === 'fr' }" @click="closeMenu">FR</NuxtLink>
              <NuxtLink :to="switchLocalePath('en')" :class="{ active: locale === 'en' }" @click="closeMenu">EN</NuxtLink>
            </div>
          </div>

          <nav class="lv-drawer__links">
            <template v-for="link in navLinks" :key="link.key">
              <div v-if="link.children" class="lv-drawer__group">
                <span class="lv-drawer__group-title">{{ $t(link.key) }}</span>
                <NuxtLink
                  v-for="child in link.children"
                  :key="child.key"
                  :to="localePath(child.to)"
                  @click="closeMenu"
                >
                  {{ $t(child.key) }}
                </NuxtLink>
              </div>
              <NuxtLink v-else :to="localePath(link.to)" @click="closeMenu">
                {{ $t(link.key) }}
              </NuxtLink>
            </template>
          </nav>

          <div class="lv-drawer__foot">
            <NuxtLink :to="localePath('/book')" class="lv-btn lv-btn--primary" @click="closeMenu">
              {{ $t('lux.common.bookNow') }}
              <i class="fas fa-arrow-right"></i>
            </NuxtLink>
            <NuxtLink v-if="!isLoggedIn" :to="localePath('/login')" class="lv-btn lv-btn--outline" @click="closeMenu">
              {{ $t('nav.signIn') }}
            </NuxtLink>
            <template v-else>
              <NuxtLink :to="dashboardPath" class="lv-btn lv-btn--outline" @click="closeMenu">
                {{ $t('nav.dashboard') }}
              </NuxtLink>
              <button type="button" class="lv-btn lv-btn--outline" @click="logout">
                {{ $t('nav.logout') }}
              </button>
            </template>
          </div>
        </div>
      </div>
      </Transition>
    </Teleport>
  </header>
</template>

<script setup>
import { canAccessAdmin, getDefaultAdminRoute, getStoredUser } from '~/composables/useRoleAccess'

const route = useRoute()
const router = useRouter()
const { locale } = useI18n()
const localePath = useLocalePath()
const switchLocalePath = useSwitchLocalePath()

const isScrolled = ref(false)
const isMenuOpen = ref(false)
const isLoggedIn = ref(false)
const currentUser = ref({})

const navLinks = computed(() => [
  { key: 'lux.nav.home', to: '/' },
  { key: 'lux.nav.roomsSuites', to: '/hotel' },
  { key: 'lux.nav.restoBar', to: '/restaurant' },
  { key: 'lux.nav.events', to: '/book' },
  { key: 'lux.nav.about', to: '/about' },
  { key: 'lux.nav.blog', to: '/blog' },
  { key: 'lux.nav.contact', to: '/contact' }
])

const normalizedPath = computed(() => {
  let path = route.path || '/'
  path = path.replace(/^\/(fr|en)(\/|$)/, '/')
  if (path.length > 1 && path.endsWith('/')) path = path.slice(0, -1)
  return path || '/'
})

const isHome = computed(() => normalizedPath.value === '/')
const solid = computed(() => !isHome.value || isScrolled.value || isMenuOpen.value)

const dashboardPath = computed(() => {
  const user = currentUser.value || {}
  return localePath(canAccessAdmin(user) ? getDefaultAdminRoute(user) : '/dashboard')
})

const isActive = (to) => {
  const target = String(localePath(to) || '').split('#')[0].split('?')[0]
  return target === route.path
}

const isGroupActive = (link) => {
  if (!link || !Array.isArray(link.children)) return false
  return link.children.some((child) => isActive(child.to))
}

const handleScroll = () => {
  isScrolled.value = window.scrollY > 24
}

const checkLogin = () => {
  currentUser.value = getStoredUser()
  isLoggedIn.value = !!localStorage.getItem('user')
}

const closeMenu = () => {
  isMenuOpen.value = false
}

const logout = () => {
  localStorage.removeItem('user')
  localStorage.removeItem('access_token')
  localStorage.removeItem('refresh_token')
  isLoggedIn.value = false
  closeMenu()
  router.push(localePath('/login'))
}

watch(() => route.fullPath, closeMenu)
watch(isMenuOpen, (open) => {
  if (typeof document === 'undefined') return
  document.body.style.overflow = open ? 'hidden' : ''
})

onMounted(() => {
  handleScroll()
  window.addEventListener('scroll', handleScroll, { passive: true })
  checkLogin()
  window.addEventListener('storage', checkLogin)
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', handleScroll)
  window.removeEventListener('storage', checkLogin)
  if (typeof document !== 'undefined') document.body.style.overflow = ''
})
</script>

<style scoped>
.lv-nav {
  position: fixed;
  inset: 0 0 auto;
  z-index: 1000;
  color: var(--lv-cream);
  background: linear-gradient(180deg, rgba(8, 15, 12, 0.52) 0%, rgba(8, 15, 12, 0.16) 58%, transparent 100%);
  transition: background 0.45s var(--lv-ease), color 0.35s var(--lv-ease),
    box-shadow 0.45s var(--lv-ease), border-color 0.45s var(--lv-ease);
  border-bottom: 1px solid rgba(250, 247, 241, 0.12);
}

.lv-nav__bar {
  width: 100%;
  max-width: 1520px;
  margin-inline: auto;
  height: 96px;
  padding-inline: clamp(1.1rem, 3.5vw, 2.75rem);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.75rem;
  transition: height 0.4s var(--lv-ease);
}

.lv-nav.is-solid {
  background: rgba(250, 247, 241, 0.92);
  border-bottom-color: var(--lv-line);
  color: var(--lv-ink);
  backdrop-filter: blur(20px) saturate(150%);
  box-shadow: 0 24px 50px -42px rgba(20, 33, 28, 0.55);
}

.lv-nav.is-solid::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: -1px;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(180, 138, 82, 0.5), transparent);
}

.lv-nav.is-solid .lv-nav__bar {
  height: 78px;
}

.lv-nav.is-solid .lv-brand__mark {
  width: 42px;
  height: 42px;
}

/* Brand ------------------------------------------------------------------ */
.lv-brand {
  display: inline-flex;
  align-items: center;
  gap: 0.85rem;
  flex-shrink: 0;
}

.lv-brand__mark {
  width: 50px;
  height: 50px;
  border-radius: 15px;
  overflow: hidden;
  display: inline-flex;
  border: 1px solid rgba(250, 247, 241, 0.26);
  transition: width 0.4s var(--lv-ease), height 0.4s var(--lv-ease),
    border-color 0.35s var(--lv-ease);
  box-shadow: 0 14px 30px -20px rgba(0, 0, 0, 0.7);
}

.lv-nav.is-solid .lv-brand__mark {
  border-color: rgba(20, 33, 28, 0.14);
}

.lv-brand__mark img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.lv-brand__text {
  display: grid;
  gap: 0.2rem;
  line-height: 1;
}

.lv-brand__text strong {
  font-family: var(--lv-serif);
  font-size: 1.75rem;
  font-weight: 600;
  letter-spacing: 0.015em;
  color: inherit;
}

.lv-brand__text small {
  font-size: 0.48rem;
  font-weight: 800;
  letter-spacing: 0.24em;
  text-transform: uppercase;
  color: var(--lv-gold-light);
  transition: color 0.35s var(--lv-ease);
}

.lv-nav.is-solid .lv-brand__text small {
  color: var(--lv-gold-dark);
}

/* Links ------------------------------------------------------------------ */
.lv-links {
  display: flex;
  align-items: center;
  gap: clamp(0.55rem, 1.05vw, 1.15rem);
}

.lv-link-item {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.6rem 0.15rem;
  font-size: 0.63rem;
  font-weight: 800;
  letter-spacing: 0.13em;
  text-transform: uppercase;
  color: inherit;
  opacity: 0.86;
  cursor: pointer;
  white-space: nowrap;
  transition: opacity 0.25s ease, color 0.25s ease;
}

.lv-link-item::after {
  content: '';
  position: absolute;
  left: 0.15rem;
  right: 0.15rem;
  bottom: 0.3rem;
  height: 1px;
  background: var(--lv-gold-light);
  transform: scaleX(0);
  transform-origin: center;
  transition: transform 0.35s var(--lv-ease);
}

.lv-nav.is-solid .lv-link-item::after {
  background: var(--lv-gold-dark);
}

.lv-link-item:hover,
.lv-link-item.active {
  opacity: 1;
  color: var(--lv-cream);
}

.lv-nav.is-solid .lv-link-item:hover,
.lv-nav.is-solid .lv-link-item.active {
  color: var(--lv-gold-dark);
}

.lv-link-item:hover::after,
.lv-link-item.active::after {
  transform: scaleX(1);
}

.lv-link-item--drop i {
  font-size: 0.55rem;
  opacity: 0.65;
  transition: transform 0.3s ease;
}

.lv-drop:hover .lv-link-item--drop i {
  transform: rotate(180deg);
}

/* Dropdown --------------------------------------------------------------- */
.lv-drop {
  position: relative;
}

.lv-drop__panel {
  position: absolute;
  top: calc(100% + 16px);
  left: 50%;
  transform: translate(-50%, 8px);
  min-width: 250px;
  padding: 0.6rem;
  border-radius: 18px;
  background: rgba(250, 247, 241, 0.98);
  border: 1px solid var(--lv-line);
  box-shadow: 0 28px 60px -30px rgba(20, 33, 28, 0.45);
  display: grid;
  gap: 0.15rem;
  opacity: 0;
  visibility: hidden;
  transition: opacity 0.28s ease, transform 0.35s var(--lv-ease), visibility 0.28s;
}

.lv-drop__panel::before {
  content: '';
  position: absolute;
  top: -16px;
  left: 0;
  right: 0;
  height: 16px;
}

.lv-drop:hover .lv-drop__panel,
.lv-drop:focus-within .lv-drop__panel {
  opacity: 1;
  visibility: visible;
  transform: translate(-50%, 0);
}

.lv-drop__item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.8rem 0.9rem;
  border-radius: 12px;
  color: var(--lv-ink);
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  transition: background 0.25s ease, color 0.25s ease;
}

.lv-drop__item i {
  font-size: 0.62rem;
  opacity: 0;
  transform: translateX(-4px);
  transition: opacity 0.25s ease, transform 0.25s ease;
}

.lv-drop__item:hover,
.lv-drop__item.active {
  background: var(--lv-cream-2);
  color: var(--lv-gold-dark);
}

.lv-drop__item:hover i {
  opacity: 1;
  transform: translateX(0);
}

/* Actions ---------------------------------------------------------------- */
.lv-nav__actions {
  display: flex;
  align-items: center;
  gap: clamp(0.65rem, 1.1vw, 1rem);
  flex-shrink: 0;
}

.lv-nav__actions::before {
  content: '';
  width: 1px;
  height: 22px;
  background: currentColor;
  opacity: 0.18;
  margin-right: 0.1rem;
}

.lv-lang {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.38rem 0.6rem;
  border: 1px solid rgba(250, 247, 241, 0.28);
  border-radius: 999px;
  font-size: 0.6rem;
  font-weight: 800;
  letter-spacing: 0.1em;
  transition: border-color 0.35s var(--lv-ease);
}

.lv-nav.is-solid .lv-lang {
  border-color: rgba(20, 33, 28, 0.16);
}

.lv-lang span {
  opacity: 0.4;
}

.lv-lang a {
  opacity: 0.55;
  transition: opacity 0.25s ease, color 0.25s ease;
}

.lv-lang a:hover {
  opacity: 1;
}

.lv-lang a.active {
  color: var(--lv-gold-light);
  opacity: 1;
}

.lv-nav.is-solid .lv-lang a.active {
  color: var(--lv-gold-dark);
}

.lv-signin {
  font-size: 0.64rem;
  font-weight: 800;
  letter-spacing: 0.15em;
  text-transform: uppercase;
  opacity: 0.85;
  transition: opacity 0.25s ease, color 0.25s ease;
}

.lv-signin:hover {
  opacity: 1;
  color: var(--lv-gold-light);
}

.lv-nav.is-solid .lv-signin:hover {
  color: var(--lv-gold-dark);
}

.lv-signin--muted {
  opacity: 0.55;
}

.lv-nav__cta {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  padding: 0.9rem 1.45rem;
  border-radius: 999px;
  background: var(--lv-gold);
  color: #fff;
  font-size: 0.62rem;
  font-weight: 800;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  box-shadow: 0 14px 30px -18px rgba(180, 138, 82, 0.9);
  transition: background 0.3s ease, transform 0.35s var(--lv-ease),
    box-shadow 0.35s var(--lv-ease);
}

.lv-nav__cta i {
  font-size: 0.6rem;
  transition: transform 0.35s var(--lv-ease);
}

.lv-nav__cta:hover {
  background: var(--lv-gold-dark);
  transform: translateY(-1px);
  box-shadow: 0 18px 34px -18px rgba(141, 104, 56, 0.95);
}

.lv-nav__cta:hover i {
  transform: translateX(3px);
}

.lv-burger {
  display: none;
  width: 46px;
  height: 46px;
  border-radius: 999px;
  border: 1px solid rgba(250, 247, 241, 0.35);
  background: transparent;
  color: inherit;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 5px;
  cursor: pointer;
  transition: border-color 0.35s var(--lv-ease), background 0.35s var(--lv-ease);
}

.lv-nav.is-solid .lv-burger {
  border-color: rgba(20, 33, 28, 0.22);
}

.lv-burger:hover {
  background: rgba(250, 247, 241, 0.08);
}

.lv-nav.is-solid .lv-burger:hover {
  background: rgba(20, 33, 28, 0.05);
}

.lv-burger span {
  display: block;
  width: 17px;
  height: 1.5px;
  background: currentColor;
  transition: transform 0.3s ease, opacity 0.3s ease;
}

.lv-nav.is-open .lv-burger span:first-child {
  transform: translateY(3.25px) rotate(45deg);
}

.lv-nav.is-open .lv-burger span:last-child {
  transform: translateY(-3.25px) rotate(-45deg);
}

/* Drawer ----------------------------------------------------------------- */
.lv-drawer {
  position: fixed;
  inset: 78px 0 0;
  background: var(--lv-cream);
  color: var(--lv-ink);
  overflow-y: auto;
  z-index: 999;
}

.lv-drawer__inner {
  max-width: 640px;
  margin-inline: auto;
  padding: 2rem clamp(1.25rem, 5vw, 2.5rem) 3rem;
  display: flex;
  flex-direction: column;
  min-height: calc(100vh - 76px);
}

.lv-drawer__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding-bottom: 1.25rem;
  border-bottom: 1px solid var(--lv-line);
}

.lv-drawer__lang {
  display: flex;
  gap: 0.75rem;
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.12em;
}

.lv-drawer__lang a.active {
  color: var(--lv-gold-dark);
}

.lv-drawer__links {
  display: grid;
  gap: 1.35rem;
  padding: 2rem 0;
  counter-reset: drawer-link;
}

.lv-drawer__links > a {
  counter-increment: drawer-link;
  display: flex;
  align-items: baseline;
  gap: 1rem;
  font-family: var(--lv-serif);
  font-size: 2.15rem;
  line-height: 1;
  color: var(--lv-ink);
}

.lv-drawer__links > a::before {
  content: '0' counter(drawer-link);
  font-family: var(--lv-sans);
  font-size: 0.6rem;
  font-weight: 800;
  letter-spacing: 0.18em;
  color: var(--lv-gold);
}

.lv-drawer__links > a:hover {
  color: var(--lv-gold-dark);
}

.lv-drawer__group {
  display: grid;
  gap: 0.7rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid var(--lv-line-soft);
}

.lv-drawer__group-title {
  font-family: var(--lv-serif);
  font-size: 2.15rem;
  line-height: 1;
}

.lv-drawer__group a {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding-left: 0.15rem;
  font-size: 0.85rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--lv-muted);
}

.lv-drawer__group a::before {
  content: '';
  width: 18px;
  height: 1px;
  background: var(--lv-gold);
}

.lv-drawer__group a:hover {
  color: var(--lv-gold-dark);
}

.lv-drawer__foot {
  margin-top: auto;
  display: grid;
  gap: 0.75rem;
  padding-top: 1.5rem;
  border-top: 1px solid var(--lv-line);
}

.lv-drawer-enter-active,
.lv-drawer-leave-active {
  transition: opacity 0.35s ease, transform 0.5s var(--lv-ease);
}

.lv-drawer-enter-from,
.lv-drawer-leave-to {
  opacity: 0;
  transform: translateY(-12px);
}

@media (max-width: 1520px) {
  .lv-brand__text small {
    display: none;
  }

  .lv-nav__actions::before {
    display: none;
  }
}

@media (max-width: 1360px) {
  .lv-lang,
  .lv-signin {
    display: none;
  }
}

@media (max-width: 1280px) {
  .lv-links {
    display: none;
  }

  .lv-burger {
    display: inline-flex;
  }
}

@media (max-width: 720px) {
  .lv-nav__bar {
    height: 76px;
  }

  .lv-brand__mark {
    width: 42px;
    height: 42px;
    border-radius: 12px;
  }

  .lv-brand__text strong {
    font-size: 1.35rem;
  }

  .lv-nav__cta {
    display: none;
  }

  .lv-drawer {
    inset: 76px 0 0;
  }

  .lv-drawer__inner {
    min-height: calc(100vh - 76px);
  }

  .lv-drawer__links > a,
  .lv-drawer__group-title {
    font-size: 1.9rem;
  }
}
</style>
