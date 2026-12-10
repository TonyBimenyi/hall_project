<template>
  <div class="booking-page">
    <!-- HERO -->
    <section class="booking-hero">
      <div class="hero-bg"></div>
      <div class="hero-overlay"></div>
      <div class="container hero-inner">
        <span class="eyebrow">{{ t('hotelBooking.eyebrow') }}</span>
        <h1>{{ t('hotelBooking.title') }}</h1>
        <p>{{ t('hotelBooking.subtitle') }}</p>
      </div>
    </section>

    <div class="container page-body">
      <!-- SUCCESS -->
      <section v-if="confirmation" class="confirmation card">
        <div class="confirmation-icon"><i class="fas fa-circle-check"></i></div>
        <h2>{{ t('hotelBooking.success.title') }}</h2>
        <p>{{ t('hotelBooking.success.text') }}</p>
        <div class="confirmation-ref">
          <small>{{ t('hotelBooking.success.reference') }}</small>
          <strong>{{ confirmation.code || confirmation.booking?.code || confirmation.booking?.id }}</strong>
        </div>
        <p class="confirmation-mail" :class="{ warn: !confirmation.email_sent }">
          <i :class="confirmation.email_sent ? 'fas fa-envelope-circle-check' : 'fas fa-triangle-exclamation'"></i>
          {{ confirmation.email_sent ? t('hotelBooking.success.emailSent') : t('hotelBooking.success.emailNotSent') }}
        </p>
        <div class="confirmation-actions">
          <button class="btn btn-primary" @click="startNew">{{ t('hotelBooking.success.newBooking') }}</button>
          <NuxtLink :to="localePath('/hotel')" class="btn btn-outline">{{ t('hotelBooking.success.backHotel') }}</NuxtLink>
        </div>
      </section>

      <template v-else>
        <!-- STEPS -->
        <ol class="steps">
          <li :class="{ active: !selectedRoom, done: !!selectedRoom }">
            <span>1</span>{{ t('hotelBooking.steps.room') }}
          </li>
          <li :class="{ active: selectedRoom && !checkOut, done: !!checkOut }">
            <span>2</span>{{ t('hotelBooking.steps.dates') }}
          </li>
          <li :class="{ active: !!checkOut }">
            <span>3</span>{{ t('hotelBooking.steps.details') }}
          </li>
        </ol>

        <div class="booking-layout">
          <div class="booking-main">
            <!-- STEP 1 : ROOM -->
            <section class="panel card">
              <div class="panel-head">
                <span class="step-index">01</span>
                <div>
                  <h2>{{ t('hotelBooking.room.title') }}</h2>
                  <p>{{ t('hotelBooking.room.subtitle') }}</p>
                </div>
              </div>

              <div v-if="loading" class="room-options">
                <div v-for="n in 3" :key="n" class="room-option skeleton-option">
                  <div class="skeleton-thumb"></div>
                  <div class="skeleton-body">
                    <div class="skeleton-line skeleton-w-60"></div>
                    <div class="skeleton-line skeleton-w-40"></div>
                  </div>
                </div>
              </div>

              <div v-else-if="rooms.length" class="room-options">
                <button
                  v-for="room in rooms"
                  :key="room.id"
                  type="button"
                  class="room-option"
                  :class="{ selected: selectedRoomId === room.id }"
                  @click="selectRoom(room)"
                >
                  <img :src="room.image" :alt="room.name" class="room-thumb" />
                  <div class="room-option-body">
                    <div class="room-option-top">
                      <strong>{{ room.name }}</strong>
                      <span class="type-pill">{{ room.room_type_label }}</span>
                    </div>
                    <div class="room-option-meta">
                      <span><i class="fas fa-door-number"></i>{{ room.room_number }}</span>
                      <span><i class="fas fa-user-group"></i>{{ room.capacity }} {{ t('hotel.rooms.perPerson') }}</span>
                    </div>
                    <div v-if="room.services.length" class="room-option-services">
                      <span v-for="service in visibleOptionServices(room)" :key="service">{{ service }}</span>
                      <span
                        v-if="room.services.length > maxOptionServices"
                        class="see-more-inline"
                        role="button"
                        tabindex="0"
                        @click.stop="toggleOptionServices(room.id)"
                        @keydown.enter.stop="toggleOptionServices(room.id)"
                      >
                        {{ expandedOptionServices[room.id] ? t('hotel.rooms.seeLess') : `+${room.services.length - maxOptionServices} ${t('hotel.rooms.seeMore')}` }}
                      </span>
                    </div>
                    <div class="room-option-price">{{ formatNumberSpaces(room.price_per_night) }} <small>/ {{ t('hotel.rooms.night') }}</small></div>
                  </div>
                  <span class="radio-mark"><i class="fas fa-check"></i></span>
                </button>
              </div>

              <div v-else class="panel-empty">
                <i class="fas fa-bed"></i>
                <strong>{{ t('hotelBooking.room.emptyTitle') }}</strong>
                <p>{{ t('hotelBooking.room.emptyText') }}</p>
                <button class="btn btn-outline btn-sm" @click="fetchRooms">{{ t('hotelBooking.room.retry') }}</button>
              </div>
            </section>

            <!-- STEP 2 : DATES -->
            <section class="panel card" :class="{ muted: !selectedRoom }">
              <div class="panel-head">
                <span class="step-index">02</span>
                <div>
                  <h2>{{ t('hotelBooking.dates.title') }}</h2>
                  <p>{{ selectedRoom ? t('hotelBooking.dates.subtitle') : t('hotelBooking.room.emptyTitle') }}</p>
                </div>
              </div>

              <div v-if="selectedRoom" class="dates-body">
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
                        start: isSame(checkIn, cell.date),
                        end: isSame(checkOut, cell.date),
                        inrange: isBetween(cell.date)
                      }"
                      :disabled="cell.isPast || cell.isBooked"
                      @click="onDayClick(cell.date)"
                    >
                      {{ cell.date.getDate() }}
                    </button>
                  </div>
                  <div class="legend">
                    <span><i class="dot booked"></i>{{ t('hotelBooking.dates.booked') }}</span>
                    <span><i class="dot selected"></i>{{ t('hotelBooking.dates.selected') }}</span>
                  </div>
                </div>

                <div class="date-fields">
                  <div class="date-field">
                    <small>{{ t('hotelBooking.dates.checkIn') }}</small>
                    <strong>{{ checkIn ? displayDate(checkIn) : '—' }}</strong>
                  </div>
                  <div class="date-field">
                    <small>{{ t('hotelBooking.dates.checkOut') }}</small>
                    <strong>{{ checkOut ? displayDate(checkOut) : '—' }}</strong>
                  </div>
                  <div class="date-field nights">
                    <small>{{ t('hotelBooking.summary.nights') }}</small>
                    <strong>{{ nights || '—' }}</strong>
                  </div>
                  <button v-if="checkIn || checkOut" type="button" class="clear-btn" @click="clearDates">
                    <i class="fas fa-rotate-left"></i>{{ t('hotelBooking.dates.clear') }}
                  </button>
                </div>
              </div>
            </section>

            <!-- STEP 3 : DETAILS -->
            <section class="panel card" :class="{ muted: !checkOut }">
              <div class="panel-head">
                <span class="step-index">03</span>
                <div>
                  <h2>{{ t('hotelBooking.details.title') }}</h2>
                  <p>{{ t('hotelBooking.details.subtitle') }}</p>
                </div>
              </div>

              <form v-if="checkOut" class="details-form" @submit.prevent="submit">
                <div class="form-grid">
                  <div class="form-group">
                    <label class="form-label">{{ t('hotelBooking.details.fullName') }} <span class="req">*</span></label>
                    <input v-model="form.full_name" class="form-input" type="text" required autocomplete="name" />
                  </div>
                  <div class="form-group">
                    <label class="form-label">{{ t('hotelBooking.details.email') }} <span class="req">*</span></label>
                    <input v-model="form.email" class="form-input" type="email" required autocomplete="email" />
                  </div>
                  <div class="form-group">
                    <label class="form-label">{{ t('hotelBooking.details.phone') }} <span class="req">*</span></label>
                    <input v-model="form.phone" class="form-input" type="tel" required autocomplete="tel" />
                  </div>
                </div>

                <div v-if="serviceOptions.length" class="extras">
                  <div class="extras-head">
                    <strong>{{ t('hotelBooking.details.services') }}</strong>
                    <small>{{ t('hotelBooking.details.servicesHint') }}</small>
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
                  {{ submitting ? t('hotelBooking.details.sending') : t('hotelBooking.details.submit') }}
                </button>
              </form>
            </section>
          </div>

          <!-- SUMMARY -->
          <aside class="summary card">
            <h2>{{ t('hotelBooking.summary.title') }}</h2>

            <div class="summary-room" v-if="selectedRoom">
              <img :src="selectedRoom.image" :alt="selectedRoom.name" />
              <div>
                <strong>{{ selectedRoom.name }}</strong>
                <small>{{ selectedRoom.room_type_label }} · {{ t('hotelBooking.summary.room') }} {{ selectedRoom.room_number }}</small>
              </div>
            </div>

            <div class="summary-rows">
              <div class="summary-row">
                <span>{{ t('hotelBooking.summary.checkIn') }}</span>
                <strong>{{ checkIn ? displayDate(checkIn) : '—' }}</strong>
              </div>
              <div class="summary-row">
                <span>{{ t('hotelBooking.summary.checkOut') }}</span>
                <strong>{{ checkOut ? displayDate(checkOut) : '—' }}</strong>
              </div>
              <div class="summary-row">
                <span>{{ t('hotelBooking.summary.nights') }}</span>
                <strong>{{ nights || '—' }}</strong>
              </div>
              <div v-if="selectedRoom" class="summary-row">
                <span>{{ t('hotelBooking.summary.pricePerNight') }}</span>
                <strong>{{ formatNumberSpaces(selectedRoom.price_per_night) }} Fbu</strong>
              </div>
              <div v-if="addonsTotal > 0" class="summary-row">
                <span>{{ t('hotelBooking.summary.services') }}</span>
                <strong>+ {{ formatNumberSpaces(addonsTotal) }} Fbu</strong>
              </div>
              <div v-if="taxTotal > 0" class="summary-row">
                <span>{{ t('hotelBooking.summary.tax') }}</span>
                <strong>{{ formatNumberSpaces(taxTotal) }} Fbu</strong>
              </div>
            </div>

            <div class="summary-total">
              <span>{{ t('hotelBooking.summary.total') }}</span>
              <strong>{{ formatNumberSpaces(total) }} <small>Fbu</small></strong>
            </div>

            <p v-if="!selectedRoom || !checkOut" class="summary-hint">{{ t('hotelBooking.summary.empty') }}</p>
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
const roomImages = {
  single: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=600&q=80',
  double: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=600&q=80',
  twin: 'https://images.unsplash.com/photo-1584132967334-10e028bd69f7?auto=format&fit=crop&w=600&q=80',
  suite: 'https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=600&q=80',
  family: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=600&q=80'
}
const defaultRoomImage = 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=600&q=80'

const maxOptionServices = 3
const expandedOptionServices = ref({})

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

const visibleOptionServices = (room) =>
  expandedOptionServices.value[room.id] ? room.services : room.services.slice(0, maxOptionServices)

const toggleOptionServices = (id) => {
  expandedOptionServices.value = { ...expandedOptionServices.value, [id]: !expandedOptionServices.value[id] }
}

const rooms = ref([])
const loading = ref(true)
const calendarRanges = ref([])
const selectedRoomId = ref(route.query.room ? Number(route.query.room) : null)
const checkIn = ref(null)
const checkOut = ref(null)
const viewMonth = ref(new Date(new Date().getFullYear(), new Date().getMonth(), 1))
const confirmation = ref(null)
const submitting = ref(false)

const form = reactive({
  full_name: '',
  email: '',
  phone: '',
  additional_services_selected: []
})

const selectedRoom = computed(() => rooms.value.find((room) => room.id === selectedRoomId.value) || null)

const nights = computed(() => {
  if (!checkIn.value || !checkOut.value) return 0
  return Math.max(1, Math.round((checkOut.value - checkIn.value) / 86400000))
})

const monthLabel = computed(() =>
  viewMonth.value.toLocaleDateString(locale.value === 'en' ? 'en-US' : 'fr-FR', { month: 'long', year: 'numeric' })
)

const bookedSet = computed(() => {
  const set = new Set()
  if (!selectedRoomId.value) return set
  for (const range of calendarRanges.value) {
    if (Number(range.room_id) !== Number(selectedRoomId.value)) continue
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
  selectedRoom.value && Array.isArray(selectedRoom.value.additional_services)
    ? selectedRoom.value.additional_services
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

const baseTotal = computed(() => (selectedRoom.value ? nights.value * Number(selectedRoom.value.price_per_night || 0) : 0))
// Le prix de la chambre est deja TTC : la taxe de 5% est incluse, pas ajoutee.
const taxTotal = computed(() => Math.round((baseTotal.value - (baseTotal.value / 1.05)) * 100) / 100)
const total = computed(() => Math.round((baseTotal.value + addonsTotal.value) * 100) / 100)

const fmt = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const displayDate = (d) => d ? d.toLocaleDateString(locale.value === 'en' ? 'en-US' : 'fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'
const isSame = (a, b) => !!(a && b && fmt(a) === fmt(b))
const isBetween = (d) => !!(checkIn.value && checkOut.value && d > checkIn.value && d < checkOut.value)

const fetchRooms = async () => {
  loading.value = true
  try {
    const res = await api.get('rooms/public/')
    rooms.value = Array.isArray(res.data)
      ? res.data.map((room) => ({
          ...room,
          image: roomImages[room.room_type] || defaultRoomImage,
          services: (Array.isArray(room.additional_services) ? room.additional_services : [])
            .map((service) => (service && service.name ? String(service.name).trim() : ''))
            .filter(Boolean)
            .sort((a, b) => serviceRank(a) - serviceRank(b) || a.localeCompare(b))
        }))
      : []
  } catch {
    rooms.value = []
    notify(t('hotelBooking.errors.loadRooms'), 'danger')
  } finally {
    loading.value = false
  }
}

const fetchCalendar = async () => {
  if (!selectedRoomId.value) {
    calendarRanges.value = []
    return
  }
  try {
    const res = await api.get('bookings/calendar/', { params: { room: selectedRoomId.value } })
    calendarRanges.value = Array.isArray(res.data) ? res.data : []
  } catch {
    calendarRanges.value = []
    notify(t('hotelBooking.errors.loadCalendar'), 'warning')
  }
}

const fetchMe = async () => {
  try {
    const res = await api.get('me/')
    const user = res.data || {}
    if (user.email) form.email = user.email
    if (user.first_name || user.last_name) form.full_name = `${user.first_name || ''} ${user.last_name || ''}`.trim()
  } catch {
    /* guest checkout is allowed */
  }
}

const selectRoom = (room) => {
  selectedRoomId.value = room.id
}

watch(selectedRoomId, () => {
  checkIn.value = null
  checkOut.value = null
  form.additional_services_selected = []
  fetchCalendar()
})

const hasConflict = (start, end) => {
  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    if (bookedSet.value.has(fmt(new Date(d)))) return true
  }
  return false
}

const onDayClick = (date) => {
  if (!checkIn.value || checkOut.value) {
    checkIn.value = date
    checkOut.value = null
    return
  }
  if (date <= checkIn.value) {
    checkIn.value = date
    checkOut.value = null
    return
  }
  if (hasConflict(checkIn.value, date)) {
    notify(t('booking.notify.hasBookedDates'), 'warning')
    return
  }
  checkOut.value = date
}

const clearDates = () => {
  checkIn.value = null
  checkOut.value = null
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

const submit = async () => {
  if (!selectedRoomId.value || !checkIn.value || !checkOut.value) {
    notify(t('hotelBooking.errors.selectDates'), 'warning')
    return
  }
  submitting.value = true
  try {
    const res = await api.post('bookings/guest-room/', {
      full_name: form.full_name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      room_ids: [selectedRoomId.value],
      start_date: fmt(checkIn.value),
      end_date: fmt(checkOut.value),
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
    notify(message || t('hotelBooking.errors.bookingFailed'), 'danger')
  } finally {
    submitting.value = false
  }
}

const startNew = () => {
  confirmation.value = null
  form.full_name = ''
  form.email = ''
  form.phone = ''
  form.additional_services_selected = []
  clearDates()
  fetchCalendar()
}

onMounted(async () => {
  await fetchRooms()
  if (selectedRoomId.value) await fetchCalendar()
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
  background: url('https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1800&q=80') center / cover no-repeat;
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

.page-body {
  padding-top: 1.5rem;
}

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
.steps li.active span {
  background: var(--accent);
}
.steps li.done {
  color: var(--primary);
  border-color: rgba(215, 111, 2, 0.35);
}
.steps li.done span {
  background: var(--primary);
  color: #fff;
}

/* Layout */
.booking-layout {
  display: grid;
  grid-template-columns: 1fr 340px;
  gap: 1.25rem;
  align-items: start;
}
.booking-main {
  display: grid;
  gap: 1.25rem;
}
.panel,
.summary,
.confirmation {
  background: #fff;
  border: 1px solid var(--gray-200);
  border-radius: var(--rounded-xl);
  box-shadow: var(--shadow-sm);
  padding: clamp(1.1rem, 2.5vw, 1.6rem);
}
.panel.muted {
  opacity: 0.72;
}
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

/* Room options */
.room-options {
  display: grid;
  gap: 0.7rem;
}
.room-option {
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
.room-option:hover {
  border-color: rgba(212, 175, 55, 0.6);
  background: #fff;
}
.room-option.selected {
  border-color: var(--primary);
  background: rgba(215, 111, 2, 0.05);
  box-shadow: inset 0 0 0 1px var(--primary);
}
.room-thumb,
.skeleton-thumb {
  width: 104px;
  height: 84px;
  flex-shrink: 0;
  object-fit: cover;
  border-radius: var(--rounded-md);
}
.room-option-body {
  flex: 1;
  min-width: 0;
}
.room-option-top {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
  margin-bottom: 0.35rem;
}
.room-option-top strong {
  color: var(--gray-900);
  font-size: 1rem;
}
.type-pill {
  background: rgba(212, 175, 55, 0.18);
  color: #8a6508;
  border-radius: var(--rounded-full);
  padding: 0.15rem 0.55rem;
  font-size: 0.7rem;
  font-weight: 800;
  text-transform: uppercase;
}
.room-option-meta {
  display: flex;
  gap: 0.8rem;
  flex-wrap: wrap;
  color: var(--gray-500);
  font-size: 0.78rem;
  margin-bottom: 0.3rem;
}
.room-option-meta i {
  color: var(--primary);
  margin-right: 0.25rem;
}
.room-option-services {
  display: flex;
  flex-wrap: wrap;
  gap: 0.3rem;
  margin-bottom: 0.35rem;
}
.room-option-services > span:not(.see-more-inline) {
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
.room-option-price {
  color: var(--primary);
  font-weight: 800;
  font-family: var(--font-serif);
  font-size: 1.05rem;
}
.room-option-price small {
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
.room-option.selected .radio-mark {
  background: var(--primary);
  border-color: var(--primary);
  color: #fff;
}

.panel-empty {
  text-align: center;
  padding: 2rem 1rem;
  color: var(--gray-500);
}
.panel-empty i {
  display: block;
  font-size: 2rem;
  color: var(--accent);
  margin-bottom: 0.6rem;
}
.panel-empty strong {
  display: block;
  color: var(--gray-800);
  margin-bottom: 0.25rem;
}
.panel-empty p {
  margin: 0 0 0.9rem;
}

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
.calendar-top strong {
  text-transform: capitalize;
  color: var(--gray-800);
}
.icon-btn {
  width: 30px;
  height: 30px;
  border-radius: var(--rounded-md);
  border: 1px solid var(--gray-200);
  background: #fff;
  color: var(--gray-700);
}
.icon-btn:hover {
  border-color: var(--accent);
  color: var(--primary);
}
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
.day:hover:not(:disabled) {
  border-color: var(--accent);
}
.day.muted {
  color: var(--gray-300);
  background: var(--gray-50);
}
.day.booked,
.day:disabled {
  background: #fef2f2;
  border-color: #fecaca;
  color: #b91c1c;
  cursor: not-allowed;
  opacity: 0.75;
}
.day.start,
.day.end {
  background: var(--primary);
  border-color: var(--primary);
  color: #fff;
}
.day.inrange {
  background: rgba(215, 111, 2, 0.12);
  border-color: rgba(215, 111, 2, 0.3);
}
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

.date-fields {
  display: grid;
  gap: 0.6rem;
  align-content: start;
}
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
.date-field strong {
  color: var(--gray-800);
  font-size: 0.9rem;
}
.date-field.nights strong {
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
.extras-head {
  display: grid;
  gap: 0.15rem;
  margin-bottom: 0.7rem;
}
.extras-head strong { color: var(--gray-800); }
.extras-head small { color: var(--gray-400); }
.extras-list {
  display: grid;
  gap: 0.5rem;
}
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
.extra-subs .extra-line {
  padding: 0.25rem 0 0.25rem 0.5rem;
}
.submit-btn {
  width: 100%;
}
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
.summary {
  position: sticky;
  top: 90px;
}
.summary h2 {
  font-family: var(--font-serif);
  font-size: 1.25rem;
  color: var(--gray-900);
  margin: 0 0 1rem;
}
.summary-room {
  display: flex;
  gap: 0.7rem;
  align-items: center;
  padding-bottom: 1rem;
  border-bottom: 1px solid var(--gray-200);
  margin-bottom: 0.6rem;
}
.summary-room img {
  width: 62px;
  height: 56px;
  object-fit: cover;
  border-radius: var(--rounded-md);
}
.summary-room strong {
  display: block;
  color: var(--gray-900);
  font-size: 0.94rem;
}
.summary-room small {
  color: var(--gray-400);
  font-size: 0.75rem;
}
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
.summary-total span {
  color: var(--gray-700);
  font-weight: 700;
}
.summary-total strong {
  font-family: var(--font-serif);
  font-size: 1.6rem;
  color: var(--primary);
}
.summary-total small { font-family: var(--font-sans); font-size: 0.8rem; }
.summary-hint {
  color: var(--gray-400);
  font-size: 0.78rem;
  line-height: 1.5;
  margin: 0.8rem 0 0;
}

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
.confirmation h2 {
  font-family: var(--font-serif);
  color: var(--gray-900);
  margin: 0 0 0.6rem;
}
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
  margin-bottom: 1rem;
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
.confirmation-mail {
  font-size: 0.85rem !important;
  color: var(--success) !important;
}
.confirmation-mail.warn { color: var(--warning) !important; }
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
