<template>
  <div class="booking-page">
    <!-- HERO -->
    <section class="booking-hero">
      <div class="hero-bg"></div>
      <div class="hero-overlay"></div>
      <div class="container hero-inner">
        <span class="eyebrow">{{ t('hallBooking.eyebrow') }}</span>
        <h1>{{ t('hallBooking.title') }}</h1>
        <p>{{ t('hallBooking.subtitle') }}</p>
      </div>
    </section>

    <div class="container page-body">
      <!-- SUCCESS -->
      <section v-if="confirmation" class="confirmation card">
        <div class="confirmation-icon"><i class="fas fa-circle-check"></i></div>
        <h2>{{ t('hallBooking.success.title') }}</h2>
        <p>{{ t('hallBooking.success.text') }}</p>
        <div class="confirmation-ref">
          <small>{{ t('hallBooking.success.reference') }}</small>
          <strong>{{ bookingReference }}</strong>
        </div>
        <div class="confirmation-actions">
          <button class="btn btn-primary" @click="startNew">{{ t('hallBooking.success.newBooking') }}</button>
          <NuxtLink :to="localePath('/')" class="btn btn-outline">{{ t('hallBooking.success.backHome') }}</NuxtLink>
        </div>
      </section>

      <template v-else>
        <!-- STEPS -->
        <ol class="steps">
          <li :class="{ active: !selectedHall, done: !!selectedHall }">
            <span>1</span>{{ t('hallBooking.steps.hall') }}
          </li>
          <li :class="{ active: selectedHall && !rangeEnd, done: !!rangeEnd }">
            <span>2</span>{{ t('hallBooking.steps.dates') }}
          </li>
          <li :class="{ active: !!rangeEnd }">
            <span>3</span>{{ t('hallBooking.steps.details') }}
          </li>
        </ol>

        <div class="booking-layout">
          <div class="booking-main">
            <!-- STEP 1 : HALL -->
            <section class="panel card">
              <div class="panel-head">
                <span class="step-index">01</span>
                <div>
                  <h2>{{ t('hallBooking.hall.title') }}</h2>
                  <p>{{ t('hallBooking.hall.subtitle') }}</p>
                </div>
              </div>

              <div v-if="loading" class="hall-options">
                <div v-for="n in 3" :key="n" class="hall-option skeleton-option">
                  <div class="skeleton-thumb"></div>
                  <div class="skeleton-body">
                    <div class="skeleton-line skeleton-w-60"></div>
                    <div class="skeleton-line skeleton-w-40"></div>
                  </div>
                </div>
              </div>

              <div v-else-if="halls.length" class="hall-options">
                <button
                  v-for="hall in halls"
                  :key="hall.id"
                  type="button"
                  class="hall-option"
                  :class="{ selected: selectedHallId === hall.id }"
                  @click="selectHall(hall)"
                >
                  <img :src="hall.image" :alt="hall.name" class="hall-thumb" />
                  <div class="hall-option-body">
                    <div class="hall-option-top">
                      <strong>{{ hall.name }}</strong>
                      <span class="capacity-pill"><i class="fas fa-users"></i>{{ hall.capacity }}</span>
                    </div>
                    <div v-if="hall.services.length" class="hall-services" @click.stop>
                      <span v-for="service in visibleHallServices(hall)" :key="service">{{ service }}</span>
                      <span
                        v-if="hall.services.length > maxServices"
                        class="see-more-inline"
                        role="button"
                        tabindex="0"
                        @click.stop="toggleHallServices(hall.id)"
                        @keydown.enter.stop="toggleHallServices(hall.id)"
                      >
                        {{ expandedHallServices[hall.id] ? t('hallBooking.hall.seeLess') : `+${hall.services.length - maxServices} ${t('hallBooking.hall.seeMore')}` }}
                      </span>
                    </div>
                    <div class="hall-option-price">{{ formatNumberSpaces(hall.price_per_day) }} <small>/ {{ t('home.halls.perDay') }}</small></div>
                  </div>
                  <span class="radio-mark"><i class="fas fa-check"></i></span>
                </button>
              </div>

              <div v-else class="panel-empty">
                <i class="fas fa-building"></i>
                <strong>{{ t('hallBooking.hall.emptyTitle') }}</strong>
                <p>{{ t('hallBooking.hall.emptyText') }}</p>
                <button class="btn btn-outline btn-sm" @click="fetchHalls">{{ t('hallBooking.hall.retry') }}</button>
              </div>
            </section>

            <!-- STEP 2 : DATES -->
            <section class="panel card" :class="{ muted: !selectedHall }">
              <div class="panel-head">
                <span class="step-index">02</span>
                <div>
                  <h2>{{ t('hallBooking.dates.title') }}</h2>
                  <p>{{ selectedHall ? t('hallBooking.dates.subtitle') : t('hallBooking.hall.emptyTitle') }}</p>
                </div>
              </div>

              <div v-if="selectedHall" class="dates-body">
                <div class="calendar">
                  <div class="calendar-top">
                    <button type="button" class="icon-btn" @click="prevMonth"><i class="fas fa-chevron-left"></i></button>
                    <strong>{{ monthLabel }}</strong>
                    <button type="button" class="icon-btn" @click="nextMonth"><i class="fas fa-chevron-right"></i></button>
                  </div>
                  <div class="weekdays">
                    <span v-for="d in weekdays" :key="d">{{ t(`booking.weekdays.${d}`) }}</span>
                  </div>
                  <div class="calendar-grid">
                    <button
                      v-for="cell in calendarCells"
                      :key="cell.key"
                      type="button"
                      class="day"
                      :class="{
                        muted: !cell.currentMonth,
                        booked: cell.isBooked,
                        start: isSame(rangeStart, cell.date),
                        end: isSame(rangeEnd, cell.date),
                        inrange: isBetween(cell.date)
                      }"
                      :disabled="cell.isPast || cell.isBooked"
                      @click="onDayClick(cell.date)"
                    >
                      {{ cell.date.getDate() }}
                    </button>
                  </div>
                  <div class="legend">
                    <span><i class="dot booked"></i>{{ t('hallBooking.dates.booked') }}</span>
                    <span><i class="dot selected"></i>{{ t('hallBooking.dates.selected') }}</span>
                  </div>
                </div>

                <div class="date-fields">
                  <div class="date-field">
                    <small>{{ t('hallBooking.dates.start') }}</small>
                    <strong>{{ rangeStart ? displayDate(rangeStart) : '—' }}</strong>
                  </div>
                  <div class="date-field">
                    <small>{{ t('hallBooking.dates.end') }}</small>
                    <strong>{{ rangeEnd ? displayDate(rangeEnd) : '—' }}</strong>
                  </div>
                  <div class="date-field days">
                    <small>{{ t('hallBooking.summary.days') }}</small>
                    <strong>{{ totalDays || '—' }}</strong>
                  </div>
                  <button v-if="rangeStart || rangeEnd" type="button" class="clear-btn" @click="clearDates">
                    <i class="fas fa-rotate-left"></i>{{ t('hallBooking.dates.clear') }}
                  </button>
                </div>
              </div>
            </section>

            <!-- STEP 3 : DETAILS -->
            <section class="panel card" :class="{ muted: !rangeEnd }">
              <div class="panel-head">
                <span class="step-index">03</span>
                <div>
                  <h2>{{ t('hallBooking.details.title') }}</h2>
                  <p>{{ t('hallBooking.details.subtitle') }}</p>
                </div>
              </div>

              <form v-if="rangeEnd" class="details-form" @submit.prevent="submitBooking">
                <div class="form-grid">
                  <div class="form-group">
                    <label class="form-label">{{ t('hallBooking.details.firstName') }} <span class="req">*</span></label>
                    <input v-model="form.first_name" class="form-input" type="text" required autocomplete="given-name" />
                  </div>
                  <div class="form-group">
                    <label class="form-label">{{ t('hallBooking.details.lastName') }} <span class="req">*</span></label>
                    <input v-model="form.last_name" class="form-input" type="text" required autocomplete="family-name" />
                  </div>
                  <div class="form-group">
                    <label class="form-label">{{ t('hallBooking.details.email') }} <span class="req">*</span></label>
                    <input v-model="form.email" class="form-input" type="email" required autocomplete="email" />
                  </div>
                  <div class="form-group">
                    <label class="form-label">{{ t('hallBooking.details.phone') }} <span class="req">*</span></label>
                    <input v-model="form.phone" class="form-input" type="tel" required autocomplete="tel" />
                  </div>
                  <div class="form-group full">
                    <label class="form-label">{{ t('hallBooking.details.eventType') }} <span class="req">*</span></label>
                    <select v-model="form.event_type" class="form-select" required>
                      <option disabled value="">{{ t('hallBooking.details.selectEventType') }}</option>
                      <option v-for="type in eventTypes" :key="type" :value="type">{{ t(`booking.eventTypes.${type}`) }}</option>
                    </select>
                  </div>
                </div>

                <div v-if="serviceOptions.length" class="extras">
                  <div class="extras-head">
                    <strong>{{ t('hallBooking.details.services') }}</strong>
                    <small>{{ t('hallBooking.details.servicesHint') }}</small>
                  </div>
                  <div class="extras-list">
                    <div v-for="service in serviceOptions" :key="service.name" class="extra-item">
                      <label v-if="!service.has_subservices" class="extra-line">
                        <input type="checkbox" :checked="isServiceSelected(service.name)" @change="toggleSimpleService(service)" />
                        <span>{{ service.name }}</span>
                        <strong>{{ formatNumberSpaces(service.price) }} Fbu</strong>
                      </label>
                      <div v-else class="extra-subs">
                        <strong class="extra-subs-title">{{ service.name }}</strong>
                        <label
                          v-for="sub in (service.subservices || [])"
                          :key="`${service.name}-${sub.name}`"
                          class="extra-line"
                        >
                          <input type="checkbox" :checked="isSubserviceSelected(service.name, sub.name)" @change="toggleSubservice(service.name, sub.name)" />
                          <span>{{ sub.name }}</span>
                          <strong>{{ formatNumberSpaces(sub.price) }} Fbu</strong>
                        </label>
                      </div>
                    </div>
                  </div>
                </div>

                <button class="btn btn-primary submit-btn" type="submit" :disabled="submitting">
                  <span v-if="submitting" class="spinner"></span>
                  {{ submitting ? t('hallBooking.details.sending') : t('hallBooking.details.submit') }}
                </button>
              </form>
            </section>
          </div>

          <!-- SUMMARY -->
          <aside class="summary card">
            <h2>{{ t('hallBooking.summary.title') }}</h2>

            <div v-if="selectedHall" class="summary-hall">
              <img :src="selectedHall.image" :alt="selectedHall.name" />
              <div>
                <strong>{{ selectedHall.name }}</strong>
                <small><i class="fas fa-users"></i>{{ selectedHall.capacity }} · {{ t('hallBooking.summary.hall') }}</small>
              </div>
            </div>

            <div class="summary-rows">
              <div class="summary-row">
                <span>{{ t('hallBooking.summary.start') }}</span>
                <strong>{{ rangeStart ? displayDate(rangeStart) : '—' }}</strong>
              </div>
              <div class="summary-row">
                <span>{{ t('hallBooking.summary.end') }}</span>
                <strong>{{ rangeEnd ? displayDate(rangeEnd) : '—' }}</strong>
              </div>
              <div class="summary-row">
                <span>{{ t('hallBooking.summary.days') }}</span>
                <strong>{{ totalDays || '—' }}</strong>
              </div>
              <div v-if="selectedHall" class="summary-row">
                <span>{{ t('hallBooking.summary.pricePerDay') }}</span>
                <strong>{{ formatNumberSpaces(selectedHall.price_per_day) }} Fbu</strong>
              </div>
              <div v-if="addonsTotal > 0" class="summary-row">
                <span>{{ t('hallBooking.summary.services') }}</span>
                <strong>+ {{ formatNumberSpaces(addonsTotal) }} Fbu</strong>
              </div>
            </div>

            <div class="summary-total">
              <span>{{ t('hallBooking.summary.total') }}</span>
              <strong>{{ formatNumberSpaces(total) }} <small>Fbu</small></strong>
            </div>

            <p v-if="!selectedHall || !rangeEnd" class="summary-hint">{{ t('hallBooking.summary.empty') }}</p>
          </aside>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup>
import { api } from '~/composables/useApi'
import { useMoney } from '~/composables/useMoney'
import { notify } from '~/composables/useNotification'

const { t, locale } = useI18n()
const localePath = useLocalePath()
const route = useRoute()
const { formatNumberSpaces } = useMoney()

const weekdays = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']
const eventTypes = ['wedding', 'seminar', 'conference', 'birthday', 'meeting', 'other']
const hallImages = [
  'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1431540015161-0bf868a2d407?auto=format&fit=crop&w=600&q=80'
]

const maxServices = 3
const expandedHallServices = ref({})
const halls = ref([])
const loading = ref(true)
const calendarRanges = ref([])
const selectedHallId = ref(null)
const rangeStart = ref(null)
const rangeEnd = ref(null)
const viewMonth = ref(new Date(new Date().getFullYear(), new Date().getMonth(), 1))
const confirmation = ref(null)
const submitting = ref(false)

const form = reactive({
  first_name: '',
  last_name: '',
  email: '',
  phone: '',
  event_type: '',
  additional_services_selected: []
})

const serviceRank = (name) => {
  const value = name.toLowerCase()
  const priorities = [
    ['sonorisation', 'sound', 'audio'],
    ['décoration', 'decoration', 'decor'],
    ['traiteur', 'catering', 'repas'],
    ['boisson', 'boissons', 'drink'],
    ['photo', 'photographie'],
    ['table', 'chaise', 'mobilier']
  ]
  const index = priorities.findIndex((keywords) => keywords.some((keyword) => value.includes(keyword)))
  return index === -1 ? priorities.length : index
}

const visibleHallServices = (hall) =>
  expandedHallServices.value[hall.id] ? hall.services : hall.services.slice(0, maxServices)

const toggleHallServices = (id) => {
  expandedHallServices.value = { ...expandedHallServices.value, [id]: !expandedHallServices.value[id] }
}

const selectedHall = computed(() => halls.value.find((hall) => hall.id === selectedHallId.value) || null)

const totalDays = computed(() => {
  if (!rangeStart.value) return 0
  if (!rangeEnd.value) return 1
  return Math.floor((rangeEnd.value - rangeStart.value) / 86400000) + 1
})

const monthLabel = computed(() =>
  viewMonth.value.toLocaleDateString(locale.value === 'en' ? 'en-US' : 'fr-FR', { month: 'long', year: 'numeric' })
)

const bookingReference = computed(() => {
  const booking = confirmation.value?.booking || confirmation.value || {}
  return booking.code || booking.id || '—'
})

const bookedSet = computed(() => {
  const set = new Set()
  if (!selectedHallId.value) return set
  for (const range of calendarRanges.value) {
    if (Number(range.hall_id) !== Number(selectedHallId.value)) continue
    const start = new Date(range.start_date)
    const end = new Date(range.end_date)
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      set.add(fmt(d))
    }
  }
  return set
})

const calendarCells = computed(() => {
  const first = new Date(viewMonth.value.getFullYear(), viewMonth.value.getMonth(), 1)
  const offset = (first.getDay() + 6) % 7
  const start = new Date(first)
  start.setDate(first.getDate() - offset)

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  return Array.from({ length: 42 }, (_, i) => {
    const d = new Date(start)
    d.setDate(start.getDate() + i)
    return {
      key: fmt(d) + '-' + i,
      date: d,
      currentMonth: d.getMonth() === viewMonth.value.getMonth(),
      isPast: d < today,
      isBooked: bookedSet.value.has(fmt(d))
    }
  })
})

const serviceOptions = computed(() =>
  selectedHall.value && Array.isArray(selectedHall.value.additional_services)
    ? selectedHall.value.additional_services
    : []
)

const addonsTotal = computed(() => {
  const selected = Array.isArray(form.additional_services_selected) ? form.additional_services_selected : []
  const index = new Map(serviceOptions.value.map((s) => [String(s?.name || ''), s]))
  let total = 0
  for (const item of selected) {
    const config = index.get(String(item?.name || ''))
    if (!config) continue
    if (config.has_subservices) {
      const subIndex = new Map((config.subservices || []).map((s) => [String(s?.name || ''), Number(s?.price || 0)]))
      for (const sub of item.subservices || []) {
        total += subIndex.get(String(sub?.name || '')) || 0
      }
    } else {
      total += Number(config.price || 0)
    }
  }
  return total
})

const baseTotal = computed(() => (selectedHall.value ? totalDays.value * Number(selectedHall.value.price_per_day || 0) : 0))
const total = computed(() => Math.round((baseTotal.value + addonsTotal.value) * 100) / 100)

const fmt = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const displayDate = (d) => d ? d.toLocaleDateString(locale.value === 'en' ? 'en-US' : 'fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'
const isSame = (a, b) => !!(a && b && fmt(a) === fmt(b))
const isBetween = (d) => !!(rangeStart.value && rangeEnd.value && d > rangeStart.value && d < rangeEnd.value)

const fetchHalls = async () => {
  loading.value = true
  try {
    const res = await api.get('halls/')
    halls.value = Array.isArray(res.data)
      ? res.data.map((hall, index) => ({
          ...hall,
          image: hallImages[index % hallImages.length],
          services: (Array.isArray(hall.additional_services) ? hall.additional_services : [])
            .map((service) => (service && service.name ? String(service.name).trim() : ''))
            .filter(Boolean)
            .sort((a, b) => serviceRank(a) - serviceRank(b) || a.localeCompare(b))
        }))
      : []
  } catch {
    halls.value = []
    notify(t('hallBooking.errors.loadHalls'), 'danger')
  } finally {
    loading.value = false
  }
}

const fetchCalendar = async () => {
  if (!selectedHallId.value) {
    calendarRanges.value = []
    return
  }
  try {
    const res = await api.get('bookings/calendar/', { params: { hall: selectedHallId.value } })
    calendarRanges.value = Array.isArray(res.data) ? res.data : []
  } catch {
    calendarRanges.value = []
    notify(t('hallBooking.errors.loadCalendar'), 'warning')
  }
}

const fetchMe = async () => {
  try {
    const res = await api.get('me/')
    const user = res.data || {}
    if (user.email) form.email = user.email
    if (user.first_name) form.first_name = user.first_name
    if (user.last_name) form.last_name = user.last_name
  } catch {
    /* guest checkout is allowed */
  }
}

const selectHall = (hall) => {
  selectedHallId.value = hall.id
}

const pendingRange = ref(null)

const parseQueryDate = (value) => {
  if (!value || typeof value !== 'string') return null
  const date = new Date(`${value}T00:00:00`)
  return Number.isNaN(date.getTime()) ? null : date
}

watch(selectedHallId, async () => {
  rangeStart.value = null
  rangeEnd.value = null
  form.additional_services_selected = []
  await fetchCalendar()

  if (pendingRange.value) {
    const { start, end } = pendingRange.value
    pendingRange.value = null
    if (start && end && end >= start && !hasConflict(start, end)) {
      rangeStart.value = start
      rangeEnd.value = end
    }
  }
})

const hasConflict = (start, end) => {
  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    if (bookedSet.value.has(fmt(new Date(d)))) return true
  }
  return false
}

const onDayClick = (date) => {
  if (!rangeStart.value || rangeEnd.value) {
    rangeStart.value = date
    rangeEnd.value = null
    return
  }
  if (date < rangeStart.value) {
    rangeStart.value = date
    rangeEnd.value = null
    return
  }
  if (hasConflict(rangeStart.value, date)) {
    notify(t('booking.notify.hasBookedDates'), 'warning')
    return
  }
  rangeEnd.value = date
}

const clearDates = () => {
  rangeStart.value = null
  rangeEnd.value = null
}

const prevMonth = () => {
  viewMonth.value = new Date(viewMonth.value.getFullYear(), viewMonth.value.getMonth() - 1, 1)
}
const nextMonth = () => {
  viewMonth.value = new Date(viewMonth.value.getFullYear(), viewMonth.value.getMonth() + 1, 1)
}

const isServiceSelected = (name) =>
  (form.additional_services_selected || []).some((s) => String(s?.name || '') === String(name || ''))

const toggleSimpleService = (service) => {
  const name = String(service?.name || '').trim()
  if (!name) return
  const list = [...(form.additional_services_selected || [])]
  const idx = list.findIndex((s) => String(s?.name || '') === name)
  if (idx >= 0) list.splice(idx, 1)
  else list.push({ name })
  form.additional_services_selected = list
}

const isSubserviceSelected = (serviceName, subName) => {
  const item = (form.additional_services_selected || []).find((s) => String(s?.name || '') === String(serviceName || ''))
  return (Array.isArray(item?.subservices) ? item.subservices : []).some((s) => String(s?.name || '') === String(subName || ''))
}

const toggleSubservice = (serviceName, subName) => {
  const name = String(serviceName || '').trim()
  const sub = String(subName || '').trim()
  if (!name || !sub) return
  const list = [...(form.additional_services_selected || [])]
  let item = list.find((s) => String(s?.name || '') === name)
  if (!item) {
    list.push({ name, subservices: [{ name: sub }] })
    form.additional_services_selected = list
    return
  }
  const subs = [...(Array.isArray(item.subservices) ? item.subservices : [])]
  const idx = subs.findIndex((s) => String(s?.name || '') === sub)
  if (idx >= 0) subs.splice(idx, 1)
  else subs.push({ name: sub })
  if (!subs.length) {
    form.additional_services_selected = list.filter((s) => String(s?.name || '') !== name)
  } else {
    item.subservices = subs
    form.additional_services_selected = list
  }
}

const submitBooking = async () => {
  if (!selectedHallId.value || !rangeStart.value || !rangeEnd.value) {
    notify(t('hallBooking.errors.selectDates'), 'warning')
    return
  }
  if (hasConflict(rangeStart.value, rangeEnd.value)) {
    notify(t('booking.notify.periodAlreadyBooked'), 'warning')
    return
  }
  submitting.value = true
  try {
    const res = await api.post('bookings/guest/', {
      hall: selectedHallId.value,
      full_name: `${form.first_name.trim()} ${form.last_name.trim()}`.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      event_type: form.event_type,
      start_date: fmt(rangeStart.value),
      end_date: fmt(rangeEnd.value),
      additional_services_selected: form.additional_services_selected
    })
    confirmation.value = res.data
    notify(res.data?.message || t('booking.notify.bookingSuccess'), 'success')
    await fetchCalendar()
    if (process.client) window.scrollTo({ top: 0, behavior: 'smooth' })
  } catch (error) {
    const data = error?.response?.data
    const message = typeof data?.detail === 'string'
      ? data.detail
      : data && typeof data === 'object'
        ? Object.values(data).flat().find((v) => typeof v === 'string')
        : null
    notify(message || t('hallBooking.errors.bookingFailed'), 'danger')
  } finally {
    submitting.value = false
  }
}

const startNew = () => {
  confirmation.value = null
  form.first_name = ''
  form.last_name = ''
  form.email = ''
  form.phone = ''
  form.event_type = ''
  form.additional_services_selected = []
  clearDates()
  fetchCalendar()
}

onMounted(async () => {
  const start = parseQueryDate(route.query.start)
  const end = parseQueryDate(route.query.end)
  if (start && end && end >= start) pendingRange.value = { start, end }

  await fetchHalls()

  const hallQuery = route.query.hall
  if (hallQuery) {
    const match = halls.value.find((hall) => String(hall.id) === String(hallQuery))
    if (match) selectedHallId.value = match.id
  } else if (halls.value.length === 1) {
    selectedHallId.value = halls.value[0].id
  }

  if (localStorage.getItem('access_token')) await fetchMe()
})
</script>

<style scoped>
.booking-page {
  background: var(--gray-50);
  min-height: 100vh;
  padding-bottom: clamp(3rem, 6vw, 5rem);
}

.container {
  width: 100%;
  max-width: 1240px;
  margin: 0 auto;
  padding: 0 1rem;
}

/* Hero */
.booking-hero {
  position: relative;
  min-height: 280px;
  display: flex;
  align-items: center;
  overflow: hidden;
}
.hero-bg {
  position: absolute;
  inset: 0;
  background: url('https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1800&q=80') center / cover no-repeat;
}
.hero-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, rgba(10, 18, 40, 0.92), rgba(15, 23, 42, 0.6));
}
.hero-inner {
  position: relative;
  z-index: 1;
  padding-top: 72px;
  padding-bottom: 1rem;
  color: #fff;
}
.eyebrow {
  display: inline-block;
  color: var(--accent);
  font-weight: 800;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  font-size: 0.78rem;
  margin-bottom: 0.6rem;
}
.hero-inner h1 {
  font-family: var(--font-serif);
  font-size: clamp(2rem, 5vw, 3.2rem);
  margin: 0 0 0.5rem;
}
.hero-inner p {
  color: rgba(255, 255, 255, 0.82);
  margin: 0;
  max-width: 640px;
}

.page-body { padding-top: 1.5rem; }

/* Steps */
.steps {
  list-style: none;
  display: flex;
  gap: 0.5rem;
  padding: 0;
  margin: 0 0 1.5rem;
  flex-wrap: wrap;
}
.steps li {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  background: #fff;
  border: 1px solid var(--gray-200);
  border-radius: var(--rounded-full);
  padding: 0.5rem 0.9rem;
  color: var(--gray-500);
  font-weight: 700;
  font-size: 0.86rem;
}
.steps li span {
  width: 24px;
  height: 24px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: var(--gray-100);
  font-size: 0.75rem;
}
.steps li.active {
  border-color: var(--accent);
  color: var(--gray-900);
  box-shadow: var(--shadow-gold);
}
.steps li.active span { background: var(--accent); }
.steps li.done {
  color: var(--primary);
  border-color: rgba(215, 111, 2, 0.35);
}
.steps li.done span { background: var(--primary); color: #fff; }

/* Layout */
.booking-layout {
  display: grid;
  grid-template-columns: 1fr 340px;
  gap: 1.25rem;
  align-items: start;
}
.booking-main { display: grid; gap: 1.25rem; }
.panel,
.summary,
.confirmation {
  background: #fff;
  border: 1px solid var(--gray-200);
  border-radius: var(--rounded-xl);
  box-shadow: var(--shadow-sm);
  padding: clamp(1.1rem, 2.5vw, 1.6rem);
}
.panel.muted { opacity: 0.72; }
.panel-head {
  display: flex;
  align-items: flex-start;
  gap: 0.9rem;
  margin-bottom: 1.2rem;
}
.step-index {
  font-family: var(--font-serif);
  font-size: 1.5rem;
  color: var(--accent);
  line-height: 1;
}
.panel-head h2 {
  font-family: var(--font-serif);
  font-size: 1.2rem;
  color: var(--gray-900);
  margin: 0 0 0.2rem;
}
.panel-head p {
  color: var(--gray-500);
  font-size: 0.88rem;
  margin: 0;
}

/* Hall options */
.hall-options { display: grid; gap: 0.7rem; }
.hall-option {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 1rem;
  text-align: left;
  padding: 0.7rem;
  border: 1px solid var(--gray-200);
  border-radius: var(--rounded-lg);
  background: var(--gray-50);
  cursor: pointer;
  transition: var(--transition-fast);
}
.hall-option:hover {
  border-color: rgba(212, 175, 55, 0.6);
  background: #fff;
}
.hall-option.selected {
  border-color: var(--primary);
  background: rgba(215, 111, 2, 0.05);
  box-shadow: inset 0 0 0 1px var(--primary);
}
.hall-thumb,
.skeleton-thumb {
  width: 104px;
  height: 84px;
  flex-shrink: 0;
  object-fit: cover;
  border-radius: var(--rounded-md);
}
.hall-option-body { flex: 1; min-width: 0; }
.hall-option-top {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
  margin-bottom: 0.35rem;
}
.hall-option-top strong { color: var(--gray-900); font-size: 1rem; }
.capacity-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  background: rgba(212, 175, 55, 0.18);
  color: #8a6508;
  border-radius: var(--rounded-full);
  padding: 0.15rem 0.55rem;
  font-size: 0.72rem;
  font-weight: 800;
}
.hall-services {
  display: flex;
  flex-wrap: wrap;
  gap: 0.3rem;
  margin-bottom: 0.35rem;
}
.hall-services > span:not(.see-more-inline) {
  background: rgba(215, 111, 2, 0.08);
  border: 1px solid rgba(215, 111, 2, 0.18);
  border-radius: var(--rounded-full);
  padding: 0.15rem 0.5rem;
  font-size: 0.7rem;
  font-weight: 600;
  color: var(--gray-600);
}
.see-more-inline {
  color: var(--primary);
  font-weight: 800;
  font-size: 0.7rem;
  text-decoration: underline;
  text-underline-offset: 2px;
  cursor: pointer;
  padding: 0.15rem 0;
}
.hall-option-price {
  color: var(--primary);
  font-weight: 800;
  font-family: var(--font-serif);
  font-size: 1.05rem;
}
.hall-option-price small {
  color: var(--gray-400);
  font-family: var(--font-sans);
  font-size: 0.75rem;
  font-weight: 600;
}
.radio-mark {
  width: 22px;
  height: 22px;
  flex-shrink: 0;
  border-radius: 50%;
  border: 2px solid var(--gray-300);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: transparent;
  font-size: 0.7rem;
}
.hall-option.selected .radio-mark {
  background: var(--primary);
  border-color: var(--primary);
  color: #fff;
}

.panel-empty { text-align: center; padding: 2rem 1rem; color: var(--gray-500); }
.panel-empty i {
  display: block;
  font-size: 2rem;
  color: var(--accent);
  margin-bottom: 0.6rem;
}
.panel-empty strong { display: block; color: var(--gray-800); margin-bottom: 0.25rem; }
.panel-empty p { margin: 0 0 0.9rem; }

/* Calendar */
.dates-body {
  display: grid;
  grid-template-columns: 1fr 220px;
  gap: 1.2rem;
}
.calendar-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 0.7rem;
}
.calendar-top strong { text-transform: capitalize; color: var(--gray-800); }
.icon-btn {
  width: 30px;
  height: 30px;
  border-radius: var(--rounded-md);
  border: 1px solid var(--gray-200);
  background: #fff;
  color: var(--gray-700);
}
.icon-btn:hover { border-color: var(--accent); color: var(--primary); }
.weekdays,
.calendar-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 0.25rem;
}
.weekdays span {
  text-align: center;
  font-size: 0.72rem;
  font-weight: 800;
  color: var(--gray-400);
  padding-bottom: 0.3rem;
}
.day {
  height: 38px;
  border: 1px solid var(--gray-200);
  border-radius: var(--rounded-md);
  background: #fff;
  color: var(--gray-800);
  font-weight: 600;
  font-size: 0.85rem;
}
.day:hover:not(:disabled) { border-color: var(--accent); }
.day.muted { color: var(--gray-300); background: var(--gray-50); }
.day.booked,
.day:disabled {
  background: #fef2f2;
  border-color: #fecaca;
  color: #b91c1c;
  cursor: not-allowed;
  opacity: 0.75;
}
.day.start,
.day.end { background: var(--primary); border-color: var(--primary); color: #fff; }
.day.inrange { background: rgba(215, 111, 2, 0.12); border-color: rgba(215, 111, 2, 0.3); }
.legend {
  display: flex;
  gap: 1rem;
  margin-top: 0.7rem;
  font-size: 0.76rem;
  color: var(--gray-500);
}
.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  display: inline-block;
  margin-right: 0.3rem;
}
.dot.booked { background: #ef4444; }
.dot.selected { background: var(--primary); }

.date-fields { display: grid; gap: 0.6rem; align-content: start; }
.date-field {
  border: 1px solid var(--gray-200);
  border-radius: var(--rounded-md);
  padding: 0.65rem 0.75rem;
  background: var(--gray-50);
}
.date-field small {
  display: block;
  color: var(--gray-400);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  font-size: 0.68rem;
  margin-bottom: 0.2rem;
}
.date-field strong { color: var(--gray-800); font-size: 0.9rem; }
.date-field.days strong {
  color: var(--primary);
  font-family: var(--font-serif);
  font-size: 1.2rem;
}
.clear-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
  border: 1px solid var(--gray-200);
  background: #fff;
  border-radius: var(--rounded-md);
  padding: 0.5rem;
  color: var(--gray-600);
  font-weight: 700;
  font-size: 0.8rem;
}

/* Details */
.details-form .form-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.9rem;
  margin-bottom: 1.2rem;
}
.form-group.full { grid-column: 1 / -1; }
.form-group .form-label {
  display: block;
  font-weight: 700;
  color: var(--gray-700);
  font-size: 0.85rem;
  margin-bottom: 0.35rem;
}
.req { color: var(--danger); }
.extras {
  border-top: 1px solid var(--gray-200);
  padding-top: 1rem;
  margin-bottom: 1.2rem;
}
.extras-head { display: grid; gap: 0.15rem; margin-bottom: 0.7rem; }
.extras-head strong { color: var(--gray-800); }
.extras-head small { color: var(--gray-400); }
.extras-list { display: grid; gap: 0.5rem; }
.extra-item {
  border: 1px solid var(--gray-200);
  border-radius: var(--rounded-md);
  padding: 0.6rem 0.75rem;
  background: var(--gray-50);
}
.extra-line {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  cursor: pointer;
  font-size: 0.88rem;
  color: var(--gray-700);
}
.extra-line span { flex: 1; }
.extra-line strong { color: var(--primary); white-space: nowrap; }
.extra-subs-title {
  display: block;
  color: var(--gray-800);
  margin-bottom: 0.4rem;
  font-size: 0.85rem;
}
.extra-subs .extra-line { padding: 0.25rem 0 0.25rem 0.5rem; }
.submit-btn { width: 100%; }
.spinner {
  width: 14px;
  height: 14px;
  border: 2px solid rgba(255, 255, 255, 0.4);
  border-top-color: #fff;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }

/* Summary */
.summary { position: sticky; top: 90px; }
.summary h2 {
  font-family: var(--font-serif);
  font-size: 1.25rem;
  color: var(--gray-900);
  margin: 0 0 1rem;
}
.summary-hall {
  display: flex;
  gap: 0.7rem;
  align-items: center;
  padding-bottom: 1rem;
  border-bottom: 1px solid var(--gray-200);
  margin-bottom: 0.6rem;
}
.summary-hall img {
  width: 62px;
  height: 56px;
  object-fit: cover;
  border-radius: var(--rounded-md);
}
.summary-hall strong { display: block; color: var(--gray-900); font-size: 0.94rem; }
.summary-hall small { color: var(--gray-400); font-size: 0.75rem; }
.summary-hall small i { color: var(--primary); margin-right: 0.25rem; }
.summary-row {
  display: flex;
  justify-content: space-between;
  gap: 0.5rem;
  padding: 0.5rem 0;
  border-bottom: 1px dashed var(--gray-200);
  font-size: 0.87rem;
}
.summary-row span { color: var(--gray-500); }
.summary-row strong { color: var(--gray-800); text-align: right; }
.summary-total {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 0.8rem;
  padding-top: 0.9rem;
  border-top: 2px solid var(--gray-800);
}
.summary-total span { color: var(--gray-700); font-weight: 700; }
.summary-total strong {
  font-family: var(--font-serif);
  font-size: 1.6rem;
  color: var(--primary);
}
.summary-total small { font-family: var(--font-sans); font-size: 0.8rem; }
.summary-hint { color: var(--gray-400); font-size: 0.78rem; line-height: 1.5; margin: 0.8rem 0 0; }

/* Confirmation */
.confirmation {
  max-width: 620px;
  margin: 1.5rem auto 3rem;
  text-align: center;
  padding: 2.5rem 1.5rem;
}
.confirmation-icon {
  width: 70px;
  height: 70px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: rgba(16, 185, 129, 0.12);
  color: var(--success);
  font-size: 2rem;
  margin-bottom: 1rem;
}
.confirmation h2 { font-family: var(--font-serif); color: var(--gray-900); margin: 0 0 0.6rem; }
.confirmation > p {
  color: var(--gray-500);
  line-height: 1.7;
  margin: 0 auto 1.2rem;
  max-width: 480px;
}
.confirmation-ref {
  display: inline-grid;
  gap: 0.2rem;
  background: var(--gray-50);
  border: 1px solid var(--gray-200);
  border-radius: var(--rounded-lg);
  padding: 0.7rem 1.4rem;
}
.confirmation-ref small {
  color: var(--gray-400);
  text-transform: uppercase;
  letter-spacing: 0.06em;
  font-size: 0.68rem;
}
.confirmation-ref strong {
  font-family: var(--font-serif);
  font-size: 1.3rem;
  color: var(--primary);
}
.confirmation-actions {
  display: flex;
  gap: 0.7rem;
  justify-content: center;
  flex-wrap: wrap;
  margin-top: 1.5rem;
}

/* Skeletons */
.skeleton-option { pointer-events: none; }
.skeleton-thumb,
.skeleton-line {
  background: linear-gradient(90deg, #eef2f7 25%, #e2e8f0 37%, #eef2f7 63%);
  background-size: 400% 100%;
  animation: shimmer 1.4s ease infinite;
  border-radius: var(--rounded-md);
}
.skeleton-line { height: 12px; margin-bottom: 0.6rem; }
.skeleton-w-60 { width: 60%; }
.skeleton-w-40 { width: 40%; }
@keyframes shimmer {
  0% { background-position: 100% 0; }
  100% { background-position: 0 0; }
}

@media (max-width: 960px) {
  .booking-layout { grid-template-columns: 1fr; }
  .summary { position: static; }
}

@media (max-width: 700px) {
  .dates-body { grid-template-columns: 1fr; }
  .details-form .form-grid { grid-template-columns: 1fr; }
}
</style>
