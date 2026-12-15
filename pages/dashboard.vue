<template>
  <div class="dash">
    <ReusablePageHeader />

    <!-- LOGIN GATE -->
    <section v-if="!isLoggedIn" class="lv-section">
      <div class="lv-container">
        <div class="dash__gate" data-reveal>
          <span class="dash__gate-icon"><i class="fas fa-key"></i></span>
          <span class="lv-eyebrow">{{ $t('lux.dashboard.kicker') }}</span>
          <h2 class="lv-h2">{{ $t('dashboard.loginRequired') }}</h2>
          <p>{{ $t('dashboard.loginText') }}</p>
          <div class="dash__gate-actions">
            <NuxtLink :to="localePath('/login')" class="lv-btn lv-btn--primary">
              {{ $t('dashboard.signIn') }}
              <i class="fas fa-arrow-right"></i>
            </NuxtLink>
            <NuxtLink :to="localePath('/register')" class="lv-btn lv-btn--outline">
              {{ $t('dashboard.createAccount') }}
            </NuxtLink>
          </div>
        </div>
      </div>
    </section>

    <!-- DASHBOARD -->
    <template v-else>
      <section class="lv-section dash__hero">
        <div class="lv-container dash__hero-inner">
          <div data-reveal>
            <span class="lv-eyebrow">{{ $t('lux.dashboard.kicker') }}</span>
            <h2 class="lv-h2 dash__title">{{ $t('lux.dashboard.welcome') }}, {{ displayName }}</h2>
            <p class="lv-lead">{{ $t('dashboard.subtitle') }}</p>
          </div>
          <div class="dash__hero-actions" data-reveal style="--reveal-delay: 0.08s">
            <NuxtLink :to="localePath('/book')" class="lv-btn lv-btn--primary">
              {{ $t('dashboard.newBooking') }}
              <i class="fas fa-arrow-right"></i>
            </NuxtLink>
          </div>
        </div>
      </section>

      <section class="dash__body">
        <div class="lv-container">
          <!-- STATS -->
          <div class="dash__stats">
            <article
              v-for="(stat, index) in stats"
              :key="stat.label"
              class="dash__stat"
              data-reveal
              :style="{ '--reveal-delay': `${index * 0.06}s` }"
            >
              <span class="dash__stat-icon"><i :class="stat.icon"></i></span>
              <span class="dash__stat-label">{{ stat.label }}</span>
              <strong>{{ stat.value }}</strong>
            </article>
          </div>

          <!-- BOOKINGS -->
          <div class="dash__panel" data-reveal>
            <div class="dash__panel-head">
              <div>
                <span class="lv-eyebrow">{{ $t('dashboard.history') }}</span>
                <h3>{{ $t('dashboard.myBookings') }}</h3>
              </div>
              <button type="button" class="lv-btn lv-btn--outline lv-btn--sm" @click="fetchBookings">
                <i class="fas fa-rotate"></i>
                {{ $t('dashboard.refresh') }}
              </button>
            </div>

            <div class="dash__table-wrap">
              <table class="dash-table">
                <thead>
                  <tr>
                    <th>{{ $t('dashboard.table.reference') }}</th>
                    <th>{{ $t('dashboard.table.event') }}</th>
                    <th>{{ $t('dashboard.table.period') }}</th>
                    <th>{{ $t('dashboard.table.amount') }}</th>
                    <th>{{ $t('dashboard.table.status') }}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="booking in myBookings" :key="booking.id">
                    <td><span class="dash-table__ref">#LV-{{ booking.id }}</span></td>
                    <td>{{ eventTypeText(booking.event_type) }}</td>
                    <td>{{ booking.start_date }} → {{ booking.end_date }}</td>
                    <td>{{ formatMoney(booking.total_price) }}</td>
                    <td>
                      <span class="dash__status" :class="`is-${statusClass(booking.status)}`">
                        {{ statusText(booking.status) }}
                      </span>
                    </td>
                  </tr>

                  <tr v-if="!loading && myBookings.length === 0">
                    <td colspan="5">
                      <div class="dash__empty">
                        <i class="fas fa-calendar-plus"></i>
                        <p>{{ $t('lux.dashboard.noBookings') }}</p>
                        <NuxtLink :to="localePath('/book')" class="lv-link">
                          {{ $t('lux.dashboard.cta') }}
                          <i class="fas fa-arrow-right"></i>
                        </NuxtLink>
                      </div>
                    </td>
                  </tr>

                  <tr v-if="loading">
                    <td colspan="5">
                      <div class="dash__empty">
                        <span class="dash__spinner"></span>
                        <p>{{ $t('dashboard.loading') }}</p>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- SECURITY -->
          <div class="dash__panel dash__panel--security" data-reveal>
            <div class="dash__security-copy">
              <span class="lv-eyebrow">{{ $t('lux.dashboard.account') }}</span>
              <h3>{{ $t('dashboard.security') }}</h3>
              <p>{{ $t('dashboard.securitySubtitle') }}</p>
            </div>

            <div class="dash__security-form">
              <label class="lv-field">
                <span>{{ $t('dashboard.newPassword') }}</span>
                <input v-model="newPassword" class="lv-input" type="password" :placeholder="$t('dashboard.minChars')" />
              </label>
              <label class="lv-field">
                <span>{{ $t('dashboard.confirmPassword') }}</span>
                <input v-model="confirmPassword" class="lv-input" type="password" :placeholder="$t('dashboard.repeatPassword')" />
              </label>

              <p v-if="passwordError" class="dash__error">{{ passwordError }}</p>

              <button
                type="button"
                class="lv-btn lv-btn--primary"
                :disabled="passwordLoading"
                @click="setPassword"
              >
                {{ passwordLoading ? $t('dashboard.saving') : $t('dashboard.save') }}
                <i class="fas fa-arrow-right"></i>
              </button>
            </div>
          </div>
        </div>
      </section>
    </template>
  </div>
</template>

<script setup>
import { useMoney } from '~/composables/useMoney'

const { formatMoney } = useMoney()
import { api } from '~/composables/useApi'
import { notify } from '~/composables/useNotification'

const localePath = useLocalePath()
const { t } = useI18n()

const loading = ref(false)
const bookings = ref([])
const currentUser = ref({})
const isLoggedIn = ref(false)

const newPassword = ref('')
const confirmPassword = ref('')
const passwordLoading = ref(false)
const passwordError = ref('')

const myBookings = computed(() => bookings.value)

const pendingCount = computed(() => myBookings.value.filter(b => b.status === 'pending').length)
const confirmedCount = computed(() => myBookings.value.filter(b => b.status === 'confirmed').length)
const totalAmount = computed(() => myBookings.value.reduce((sum, b) => sum + Number(b.total_price || 0), 0))

const displayBookingsCount = ref(0)
const displayPendingCount = ref(0)
const displayConfirmedCount = ref(0)
const displayTotalAmount = ref(0)

const rafMap = new Map()
const animateCounter = (outRef, toValue) => {
  if (typeof requestAnimationFrame === 'undefined' || typeof cancelAnimationFrame === 'undefined') {
    outRef.value = Math.round(Number(toValue || 0))
    return
  }

  const from = Number(outRef.value || 0)
  const to = Number(toValue || 0)
  const duration = 750
  const start = (typeof performance !== 'undefined' && typeof performance.now === 'function') ? performance.now() : Date.now()
  const existing = rafMap.get(outRef)
  if (existing) cancelAnimationFrame(existing)

  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3)
  const step = (now) => {
    const p = Math.min(1, (now - start) / duration)
    const eased = easeOutCubic(p)
    const current = from + (to - from) * eased
    outRef.value = Math.round(current)
    if (p < 1) {
      rafMap.set(outRef, requestAnimationFrame(step))
    }
  }
  rafMap.set(outRef, requestAnimationFrame(step))
}

watch(() => myBookings.value.length, (v) => animateCounter(displayBookingsCount, v), { immediate: true })
watch(pendingCount, (v) => animateCounter(displayPendingCount, v), { immediate: true })
watch(confirmedCount, (v) => animateCounter(displayConfirmedCount, v), { immediate: true })
watch(totalAmount, (v) => animateCounter(displayTotalAmount, v), { immediate: true })

onBeforeUnmount(() => {
  for (const id of rafMap.values()) cancelAnimationFrame(id)
})

const displayName = computed(() => {
  const first = currentUser.value?.first_name || ''
  const last = currentUser.value?.last_name || ''
  if (!first && !last) return t('dashboard.client')

  const safeFirst = first ? first.charAt(0).toUpperCase() + first.slice(1) : ''
  const safeLast = last ? last.charAt(0).toUpperCase() + last.slice(1) : ''
  return `${safeFirst} ${safeLast}`.trim()
})

const stats = computed(() => [
  { icon: 'fas fa-calendar-check', label: t('dashboard.myBookings'), value: displayBookingsCount.value },
  { icon: 'fas fa-hourglass-half', label: t('dashboard.pending'), value: displayPendingCount.value },
  { icon: 'fas fa-circle-check', label: t('dashboard.confirmed'), value: displayConfirmedCount.value },
  { icon: 'fas fa-coins', label: t('dashboard.totalAmount'), value: formatMoney(displayTotalAmount.value) }
])

const statusClass = (status) => {
  if (status === 'confirmed') return 'success'
  if (status === 'cancelled') return 'danger'
  if (status === 'paid') return 'info'
  return 'warning'
}

const statusText = (status) => {
  const safe = status || 'pending'
  return t(`dashboard.statusText.${safe}`)
}

const eventTypeText = (eventType) => {
  if (!eventType) return '-'
  if (['wedding', 'seminar', 'conference', 'birthday', 'meeting', 'other'].includes(eventType)) {
    return t(`booking.eventTypes.${eventType}`)
  }
  return String(eventType)
}

const fetchBookings = async () => {
  if (!isLoggedIn.value) return

  loading.value = true
  try {
    const response = await api.get('bookings/')
    bookings.value = Array.isArray(response.data) ? response.data : []
  } catch {
    notify(t('dashboard.notify.loadBookingsFail'), 'danger')
    bookings.value = []
  } finally {
    loading.value = false
  }
}

const setPassword = async () => {
  if (!isLoggedIn.value) return
  passwordError.value = ''

  if (!newPassword.value || newPassword.value.length < 6) {
    passwordError.value = t('dashboard.notify.passwordMin')
    return
  }
  if (newPassword.value !== confirmPassword.value) {
    passwordError.value = t('dashboard.notify.passwordMismatch')
    return
  }

  passwordLoading.value = true
  try {
    await api.post('auth/set-password/', { password: newPassword.value, confirm_password: confirmPassword.value })
    newPassword.value = ''
    confirmPassword.value = ''
    currentUser.value = { ...currentUser.value, must_change_password: false }
    localStorage.setItem('user', JSON.stringify(currentUser.value))
    notify(t('dashboard.notify.passwordSetSuccess'), 'success')
  } catch (e) {
    const msg = e?.response?.data?.password || e?.response?.data?.detail || t('dashboard.notify.passwordSetFail')
    passwordError.value = msg
    notify(msg, 'danger')
  } finally {
    passwordLoading.value = false
  }
}

onMounted(() => {
  try {
    currentUser.value = JSON.parse(localStorage.getItem('user') || '{}')
  } catch {
    currentUser.value = {}
  }

  isLoggedIn.value = !!localStorage.getItem('access_token')
  if (currentUser.value?.must_change_password) {
    navigateTo('/force-password-change')
    return
  }
  if (isLoggedIn.value) fetchBookings()
})
</script>

<style scoped>
.dash {
  background: var(--lv-cream);
}

/* Gate ------------------------------------------------------------------- */
.dash__gate {
  display: grid;
  justify-items: center;
  gap: 1rem;
  max-width: 620px;
  margin-inline: auto;
  padding: clamp(2.5rem, 6vw, 4rem);
  text-align: center;
  border-radius: 26px;
  background: #fff;
  border: 1px solid var(--lv-line-soft);
  box-shadow: var(--lv-shadow);
}

.dash__gate-icon {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--lv-ink);
  color: var(--lv-gold-light);
  font-size: 1.2rem;
  margin-bottom: 0.4rem;
}

.dash__gate p {
  color: var(--lv-muted);
  max-width: 44ch;
  line-height: 1.75;
}

.dash__gate-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.7rem;
  margin-top: 0.6rem;
}

/* Hero ------------------------------------------------------------------- */
.dash__hero {
  padding-bottom: clamp(2rem, 4vw, 3rem);
}

.dash__hero-inner {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 2rem;
  flex-wrap: wrap;
}

.dash__hero-inner > div:first-child {
  display: grid;
  gap: 0.9rem;
}

.dash__title {
  font-size: clamp(2.2rem, 4.4vw, 3.5rem);
}

.dash__hero-actions {
  display: flex;
  gap: 0.7rem;
}

/* Body ------------------------------------------------------------------- */
.dash__body {
  padding-bottom: clamp(4rem, 8vw, 7rem);
}

.dash__stats {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.8rem;
  margin-bottom: 1.2rem;
}

.dash__stat {
  display: grid;
  align-content: start;
  gap: 0.55rem;
  padding: 1.4rem;
  border-radius: 18px;
  background: #fff;
  border: 1px solid var(--lv-line-soft);
  transition: transform 0.4s var(--lv-ease), box-shadow 0.4s var(--lv-ease);
}

.dash__stat:hover {
  transform: translateY(-3px);
  box-shadow: var(--lv-shadow-soft);
}

.dash__stat-icon {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--lv-cream-2);
  color: var(--lv-gold-dark);
  font-size: 0.8rem;
  margin-bottom: 0.3rem;
}

.dash__stat-label {
  font-size: 0.6rem;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--lv-muted);
}

.dash__stat strong {
  font-family: var(--lv-serif);
  font-size: clamp(1.7rem, 2.6vw, 2.3rem);
  font-weight: 600;
  color: var(--lv-ink);
  line-height: 1;
  word-break: break-word;
}

/* Panels ----------------------------------------------------------------- */
.dash__panel {
  padding: clamp(1.4rem, 3vw, 2rem);
  border-radius: 22px;
  background: #fff;
  border: 1px solid var(--lv-line-soft);
  box-shadow: var(--lv-shadow-soft);
  margin-bottom: 1.2rem;
}

.dash__panel-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
  margin-bottom: 1.2rem;
}

.dash__panel-head > div {
  display: grid;
  gap: 0.5rem;
}

.dash__panel-head h3 {
  font-size: 1.8rem;
}

.dash-table {
  width: 100%;
  border-collapse: collapse;
}

.dash-table th {
  text-align: left;
  padding: 0.8rem 0.9rem;
  font-size: 0.58rem;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--lv-muted);
  border-bottom: 1px solid var(--lv-line);
  white-space: nowrap;
}

.dash-table td {
  padding: 1rem 0.9rem;
  font-size: 0.86rem;
  color: var(--lv-text);
  border-bottom: 1px solid var(--lv-line-soft);
  white-space: nowrap;
}

.dash-table tr:last-child td {
  border-bottom: 0;
}

.dash-table tbody tr {
  transition: background 0.25s ease;
}

.dash-table tbody tr:hover {
  background: var(--lv-cream);
}

.dash-table__ref {
  font-weight: 800;
  color: var(--lv-ink);
  letter-spacing: 0.04em;
}

.dash__table-wrap {
  overflow-x: auto;
}

.dash__status {
  display: inline-flex;
  align-items: center;
  padding: 0.3rem 0.7rem;
  border-radius: 999px;
  font-size: 0.62rem;
  font-weight: 800;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.dash__status.is-success {
  background: rgba(31, 122, 90, 0.12);
  color: #1f7a5a;
}

.dash__status.is-warning {
  background: rgba(180, 138, 82, 0.16);
  color: var(--lv-gold-dark);
}

.dash__status.is-danger {
  background: rgba(180, 60, 50, 0.12);
  color: #a53c32;
}

.dash__status.is-info {
  background: rgba(45, 90, 140, 0.12);
  color: #2d5a8c;
}

.dash__empty {
  display: grid;
  justify-items: center;
  gap: 0.7rem;
  padding: 2.5rem 1rem;
  text-align: center;
  color: var(--lv-muted);
}

.dash__empty i {
  font-size: 1.6rem;
  color: var(--lv-gold);
}

.dash__spinner {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  border: 2px solid var(--lv-line);
  border-top-color: var(--lv-gold);
  animation: dash-spin 0.8s linear infinite;
}

@keyframes dash-spin {
  to { transform: rotate(360deg); }
}

/* Security --------------------------------------------------------------- */
.dash__panel--security {
  display: grid;
  grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
  gap: clamp(1.5rem, 4vw, 3rem);
  background: var(--lv-cream-2);
  box-shadow: none;
}

.dash__security-copy {
  display: grid;
  align-content: start;
  gap: 0.7rem;
}

.dash__security-copy h3 {
  font-size: 1.9rem;
}

.dash__security-copy p {
  color: var(--lv-muted);
  font-size: 0.88rem;
  line-height: 1.8;
}

.dash__security-form {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.8rem;
  align-content: start;
}

.dash__security-form .lv-btn,
.dash__error {
  grid-column: 1 / -1;
}

.dash__security-form .lv-btn {
  justify-self: start;
  margin-top: 0.3rem;
}

.dash__error {
  color: #a53c32;
  font-size: 0.8rem;
  font-weight: 700;
}

/* Responsive ------------------------------------------------------------- */
@media (max-width: 1000px) {
  .dash__stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .dash__panel--security {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 600px) {
  .dash__stats {
    grid-template-columns: 1fr;
  }

  .dash__security-form {
    grid-template-columns: 1fr;
  }
}
</style>
