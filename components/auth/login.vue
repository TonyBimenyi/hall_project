<template>
  <div class="auth">
    <div class="auth__shell">
      <!-- VISUAL -->
      <aside class="auth__visual">
        <div class="auth__visual-bg"></div>
        <div class="auth__visual-veil"></div>
        <div class="auth__visual-inner">
          <NuxtLink :to="localePath('/')" class="auth__brand">
            <span class="auth__brand-mark">
              <img src="../../labertha-logo.png" alt="LaBertha Villa" />
            </span>
            <span class="auth__brand-text">
              <strong>LaBertha</strong>
              <small>{{ $t('lux.brand.tagline') }}</small>
            </span>
          </NuxtLink>

          <div class="auth__quote">
            <i class="fas fa-quote-left"></i>
            <blockquote>{{ $t('lux.auth.quote') }}</blockquote>
            <span>{{ $t('lux.auth.quoteAuthor') }}</span>
          </div>

          <div class="auth__visual-foot">
            <span><i class="fas fa-location-dot"></i> Karurama · Cibitoke · Bujumbura</span>
          </div>
        </div>
      </aside>

      <!-- FORM -->
      <div class="auth__panel">
        <div class="auth__panel-inner">
          <NuxtLink :to="localePath('/')" class="auth__back">
            <i class="fas fa-arrow-left"></i>
            {{ $t('lux.auth.backHome') }}
          </NuxtLink>

          <header class="auth__head">
            <span class="lv-eyebrow">{{ $t('lux.auth.loginKicker') }}</span>
            <h1>{{ $t('auth.login.title') }}</h1>
            <p>{{ $t('auth.login.subtitle') }}</p>
          </header>

          <div class="auth__tabs">
            <button
              class="auth__tab"
              :class="{ 'is-active': authMode === 'password' }"
              type="button"
              @click="authMode = 'password'"
            >
              {{ t('auth.login.tabPassword') }}
            </button>
            <button
              class="auth__tab"
              :class="{ 'is-active': authMode === 'magic' }"
              type="button"
              @click="authMode = 'magic'"
            >
              {{ t('auth.login.tabMagic') }}
            </button>
          </div>

          <form v-if="authMode === 'password'" class="auth__form" @submit.prevent="login">
            <label class="lv-field">
              <span>{{ t('auth.login.phoneLabel') }}</span>
              <input
                v-model="username"
                class="lv-input"
                type="text"
                :placeholder="t('auth.login.phonePlaceholder')"
                autocomplete="username"
              />
              <p v-if="fieldErrors.username" class="auth__error">{{ fieldErrors.username }}</p>
            </label>

            <label class="lv-field">
              <span>{{ t('auth.login.passwordLabel') }}</span>
              <input
                v-model="password"
                class="lv-input"
                type="password"
                placeholder="••••••••"
                autocomplete="current-password"
              />
              <p v-if="fieldErrors.password" class="auth__error">{{ fieldErrors.password }}</p>
            </label>

            <button class="lv-btn lv-btn--primary auth__submit" type="submit" :disabled="loading">
              <span v-if="loading" class="auth__spinner"></span>
              <template v-else>
                {{ t('auth.login.submit') }}
                <i class="fas fa-arrow-right"></i>
              </template>
            </button>
          </form>

          <form v-else class="auth__form" @submit.prevent="requestMagicLink">
            <label class="lv-field">
              <span>{{ t('auth.login.emailLabel') }}</span>
              <input
                v-model="magicEmail"
                class="lv-input"
                type="email"
                :placeholder="t('auth.login.emailPlaceholder')"
                autocomplete="email"
              />
              <p v-if="fieldErrors.email" class="auth__error">{{ fieldErrors.email }}</p>
            </label>

            <button class="lv-btn lv-btn--primary auth__submit" type="submit" :disabled="magicLoading">
              <span v-if="magicLoading" class="auth__spinner"></span>
              <template v-else>
                {{ t('auth.login.magicSubmit') }}
                <i class="fas fa-paper-plane"></i>
              </template>
            </button>

            <p class="auth__hint">
              <i class="fas fa-circle-info"></i>
              {{ t('auth.login.magicHint') }}
            </p>
          </form>

          <div class="auth__switch">
            <span>{{ t('auth.login.noAccount') }}</span>
            <NuxtLink :to="localePath('/register')" class="auth__switch-link">
              {{ t('auth.login.signUp') }}
              <i class="fas fa-arrow-right"></i>
            </NuxtLink>
          </div>

          <p class="auth__secure"><i class="fas fa-lock"></i>{{ $t('lux.auth.secure') }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import axios from 'axios'
import { useLocalePath, useRoute, useRouter } from '#imports'
import { notify } from '~/composables/useNotification'
import { getApiOrigin } from '~/composables/useApi'
import { getDefaultAdminRoute } from '~/composables/useRoleAccess'

const { t } = useI18n()
const localePath = useLocalePath()
const route = useRoute()
const router = useRouter()

const authMode = ref('password')
const username = ref('')
const password = ref('')
const magicEmail = ref('')
const fieldErrors = ref({})
const loading = ref(false)
const magicLoading = ref(false)

const persistSession = (tokens, user) => {
  localStorage.setItem('access_token', tokens.access)
  localStorage.setItem('refresh_token', tokens.refresh)
  localStorage.setItem('user', JSON.stringify(user))
}

const redirectAfterLogin = async (user, fallback = '/dashboard') => {
  if (user?.must_change_password) {
    await router.replace(localePath('/force-password-change'))
    return
  }

  const redirectTo = user?.is_staff || user?.is_superuser
    ? localePath(getDefaultAdminRoute(user))
    : localePath(fallback)
  await router.push(redirectTo)
  window.location.reload()
}

const login = async () => {
  fieldErrors.value = {}
  if (!username.value) fieldErrors.value.username = t('auth.login.validation.usernameRequired')
  if (!password.value) fieldErrors.value.password = t('auth.login.validation.passwordRequired')
  if (Object.keys(fieldErrors.value).length) return

  loading.value = true
  try {
    const raw = String(username.value || '').trim()
    const compact = raw.replace(/\s+/g, '')
    const isPhoneLike = /^\+?\d+$/.test(compact)
    const loginUsername = isPhoneLike ? compact.replace(/\D/g, '') : raw

    const response = await axios.post(`${getApiOrigin()}/api/token/`, {
      username: loginUsername,
      password: password.value
    })

    const me = await axios.get(`${getApiOrigin()}/api/me/`, {
      headers: { Authorization: `Bearer ${response.data.access}` }
    })
    persistSession(response.data, me.data)

    notify(t('auth.login.notify.success'), 'success')
    setTimeout(() => {
      redirectAfterLogin(me.data, '/dashboard')
    }, 500)
  } catch (error) {
    if (error.response && error.response.data) {
      notify(error.response.data.detail || t('auth.login.notify.invalidCredentials'), 'danger')
    } else {
      notify(t('auth.login.notify.genericError'), 'danger')
    }
  } finally {
    loading.value = false
  }
}

const requestMagicLink = async () => {
  fieldErrors.value = {}
  if (!magicEmail.value) {
    fieldErrors.value.email = t('auth.login.validation.emailRequired')
    return
  }

  magicLoading.value = true
  try {
    await axios.post(`${getApiOrigin()}/api/auth/magic-link/request/`, { email: magicEmail.value })
    notify(t('auth.login.notify.magicSent'), 'success')
  } catch (error) {
    const detail = error?.response?.data?.detail
    if (detail) {
      notify(detail, 'danger')
    } else {
      notify(t('auth.login.notify.magicSendFail'), 'danger')
    }
  } finally {
    magicLoading.value = false
  }
}

const verifyMagicToken = async (token) => {
  loading.value = true
  try {
    const response = await axios.post(`${getApiOrigin()}/api/auth/magic-link/verify/`, { token })

    const me = await axios.get(`${getApiOrigin()}/api/me/`, {
      headers: { Authorization: `Bearer ${response.data.access}` }
    })
    persistSession(response.data, me.data)

    notify(t('auth.login.notify.success'), 'success')
    router.replace(localePath('/login'))
    setTimeout(() => {
      redirectAfterLogin(me.data, response.data.redirect_to || '/dashboard')
    }, 300)
  } catch (error) {
    notify(error?.response?.data?.detail || t('auth.login.notify.magicInvalid'), 'danger')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  const token = route?.query?.token
  if (token) {
    authMode.value = 'magic'
    verifyMagicToken(String(token))
  }
})
</script>

<style scoped>
.auth {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: clamp(5.5rem, 9vw, 8rem) clamp(1rem, 4vw, 2.5rem) clamp(2.5rem, 6vw, 4rem);
  background: var(--lv-cream);
}

.auth__shell {
  width: 100%;
  max-width: 1080px;
  display: grid;
  grid-template-columns: minmax(0, 0.92fr) minmax(0, 1.08fr);
  border-radius: 28px;
  overflow: hidden;
  background: #fff;
  border: 1px solid var(--lv-line-soft);
  box-shadow: 0 50px 110px -60px rgba(20, 33, 28, 0.6);
  min-height: 640px;
}

/* Visual ----------------------------------------------------------------- */
.auth__visual {
  position: relative;
  display: flex;
  overflow: hidden;
  background: var(--lv-ink);
  color: var(--lv-cream);
}

.auth__visual-bg {
  position: absolute;
  inset: 0;
  background: url('https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=82') center / cover;
  transform: scale(1.03);
  opacity: 0.65;
}

.auth__visual-veil {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(10, 18, 15, 0.55) 0%, rgba(10, 18, 15, 0.72) 55%, rgba(10, 18, 15, 0.94) 100%);
}

.auth__visual-inner {
  position: relative;
  z-index: 2;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2rem;
  padding: clamp(1.8rem, 3.5vw, 2.8rem);
}

.auth__brand {
  display: inline-flex;
  align-items: center;
  gap: 0.75rem;
}

.auth__brand-mark {
  width: 46px;
  height: 46px;
  border-radius: 13px;
  overflow: hidden;
  display: inline-flex;
  box-shadow: 0 12px 28px -18px rgba(0, 0, 0, 0.6);
}

.auth__brand-mark img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.auth__brand-text {
  display: grid;
  gap: 0.12rem;
  line-height: 1;
}

.auth__brand-text strong {
  font-family: var(--lv-serif);
  font-size: 1.5rem;
  font-weight: 600;
  color: var(--lv-cream);
}

.auth__brand-text small {
  font-size: 0.5rem;
  font-weight: 800;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: rgba(250, 247, 241, 0.6);
}

.auth__quote {
  margin-top: auto;
  display: grid;
  gap: 1rem;
  max-width: 34ch;
}

.auth__quote i {
  color: var(--lv-gold-light);
  font-size: 1.2rem;
  opacity: 0.7;
}

.auth__quote blockquote {
  margin: 0;
  font-family: var(--lv-serif);
  font-style: italic;
  font-size: clamp(1.4rem, 2.4vw, 1.85rem);
  line-height: 1.3;
  color: var(--lv-cream);
}

.auth__quote span {
  font-size: 0.6rem;
  font-weight: 800;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: var(--lv-gold-light);
}

.auth__visual-foot {
  padding-top: 1.4rem;
  border-top: 1px solid rgba(250, 247, 241, 0.14);
}

.auth__visual-foot span {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  color: rgba(250, 247, 241, 0.6);
}

.auth__visual-foot i {
  color: var(--lv-gold-light);
  font-size: 0.7rem;
}

/* Panel ------------------------------------------------------------------ */
.auth__panel {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: clamp(1.8rem, 4vw, 3.2rem);
  background: #fff;
}

.auth__panel-inner {
  width: 100%;
  max-width: 420px;
  display: grid;
  gap: 1.25rem;
}

.auth__back {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  width: fit-content;
  font-size: 0.64rem;
  font-weight: 800;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--lv-muted);
  transition: color 0.25s ease;
}

.auth__back i {
  font-size: 0.6rem;
  transition: transform 0.3s var(--lv-ease);
}

.auth__back:hover {
  color: var(--lv-gold-dark);
}

.auth__back:hover i {
  transform: translateX(-3px);
}

.auth__head {
  display: grid;
  gap: 0.7rem;
}

.auth__head h1 {
  font-size: clamp(2.1rem, 3.6vw, 2.9rem);
  line-height: 1;
}

.auth__head p {
  color: var(--lv-muted);
  font-size: 0.9rem;
  line-height: 1.7;
}

.auth__tabs {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.35rem;
  padding: 0.3rem;
  border-radius: 999px;
  background: var(--lv-cream-2);
}

.auth__tab {
  padding: 0.7rem 0.9rem;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--lv-muted);
  font-size: 0.66rem;
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  cursor: pointer;
  transition: background 0.3s ease, color 0.3s ease, box-shadow 0.3s ease;
}

.auth__tab.is-active {
  background: #fff;
  color: var(--lv-ink);
  box-shadow: 0 8px 20px -14px rgba(20, 33, 28, 0.5);
}

.auth__form {
  display: grid;
  gap: 1rem;
}

.auth__error {
  color: #a53c32;
  font-size: 0.76rem;
  font-weight: 700;
}

.auth__submit {
  width: 100%;
  margin-top: 0.3rem;
}

.auth__spinner {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  border: 2px solid rgba(250, 247, 241, 0.35);
  border-top-color: var(--lv-cream);
  animation: auth-spin 0.8s linear infinite;
}

@keyframes auth-spin {
  to { transform: rotate(360deg); }
}

.auth__hint {
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;
  font-size: 0.78rem;
  line-height: 1.6;
  color: var(--lv-muted);
}

.auth__hint i {
  color: var(--lv-gold-dark);
  margin-top: 0.2rem;
  font-size: 0.7rem;
}

.auth__switch {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
  padding-top: 1.1rem;
  border-top: 1px solid var(--lv-line);
  font-size: 0.84rem;
  color: var(--lv-muted);
}

.auth__switch-link {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  font-size: 0.68rem;
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--lv-ink);
  transition: color 0.25s ease;
}

.auth__switch-link i {
  font-size: 0.6rem;
  transition: transform 0.3s var(--lv-ease);
}

.auth__switch-link:hover {
  color: var(--lv-gold-dark);
}

.auth__switch-link:hover i {
  transform: translateX(3px);
}

.auth__secure {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  font-size: 0.64rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  color: #9aa79f;
}

.auth__secure i {
  font-size: 0.6rem;
  color: var(--lv-gold);
}

@media (max-width: 900px) {
  .auth__shell {
    grid-template-columns: 1fr;
    min-height: 0;
    max-width: 520px;
  }

  .auth__visual {
    min-height: 240px;
  }

  .auth__quote {
    margin-top: 1rem;
  }

  .auth__quote blockquote {
    font-size: 1.35rem;
  }

  .auth__visual-foot {
    display: none;
  }
}

@media (max-width: 480px) {
  .auth {
    padding-inline: 0.9rem;
  }

  .auth__panel {
    padding: 1.6rem 1.3rem 1.8rem;
  }

  .auth__switch {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }
}
</style>
