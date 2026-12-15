<template>
  <div class="auth">
    <div class="auth__shell">
      <!-- FORM -->
      <div class="auth__panel">
        <div class="auth__panel-inner">
          <NuxtLink :to="localePath('/')" class="auth__back">
            <i class="fas fa-arrow-left"></i>
            {{ $t('lux.auth.backHome') }}
          </NuxtLink>

          <header class="auth__head">
            <span class="lv-eyebrow">{{ $t('lux.auth.registerKicker') }}</span>
            <h1>{{ $t('auth.register.title') }}</h1>
            <p>{{ $t('auth.register.subtitle') }}</p>
          </header>

          <div class="auth__form">
            <label class="lv-field auth__field--full">
              <span>{{ t('auth.register.phoneLabel') }}</span>
              <input
                v-model="username"
                class="lv-input"
                type="text"
                :placeholder="t('auth.register.phonePlaceholder')"
                autocomplete="tel"
              />
              <p v-if="fieldErrors.username" class="auth__error">{{ fieldErrors.username }}</p>
            </label>

            <label class="lv-field">
              <span>{{ t('auth.register.firstName') }}</span>
              <input v-model="first_name" class="lv-input" type="text" placeholder="Jean" autocomplete="given-name" />
              <p v-if="fieldErrors.first_name" class="auth__error">{{ fieldErrors.first_name }}</p>
            </label>

            <label class="lv-field">
              <span>{{ t('auth.register.lastName') }}</span>
              <input v-model="last_name" class="lv-input" type="text" placeholder="Dupont" autocomplete="family-name" />
              <p v-if="fieldErrors.last_name" class="auth__error">{{ fieldErrors.last_name }}</p>
            </label>

            <label class="lv-field auth__field--full">
              <span>{{ t('auth.register.email') }}</span>
              <input
                v-model="email"
                class="lv-input"
                type="email"
                placeholder="jean.dupont@exemple.com"
                autocomplete="email"
              />
              <p v-if="fieldErrors.email" class="auth__error">{{ fieldErrors.email }}</p>
            </label>

            <label class="lv-field">
              <span>{{ t('auth.register.password') }}</span>
              <input
                v-model="password"
                class="lv-input"
                type="password"
                placeholder="••••••••"
                autocomplete="new-password"
              />
              <p v-if="fieldErrors.password" class="auth__error">{{ fieldErrors.password }}</p>
            </label>

            <label class="lv-field">
              <span>{{ t('auth.register.password2') }}</span>
              <input
                v-model="password2"
                class="lv-input"
                type="password"
                placeholder="••••••••"
                autocomplete="new-password"
              />
              <p v-if="fieldErrors.password2" class="auth__error">{{ fieldErrors.password2 }}</p>
            </label>
          </div>

          <button class="lv-btn lv-btn--primary auth__submit" type="button" :disabled="loading" @click="register">
            <span v-if="loading" class="auth__spinner"></span>
            <template v-else>
              {{ t('auth.register.submit') }}
              <i class="fas fa-arrow-right"></i>
            </template>
          </button>

          <div class="auth__switch">
            <span>{{ t('auth.register.haveAccount') }}</span>
            <NuxtLink :to="localePath('/login')" class="auth__switch-link">
              {{ t('auth.register.signIn') }}
              <i class="fas fa-arrow-right"></i>
            </NuxtLink>
          </div>

          <p class="auth__secure"><i class="fas fa-lock"></i>{{ $t('lux.auth.secure') }}</p>
        </div>
      </div>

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
    </div>
  </div>
</template>

<script setup>
import axios from 'axios'
import { notify } from '~/composables/useNotification'
import { getApiOrigin } from '~/composables/useApi'

const { t } = useI18n()
const localePath = useLocalePath()
const router = useRouter()

const username = ref('')
const first_name = ref('')
const last_name = ref('')
const email = ref('')
const password = ref('')
const password2 = ref('')
const fieldErrors = ref({})
const loading = ref(false)

const register = async () => {
  fieldErrors.value = {}

  const phone = String(username.value || '').replace(/\s+/g, '')
  const phoneNorm = phone.replace(/\D/g, '')

  if (!phoneNorm) fieldErrors.value.username = t('auth.register.validation.phoneRequired')
  else if (phoneNorm.length < 8) fieldErrors.value.username = t('auth.register.validation.phoneInvalid')

  if (!first_name.value) fieldErrors.value.first_name = t('auth.register.validation.firstNameRequired')
  if (!last_name.value) fieldErrors.value.last_name = t('auth.register.validation.lastNameRequired')
  if (!email.value) fieldErrors.value.email = t('auth.register.validation.emailRequired')
  if (!password.value) fieldErrors.value.password = t('auth.register.validation.passwordRequired')
  if (!password2.value) fieldErrors.value.password2 = t('auth.register.validation.password2Required')
  if (password.value && password2.value && password.value !== password2.value) {
    fieldErrors.value.password2 = t('auth.register.validation.passwordMismatch')
  }

  if (Object.keys(fieldErrors.value).length) return

  loading.value = true
  try {
    await axios.post(`${getApiOrigin()}/api/register/`, {
      phone: phoneNorm,
      first_name: first_name.value,
      last_name: last_name.value,
      email: email.value,
      password: password.value,
    })

    notify(t('auth.register.notify.success'), 'success')

    setTimeout(() => {
      router.push(localePath('/login'))
    }, 2000)
  } catch (error) {
    if (error.response && error.response.data) {
      fieldErrors.value = error.response.data
      notify(t('auth.register.notify.failed'), 'danger')
    } else {
      notify(t('auth.register.notify.genericError'), 'danger')
    }
  } finally {
    loading.value = false
  }
}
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
  max-width: 1120px;
  display: grid;
  grid-template-columns: minmax(0, 1.08fr) minmax(0, 0.92fr);
  border-radius: 28px;
  overflow: hidden;
  background: #fff;
  border: 1px solid var(--lv-line-soft);
  box-shadow: 0 50px 110px -60px rgba(20, 33, 28, 0.6);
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
  max-width: 460px;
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
  font-size: clamp(2rem, 3.4vw, 2.7rem);
  line-height: 1;
}

.auth__head p {
  color: var(--lv-muted);
  font-size: 0.9rem;
  line-height: 1.7;
}

.auth__form {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.9rem;
}

.auth__field--full {
  grid-column: 1 / -1;
}

.auth__error {
  color: #a53c32;
  font-size: 0.74rem;
  font-weight: 700;
  line-height: 1.4;
}

.auth__submit {
  width: 100%;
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

/* Visual ----------------------------------------------------------------- */
.auth__visual {
  position: relative;
  display: flex;
  overflow: hidden;
  background: var(--lv-ink);
  color: var(--lv-cream);
  min-height: 620px;
}

.auth__visual-bg {
  position: absolute;
  inset: 0;
  background: url('https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=82') center / cover;
  transform: scale(1.03);
  opacity: 0.62;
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

@media (max-width: 980px) {
  .auth__shell {
    grid-template-columns: 1fr;
    max-width: 560px;
  }

  .auth__visual {
    order: -1;
    min-height: 220px;
  }

  .auth__quote {
    margin-top: 0.5rem;
  }

  .auth__quote blockquote {
    font-size: 1.3rem;
  }

  .auth__visual-foot {
    display: none;
  }
}

@media (max-width: 560px) {
  .auth {
    padding-inline: 0.9rem;
  }

  .auth__panel {
    padding: 1.6rem 1.3rem 1.8rem;
  }

  .auth__form {
    grid-template-columns: 1fr;
  }

  .auth__switch {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }
}
</style>
