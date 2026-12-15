<template>
  <section class="force-page">
    <div class="lv-container force-wrap">
      <div class="force-shell">
        <aside class="force-aside">
          <div class="force-aside__bg"></div>
          <div class="force-aside__veil"></div>
          <div class="force-aside__inner">
            <span class="lv-eyebrow">Accès sécurisé</span>
            <h1>Créer un nouveau mot de passe</h1>
            <p>
              Votre compte a été créé avec un mot de passe temporaire. Définissez un nouveau mot de passe
              sécurisé pour continuer.
            </p>

            <ul class="force-aside__list">
              <li><i class="fas fa-shield-halved"></i> Minimum 8 caractères</li>
              <li><i class="fas fa-lock"></i> Un mot de passe unique</li>
              <li><i class="fas fa-arrow-right"></i> Accès immédiat au tableau de bord</li>
            </ul>
          </div>
        </aside>

        <div class="force-card">
          <div class="force-card__head">
            <span class="force-card__icon"><i class="fas fa-key"></i></span>
            <div>
              <h2>Première connexion</h2>
              <p>Confirmez votre nouveau mot de passe pour activer votre accès au tableau de bord.</p>
            </div>
          </div>

          <div class="force-card__form">
            <label class="lv-field">
              <span>Créer un nouveau mot de passe</span>
              <input
                v-model="password"
                class="lv-input"
                type="password"
                required
                placeholder="Minimum 8 caractères"
                autocomplete="new-password"
              />
            </label>

            <label class="lv-field">
              <span>Confirmer le mot de passe</span>
              <input
                v-model="confirmPassword"
                class="lv-input"
                type="password"
                required
                placeholder="Répétez votre mot de passe"
                autocomplete="new-password"
                @keyup.enter="submit"
              />
            </label>

            <p v-if="errorMessage" class="force-card__error">
              <i class="fas fa-circle-exclamation"></i>
              {{ errorMessage }}
            </p>

            <button class="lv-btn lv-btn--primary force-card__submit" :disabled="loading" @click="submit">
              <span v-if="loading" class="force-card__spinner"></span>
              <template v-else>
                {{ 'Continuer vers le tableau de bord' }}
                <i class="fas fa-arrow-right"></i>
              </template>
            </button>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { useRouter } from '#imports'
import { api } from '~/composables/useApi'
import { notify } from '~/composables/useNotification'
import { getDefaultAdminRoute } from '~/composables/useRoleAccess'

const router = useRouter()
const password = ref('')
const confirmPassword = ref('')
const errorMessage = ref('')
const loading = ref(false)

const resolveRedirect = (user) => (user?.is_staff || user?.is_superuser ? getDefaultAdminRoute(user) : '/dashboard')

onMounted(() => {
  if (!process.client) return
  const token = localStorage.getItem('access_token')
  if (!token) {
    router.replace('/login')
    return
  }

  try {
    const user = JSON.parse(localStorage.getItem('user') || '{}')
    if (!user?.must_change_password) {
      router.replace(resolveRedirect(user))
    }
  } catch {
    router.replace('/login')
  }
})

const submit = async () => {
  errorMessage.value = ''
  if (!password.value || password.value.length < 8) {
    errorMessage.value = 'Le mot de passe doit contenir au moins 8 caractères.'
    return
  }
  if (password.value !== confirmPassword.value) {
    errorMessage.value = 'Les mots de passe ne correspondent pas.'
    return
  }

  loading.value = true
  try {
    await api.post('auth/set-password/', {
      password: password.value,
      confirm_password: confirmPassword.value,
    })
    const me = await api.get('me/')
    localStorage.setItem('user', JSON.stringify(me.data))
    notify('Mot de passe mis à jour avec succès', 'success')
    await router.replace(resolveRedirect(me.data))
  } catch (error) {
    const data = error?.response?.data || {}
    errorMessage.value = data.password || data.confirm_password || data.detail || 'Impossible de mettre à jour le mot de passe.'
    notify(errorMessage.value, 'danger')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.force-page {
  min-height: 100vh;
  display: grid;
  align-items: center;
  padding: clamp(6rem, 10vw, 9rem) 0 clamp(3rem, 7vw, 5rem);
  background: var(--lv-cream);
}

.force-wrap {
  display: flex;
  justify-content: center;
}

.force-shell {
  width: 100%;
  max-width: 1000px;
  display: grid;
  grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.15fr);
  border-radius: 28px;
  overflow: hidden;
  background: #fff;
  border: 1px solid var(--lv-line-soft);
  box-shadow: 0 50px 110px -60px rgba(20, 33, 28, 0.6);
}

/* Aside ------------------------------------------------------------------ */
.force-aside {
  position: relative;
  display: flex;
  overflow: hidden;
  background: var(--lv-ink);
  color: var(--lv-cream);
}

.force-aside__bg {
  position: absolute;
  inset: 0;
  background: url('https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1100&q=82') center / cover;
  opacity: 0.4;
  transform: scale(1.04);
}

.force-aside__veil {
  position: absolute;
  inset: 0;
  background: linear-gradient(160deg, rgba(10, 18, 15, 0.6), rgba(10, 18, 15, 0.92));
}

.force-aside__inner {
  position: relative;
  z-index: 2;
  display: grid;
  align-content: center;
  gap: 1rem;
  padding: clamp(1.8rem, 3.5vw, 2.8rem);
}

.force-aside .lv-eyebrow {
  color: var(--lv-gold-light);
}

.force-aside h1 {
  color: var(--lv-cream);
  font-size: clamp(1.9rem, 3.2vw, 2.5rem);
  line-height: 1.05;
  max-width: 14ch;
}

.force-aside p {
  color: rgba(250, 247, 241, 0.68);
  font-size: 0.88rem;
  line-height: 1.75;
  max-width: 38ch;
}

.force-aside__list {
  display: grid;
  gap: 0.7rem;
  margin-top: 0.8rem;
  padding-top: 1.2rem;
  border-top: 1px solid rgba(250, 247, 241, 0.14);
}

.force-aside__list li {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  color: rgba(250, 247, 241, 0.66);
}

.force-aside__list i {
  color: var(--lv-gold-light);
  font-size: 0.66rem;
}

/* Card ------------------------------------------------------------------- */
.force-card {
  padding: clamp(1.8rem, 4vw, 3rem);
  display: grid;
  align-content: center;
  gap: 1.6rem;
  background: #fff;
}

.force-card__head {
  display: flex;
  align-items: flex-start;
  gap: 1rem;
}

.force-card__icon {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--lv-cream-2);
  color: var(--lv-gold-dark);
  font-size: 0.95rem;
  flex-shrink: 0;
}

.force-card__head h2 {
  font-size: clamp(1.5rem, 2.4vw, 1.9rem);
  line-height: 1.1;
}

.force-card__head p {
  margin-top: 0.4rem;
  color: var(--lv-muted);
  font-size: 0.86rem;
  line-height: 1.7;
}

.force-card__form {
  display: grid;
  gap: 0.9rem;
}

.force-card__error {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  color: #a53c32;
  font-size: 0.8rem;
  font-weight: 700;
}

.force-card__error i {
  font-size: 0.75rem;
}

.force-card__submit {
  width: 100%;
  margin-top: 0.3rem;
}

.force-card__spinner {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  border: 2px solid rgba(250, 247, 241, 0.35);
  border-top-color: var(--lv-cream);
  animation: force-spin 0.8s linear infinite;
}

@keyframes force-spin {
  to { transform: rotate(360deg); }
}

@media (max-width: 860px) {
  .force-shell {
    grid-template-columns: 1fr;
    max-width: 560px;
  }

  .force-aside__inner {
    padding-block: 2rem;
  }

  .force-aside__list {
    display: none;
  }
}

@media (max-width: 480px) {
  .force-page {
    padding-inline: 0.9rem;
  }

  .force-card {
    padding: 1.5rem 1.25rem 1.8rem;
  }
}
</style>
