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
        <!-- STEPPER -->
        <nav class="wizard-steps" aria-label="Booking steps">
          <div class="stepper-track"><span :style="{ width: progressWidth }"></span></div>
          <button
            v-for="(step, index) in steps"
            :key="step.key"
            type="button"
            class="step-item"
            :class="{
              active: currentStep === index + 1,
              done: index + 1 < currentStep,
              disabled: index + 1 !== currentStep && !canNavigate(index + 1)
            }"
            :disabled="index + 1 !== currentStep && !canNavigate(index + 1)"
            @click="goToStep(index + 1)"
          >
            <span class="step-circle">
              <i v-if="index + 1 < currentStep" class="fas fa-check"></i>
              <template v-else>{{ index + 1 }}</template>
            </span>
            <span class="step-label">{{ t(step.label) }}</span>
          </button>
        </nav>

        <div class="wizard card">
          <!-- STEP 1 : ROOMS -->
          <section v-show="currentStep === 1" class="step-panel">
            <div class="step-heading">
              <span class="step-icon"><i class="fas fa-bed"></i></span>
              <div>
                <h2>{{ t('hotelBooking.room.title') }}</h2>
                <p>{{ t('hotelBooking.room.subtitle') }}</p>
              </div>
            </div>

            <div v-if="loading" class="room-grid">
              <div v-for="n in 4" :key="n" class="room-card skeleton-card">
                <div class="skeleton-media"></div>
                <div class="skeleton-body">
                  <div class="skeleton-line skeleton-w-60"></div>
                  <div class="skeleton-line skeleton-w-40"></div>
                </div>
              </div>
            </div>

            <div v-else-if="rooms.length" class="room-grid">
              <article
                v-for="(room, index) in rooms"
                :key="room.id"
                class="room-card"
                :class="{ selected: isRoomSelected(room.id) }"
                :style="{ animationDelay: `${Math.min(index, 7) * 55}ms` }"
                role="button"
                tabindex="0"
                :aria-pressed="isRoomSelected(room.id)"
                @click="toggleRoom(room)"
                @keydown.enter.self.prevent="toggleRoom(room)"
                @keydown.space.self.prevent="toggleRoom(room)"
              >
                <div class="room-media">
                  <Transition name="img-fade" mode="out-in">
                    <img
                      :key="`${room.id}-${currentImageIndex(room.id)}`"
                      :src="roomGallery(room)[currentImageIndex(room.id)]"
                      :alt="`${room.name} — ${t('hotelBooking.room.gallery')}`"
                      class="room-thumb"
                      loading="lazy"
                      decoding="async"
                    />
                  </Transition>

                  <span v-if="isRoomSelected(room.id)" class="selected-ribbon">
                    <i class="fas fa-check"></i>{{ t('hotelBooking.room.selectedRibbon') }}
                  </span>

                  <button
                    v-if="roomGallery(room).length > 1"
                    type="button"
                    class="gallery-nav left"
                    :aria-label="t('hotelBooking.room.gallery')"
                    @click.stop="shiftRoomImage(room, -1)"
                  >
                    <i class="fas fa-chevron-left"></i>
                  </button>
                  <button
                    v-if="roomGallery(room).length > 1"
                    type="button"
                    class="gallery-nav right"
                    :aria-label="t('hotelBooking.room.gallery')"
                    @click.stop="shiftRoomImage(room, 1)"
                  >
                    <i class="fas fa-chevron-right"></i>
                  </button>

                  <div class="room-price-badge">
                    <div class="room-price-main">
                      <strong>{{ formatNumberSpaces(room.price_per_night) }}</strong>
                      <span>Fbu</span>
                    </div>
                    <small>{{ t('hotelBooking.room.perNightTaxIncluded') }}</small>
                  </div>

                  <div v-if="roomGallery(room).length > 1" class="gallery-dots" @click.stop>
                    <button
                      v-for="(image, imageIndex) in roomGallery(room)"
                      :key="image"
                      type="button"
                      :class="{ active: currentImageIndex(room.id) === imageIndex }"
                      :aria-label="t('hotelBooking.room.photoOf', { current: imageIndex + 1, total: roomGallery(room).length })"
                      @click.stop="setRoomImage(room.id, imageIndex)"
                    ></button>
                  </div>
                </div>

                <div class="room-body">
                  <div class="room-top">
                    <strong>{{ room.name }}</strong>
                    <span class="type-pill">{{ room.room_type_label }}</span>
                  </div>
                  <div class="room-meta">
                    <span><i class="fas fa-door-open"></i>{{ t('hotelBooking.summary.room') }} {{ room.room_number }}</span>
                    <span><i class="fas fa-user-group"></i>{{ room.capacity }} {{ t('hotel.rooms.perPerson') }}</span>
                  </div>

                  <div class="services-head">
                    <span class="services-title"><i class="fas fa-concierge-bell"></i>{{ t('hotelBooking.room.services') }}</span>
                    <button
                      v-if="roomServices(room).length"
                      type="button"
                      class="view-services-btn"
                      @click.stop="openServiceModal(room)"
                    >
                      {{ t('hotelBooking.room.viewAll') }}<i class="fas fa-arrow-up-right-from-square"></i>
                    </button>
                  </div>

                  <div v-if="roomServices(room).length" class="room-services">
                    <span v-for="service in roomServices(room).slice(0, 3)" :key="service.name" class="service-chip">
                      <i :class="serviceIcon(service.name)"></i>{{ service.name }}
                    </span>
                    <button
                      v-if="roomServices(room).length > 3"
                      type="button"
                      class="service-more"
                      @click.stop="openServiceModal(room)"
                    >
                      +{{ roomServices(room).length - 3 }}
                    </button>
                  </div>
                  <span v-else class="room-no-service">{{ t('hotelBooking.room.noServices') }}</span>
                </div>
              </article>
            </div>

            <div v-else class="panel-empty">
              <i class="fas fa-bed"></i>
              <strong>{{ t('hotelBooking.room.emptyTitle') }}</strong>
              <p>{{ t('hotelBooking.room.emptyText') }}</p>
              <button class="btn btn-outline btn-sm" @click="fetchRooms">{{ t('hotelBooking.room.retry') }}</button>
            </div>

            <div v-if="selectedRooms.length" class="selection-note">
              <span class="selection-icon"><i class="fas fa-circle-check"></i></span>
              <span class="selection-text">{{ t('hotelBooking.room.selectedCount', { count: selectedRooms.length }) }}</span>
              <strong class="selection-price">
                {{ formatNumberSpaces(roomsPerNightTotal) }} Fbu
                <small>/ {{ t('hotel.rooms.night') }}</small>
              </strong>
            </div>
          </section>

          <!-- STEP 2 : DATES -->
          <section v-show="currentStep === 2" class="step-panel">
            <div class="step-heading">
              <span class="step-icon"><i class="fas fa-calendar-days"></i></span>
              <div>
                <h2>{{ t('hotelBooking.dates.title') }}</h2>
                <p>{{ t('hotelBooking.dates.subtitle') }}</p>
              </div>
            </div>

            <div class="selected-room-chips">
              <span v-for="room in selectedRooms" :key="room.id" class="room-chip">
                <i class="fas fa-bed"></i>{{ room.name }} · {{ room.room_number }}
              </span>
            </div>

            <div class="dates-layout">
              <div class="calendar-card">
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

              <aside class="stay-summary">
                <div class="stay-field">
                  <small>{{ t('hotelBooking.dates.checkIn') }}</small>
                  <strong>{{ checkIn ? displayDate(checkIn) : '—' }}</strong>
                </div>
                <div class="stay-arrow"><i class="fas fa-arrow-down"></i></div>
                <div class="stay-field">
                  <small>{{ t('hotelBooking.dates.checkOut') }}</small>
                  <strong>{{ checkOut ? displayDate(checkOut) : '—' }}</strong>
                </div>
                <div class="nights-card">
                  <strong>{{ nights || '—' }}</strong>
                  <span>{{ t('hotelBooking.dates.nights') }}</span>
                </div>
                <button v-if="checkIn || checkOut" type="button" class="clear-btn" @click="clearDates">
                  <i class="fas fa-rotate-left"></i>{{ t('hotelBooking.dates.clear') }}
                </button>
                <p class="stay-hint">{{ t('hotelBooking.dates.availability') }}</p>
              </aside>
            </div>
          </section>

          <!-- STEP 3 : DETAILS -->
          <section v-show="currentStep === 3" class="step-panel">
            <div class="step-heading">
              <span class="step-icon"><i class="fas fa-user"></i></span>
              <div>
                <h2>{{ t('hotelBooking.details.title') }}</h2>
                <p>{{ t('hotelBooking.details.subtitle') }}</p>
              </div>
            </div>

            <div class="details-grid">
              <div class="form-group full">
                <label class="form-label">{{ t('hotelBooking.details.fullName') }} <span class="req">*</span></label>
                <input
                  v-model="form.full_name"
                  class="form-input"
                  :class="{ invalid: fieldErrors.full_name }"
                  type="text"
                  autocomplete="name"
                  @input="clearError('full_name')"
                />
                <small v-if="fieldErrors.full_name" class="field-error">{{ fieldErrors.full_name }}</small>
              </div>
              <div class="form-group">
                <label class="form-label">{{ t('hotelBooking.details.email') }} <span class="req">*</span></label>
                <input
                  v-model="form.email"
                  class="form-input"
                  :class="{ invalid: fieldErrors.email }"
                  type="email"
                  autocomplete="email"
                  @input="clearError('email')"
                />
                <small v-if="fieldErrors.email" class="field-error">{{ fieldErrors.email }}</small>
              </div>
              <div class="form-group">
                <label class="form-label">{{ t('hotelBooking.details.phone') }} <span class="req">*</span></label>
                <input
                  v-model="form.phone"
                  class="form-input"
                  :class="{ invalid: fieldErrors.phone }"
                  type="tel"
                  autocomplete="tel"
                  @input="clearError('phone')"
                />
                <small v-if="fieldErrors.phone" class="field-error">{{ fieldErrors.phone }}</small>
              </div>
            </div>

            <div v-if="serviceOptions.length" class="extras">
              <div class="extras-head">
                <div>
                  <strong>{{ t('hotelBooking.details.services') }}</strong>
                  <small>{{ t('hotelBooking.details.servicesHint') }}</small>
                </div>
                <span class="optional-pill">{{ t('hotelBooking.details.optional') }}</span>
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
            <div v-else class="extras-empty">
              <i class="fas fa-concierge-bell"></i>
              <span>{{ t('hotelBooking.details.noServices') }}</span>
            </div>
          </section>

          <!-- STEP 4 : SUMMARY -->
          <section v-show="currentStep === 4" class="step-panel">
            <div class="step-heading">
              <span class="step-icon"><i class="fas fa-receipt"></i></span>
              <div>
                <h2>{{ t('hotelBooking.summary.title') }}</h2>
                <p>{{ t('hotelBooking.summary.subtitle') }}</p>
              </div>
            </div>

            <div class="review-grid">
              <div class="review-block">
                <div class="review-head">
                  <h3><i class="fas fa-bed"></i>{{ t('hotelBooking.summary.rooms') }}</h3>
                  <button type="button" class="link-btn" @click="goToStep(1)">{{ t('hotelBooking.summary.edit') }}</button>
                </div>
                <div class="review-rooms">
                  <div v-for="room in selectedRooms" :key="room.id" class="review-room">
                    <img :src="room.image" :alt="room.name" />
                    <div class="review-room-info">
                      <strong>{{ room.name }}</strong>
                      <small>{{ room.room_type_label }} · {{ t('hotelBooking.summary.room') }} {{ room.room_number }}</small>
                    </div>
                    <span class="review-room-price">{{ formatNumberSpaces(room.price_per_night) }}<small> Fbu</small></span>
                  </div>
                </div>
              </div>

              <div class="review-block">
                <div class="review-head">
                  <h3><i class="fas fa-calendar-days"></i>{{ t('hotelBooking.summary.dates') }}</h3>
                  <button type="button" class="link-btn" @click="goToStep(2)">{{ t('hotelBooking.summary.edit') }}</button>
                </div>
                <div class="review-rows">
                  <div class="review-row">
                    <span>{{ t('hotelBooking.summary.checkIn') }}</span>
                    <strong>{{ checkIn ? displayDate(checkIn) : '—' }}</strong>
                  </div>
                  <div class="review-row">
                    <span>{{ t('hotelBooking.summary.checkOut') }}</span>
                    <strong>{{ checkOut ? displayDate(checkOut) : '—' }}</strong>
                  </div>
                  <div class="review-row">
                    <span>{{ t('hotelBooking.summary.nights') }}</span>
                    <strong>{{ nights || '—' }}</strong>
                  </div>
                </div>
              </div>

              <div class="review-block">
                <div class="review-head">
                  <h3><i class="fas fa-user"></i>{{ t('hotelBooking.summary.guest') }}</h3>
                  <button type="button" class="link-btn" @click="goToStep(3)">{{ t('hotelBooking.summary.edit') }}</button>
                </div>
                <div class="review-rows">
                  <div class="review-row">
                    <span>{{ t('hotelBooking.details.fullName') }}</span>
                    <strong>{{ form.full_name || '—' }}</strong>
                  </div>
                  <div class="review-row">
                    <span>{{ t('hotelBooking.details.email') }}</span>
                    <strong>{{ form.email || '—' }}</strong>
                  </div>
                  <div class="review-row">
                    <span>{{ t('hotelBooking.details.phone') }}</span>
                    <strong>{{ form.phone || '—' }}</strong>
                  </div>
                </div>
              </div>

              <div v-if="addonsTotal > 0" class="review-block">
                <div class="review-head">
                  <h3><i class="fas fa-concierge-bell"></i>{{ t('hotelBooking.summary.services') }}</h3>
                  <button type="button" class="link-btn" @click="goToStep(3)">{{ t('hotelBooking.summary.edit') }}</button>
                </div>
                <div class="review-rows">
                  <div v-for="item in selectedServicesSummary" :key="item.key" class="review-row">
                    <span>{{ item.label }}</span>
                    <strong>{{ formatNumberSpaces(item.price) }} Fbu</strong>
                  </div>
                </div>
              </div>
            </div>

            <div class="price-box">
              <div class="price-row">
                <span>{{ t('hotelBooking.summary.accommodation') }} <small>({{ nights }} {{ t('hotelBooking.summary.nights').toLowerCase() }} × {{ selectedRooms.length }} {{ t('hotelBooking.summary.rooms').toLowerCase() }})</small></span>
                <strong>{{ formatNumberSpaces(baseTotal) }} Fbu</strong>
              </div>
              <div v-if="addonsTotal > 0" class="price-row">
                <span>{{ t('hotelBooking.summary.services') }}</span>
                <strong>{{ formatNumberSpaces(addonsTotal) }} Fbu</strong>
              </div>
              <div class="price-row tax-row">
                <span>{{ t('hotelBooking.summary.tax') }}</span>
                <strong>{{ formatNumberSpaces(taxTotal) }} Fbu</strong>
              </div>
              <div class="price-total">
                <span>{{ t('hotelBooking.summary.total') }}</span>
                <strong>{{ formatNumberSpaces(total) }} <small>Fbu</small></strong>
              </div>
              <p class="tax-note"><i class="fas fa-circle-info"></i>{{ t('hotelBooking.summary.taxNote') }}</p>
            </div>
          </section>

          <!-- FOOTER NAV -->
          <div class="wizard-footer">
            <button class="btn btn-outline nav-btn" type="button" :disabled="currentStep === 1" @click="prevStep">
              <i class="fas fa-arrow-left"></i>{{ t('hotelBooking.nav.back') }}
            </button>

            <div class="footer-center">
              <small>{{ t('hotelBooking.nav.stepOf', { current: currentStep, total: steps.length }) }}</small>
              <strong v-if="total > 0">{{ formatNumberSpaces(total) }} <small>Fbu</small></strong>
            </div>

            <button v-if="currentStep < 4" class="btn btn-primary nav-btn" type="button" @click="nextStep">
              {{ t('hotelBooking.nav.continue') }}<i class="fas fa-arrow-right"></i>
            </button>
            <button v-else class="btn btn-primary nav-btn" type="button" :disabled="submitting" @click="submit">
              <span v-if="submitting" class="spinner"></span>
              <i v-else class="fas fa-circle-check"></i>
              {{ submitting ? t('hotelBooking.details.sending') : t('hotelBooking.summary.confirm') }}
            </button>
          </div>
        </div>
      </template>
    </div>

    <!-- ROOM SERVICES / GALLERY MODAL -->
    <Teleport to="body">
      <Transition name="modal">
        <div v-if="serviceModalRoom" class="service-modal" @click.self="closeServiceModal">
          <div
            class="service-modal-card"
            role="dialog"
            aria-modal="true"
            :aria-label="t('hotelBooking.room.servicesTitle')"
          >
            <button
              type="button"
              class="modal-close"
              :aria-label="t('hotelBooking.room.close')"
              @click="closeServiceModal"
            >
              <i class="fas fa-xmark"></i>
            </button>

            <div class="service-modal-media">
              <Transition name="img-fade" mode="out-in">
                <img
                  :key="`modal-${serviceModalRoom.id}-${serviceModalImageIndex}`"
                  :src="largeImage(serviceModalGallery[serviceModalImageIndex])"
                  :alt="`${serviceModalRoom.name} — ${t('hotelBooking.room.gallery')}`"
                />
              </Transition>

              <span class="modal-photo-count">
                {{ t('hotelBooking.room.photoOf', { current: serviceModalImageIndex + 1, total: serviceModalGallery.length }) }}
              </span>

              <template v-if="serviceModalGallery.length > 1">
                <button type="button" class="modal-nav left" :aria-label="t('hotelBooking.room.gallery')" @click="shiftModalImage(-1)">
                  <i class="fas fa-chevron-left"></i>
                </button>
                <button type="button" class="modal-nav right" :aria-label="t('hotelBooking.room.gallery')" @click="shiftModalImage(1)">
                  <i class="fas fa-chevron-right"></i>
                </button>
                <div class="modal-dots">
                  <button
                    v-for="(image, imageIndex) in serviceModalGallery"
                    :key="image"
                    type="button"
                    :class="{ active: serviceModalImageIndex === imageIndex }"
                    :aria-label="t('hotelBooking.room.photoOf', { current: imageIndex + 1, total: serviceModalGallery.length })"
                    @click="serviceModalImageIndex = imageIndex"
                  ></button>
                </div>
              </template>
            </div>

            <div class="service-modal-body">
              <div class="modal-heading">
                <span class="type-pill">{{ serviceModalRoom.room_type_label }}</span>
                <h3>{{ serviceModalRoom.name }}</h3>
                <p>
                  <span><i class="fas fa-door-open"></i>{{ t('hotelBooking.summary.room') }} {{ serviceModalRoom.room_number }}</span>
                  <span><i class="fas fa-user-group"></i>{{ serviceModalRoom.capacity }} {{ t('hotel.rooms.perPerson') }}</span>
                </p>
              </div>

              <div class="modal-price">
                <div class="modal-price-main">
                  <strong>{{ formatNumberSpaces(serviceModalRoom.price_per_night) }}</strong>
                  <span>Fbu</span>
                </div>
                <small>{{ t('hotelBooking.room.perNightTaxIncluded') }}</small>
              </div>

              <h4 class="modal-services-title">
                <i class="fas fa-concierge-bell"></i>{{ t('hotelBooking.room.servicesTitle') }}
              </h4>

              <ul v-if="roomServices(serviceModalRoom).length" class="modal-services">
                <li v-for="service in roomServices(serviceModalRoom)" :key="service.name" class="modal-service">
                  <span class="modal-service-icon"><i :class="serviceIcon(service.name)"></i></span>
                  <div class="modal-service-body">
                    <strong>{{ service.name }}</strong>
                    <div v-if="service.has_subservices && (service.subservices || []).length" class="modal-subservices">
                      <span v-for="sub in service.subservices" :key="`${service.name}-${sub.name}`">
                        {{ sub.name }} <em>{{ formatNumberSpaces(sub.price) }} Fbu</em>
                      </span>
                    </div>
                  </div>
                  <span class="modal-service-price">{{ servicePriceLabel(service) }}</span>
                </li>
              </ul>
              <p v-else class="modal-empty">{{ t('hotelBooking.room.noServices') }}</p>

              <button
                type="button"
                class="btn modal-select-btn"
                :class="isRoomSelected(serviceModalRoom.id) ? 'btn-outline' : 'btn-primary'"
                @click="toggleFromModal(serviceModalRoom)"
              >
                <i :class="isRoomSelected(serviceModalRoom.id) ? 'fas fa-minus' : 'fas fa-plus'"></i>
                {{ isRoomSelected(serviceModalRoom.id) ? t('hotelBooking.room.removeRoom') : t('hotelBooking.room.selectRoom') }}
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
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

const roomGalleries = {
  single: [
    'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=900&q=82',
    'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=82',
    'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=900&q=82'
  ],
  double: [
    'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=900&q=82',
    'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=900&q=82',
    'https://images.unsplash.com/photo-1595576508898-0ad5c879a061?auto=format&fit=crop&w=900&q=82'
  ],
  twin: [
    'https://images.unsplash.com/photo-1584132967334-10e028bd69f7?auto=format&fit=crop&w=900&q=82',
    'https://images.unsplash.com/photo-1594563703937-fdc640497dcd?auto=format&fit=crop&w=900&q=82',
    'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?auto=format&fit=crop&w=900&q=82'
  ],
  suite: [
    'https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=900&q=82',
    'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=900&q=82',
    'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=900&q=82'
  ],
  family: [
    'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=900&q=82',
    'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=900&q=82',
    'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=900&q=82'
  ]
}
const defaultRoomGallery = [
  'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=900&q=82',
  'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=82',
  'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=900&q=82'
]

const steps = [
  { key: 'room', label: 'hotelBooking.steps.room' },
  { key: 'dates', label: 'hotelBooking.steps.dates' },
  { key: 'details', label: 'hotelBooking.steps.details' },
  { key: 'summary', label: 'hotelBooking.steps.summary' }
]

const serviceRank = (name) => {
  const value = name.toLowerCase()
  const priorities = [
    ['petit-déjeuner', 'petit dejeuner', 'breakfast'],
    ['pause-café', 'pause café', 'pause-cafe', 'pause cafe'],
    ['déjeuner', 'dejeuner', 'lunch'],
    ['dîner', 'diner', 'dinner'],
    ['wifi', 'wi-fi', 'internet'],
    ['parking', 'garage'],
    ['climatisation', 'air condition', 'clim'],
    ['salle de bain', 'bathroom', 'douche', 'bain'],
    ['tv', 'télévision', 'television'],
    ['navette', 'transfert', 'transport', 'taxi'],
    ['spa', 'massage'],
    ['blanchisserie', 'lessive', 'laundry', 'repassage'],
    ['restaurant', 'restauration', 'repas']
  ]
  const index = priorities.findIndex((keywords) => keywords.some((keyword) => value.includes(keyword)))
  return index === -1 ? priorities.length : index
}

const serviceIcon = (name) => {
  const value = String(name || '').toLowerCase()
  if (/(petit-déjeuner|petit dejeuner|breakfast)/.test(value)) return 'fas fa-mug-hot'
  if (/(pause-café|pause café|pause-cafe|café|coffee)/.test(value)) return 'fas fa-mug-saucer'
  if (/(déjeuner|dejeuner|dîner|diner|lunch|dinner|repas|restaurant|restauration)/.test(value)) return 'fas fa-utensils'
  if (/(wifi|wi-fi|internet)/.test(value)) return 'fas fa-wifi'
  if (/(parking|garage)/.test(value)) return 'fas fa-square-parking'
  if (/(climatisation|air condition|\bac\b|clim)/.test(value)) return 'fas fa-snowflake'
  if (/(salle de bain|bathroom|douche|bain)/.test(value)) return 'fas fa-bath'
  if (/(tv|télévision|television)/.test(value)) return 'fas fa-tv'
  if (/(navette|transfert|transport|taxi|aéroport|aeroport)/.test(value)) return 'fas fa-van-shuttle'
  if (/(spa|massage)/.test(value)) return 'fas fa-spa'
  if (/(bar|boisson|vin)/.test(value)) return 'fas fa-martini-glass'
  if (/(blanchisserie|lessive|laundry|repassage)/.test(value)) return 'fas fa-shirt'
  if (/(piscine|pool)/.test(value)) return 'fas fa-water-ladder'
  return 'fas fa-circle-check'
}

const roomGallery = (room) => {
  const gallery = Array.isArray(room?.gallery) ? room.gallery.filter(Boolean) : []
  return gallery.length ? gallery : defaultRoomGallery
}

const roomServices = (room) => (Array.isArray(room?.detailedServices) ? room.detailedServices : [])

const largeImage = (url) =>
  String(url || '')
    .replace('w=900', 'w=1400')
    .replace('q=82', 'q=88')

const rooms = ref([])
const loading = ref(true)
const calendarRanges = ref([])
const selectedRoomIds = ref([])
const checkIn = ref(null)
const checkOut = ref(null)
const viewMonth = ref(new Date(new Date().getFullYear(), new Date().getMonth(), 1))
const confirmation = ref(null)
const submitting = ref(false)
const currentStep = ref(1)
const fieldErrors = ref({})
const imageIndexes = reactive({})
const serviceModalRoom = ref(null)
const serviceModalImageIndex = ref(0)

const form = reactive({
  full_name: '',
  email: '',
  phone: '',
  additional_services_selected: []
})

const serviceModalGallery = computed(() =>
  serviceModalRoom.value ? roomGallery(serviceModalRoom.value) : []
)

const currentImageIndex = (roomId) => Number(imageIndexes[roomId] || 0)

const setRoomImage = (roomId, index) => {
  imageIndexes[roomId] = index
}

const shiftRoomImage = (room, delta) => {
  const gallery = roomGallery(room)
  if (gallery.length < 2) return
  const current = currentImageIndex(room.id)
  imageIndexes[room.id] = (current + delta + gallery.length) % gallery.length
}

const openServiceModal = (room) => {
  serviceModalRoom.value = room
  serviceModalImageIndex.value = currentImageIndex(room.id)
}

const closeServiceModal = () => {
  serviceModalRoom.value = null
}

const shiftModalImage = (delta) => {
  const gallery = serviceModalGallery.value
  if (gallery.length < 2) return
  serviceModalImageIndex.value = (serviceModalImageIndex.value + delta + gallery.length) % gallery.length
}

const toggleFromModal = async (room) => {
  if (!room) return
  await toggleRoom(room)
}

const servicePriceLabel = (service) => {
  if (!service) return ''
  if (service.has_subservices) {
    const prices = (service.subservices || [])
      .map((sub) => Number(sub?.price || 0))
      .filter((price) => price > 0)
    return prices.length
      ? `${t('hotelBooking.room.from')} ${formatNumberSpaces(Math.min(...prices))} Fbu`
      : ''
  }
  const price = Number(service.price || 0)
  return price > 0 ? `${formatNumberSpaces(price)} Fbu` : ''
}

const parseDateString = (value) => {
  const [year, month, day] = String(value || '').slice(0, 10).split('-').map(Number)
  if (!year || !month || !day) return new Date(NaN)
  return new Date(year, month - 1, day)
}

const selectedRooms = computed(() =>
  selectedRoomIds.value
    .map((id) => rooms.value.find((room) => room.id === id))
    .filter(Boolean)
)

const roomsPerNightTotal = computed(() =>
  selectedRooms.value.reduce((sum, room) => sum + Number(room.price_per_night || 0), 0)
)

const nights = computed(() => {
  if (!checkIn.value || !checkOut.value) return 0
  return Math.max(1, Math.round((checkOut.value - checkIn.value) / 86400000))
})

const progressWidth = computed(() => `${((currentStep.value - 1) / (steps.length - 1)) * 100}%`)

const monthLabel = computed(() =>
  viewMonth.value.toLocaleDateString(locale.value === 'en' ? 'en-US' : 'fr-FR', { month: 'long', year: 'numeric' })
)

const bookedSet = computed(() => {
  const set = new Set()
  for (const range of calendarRanges.value) {
    const start = parseDateString(range.start_date)
    const end = parseDateString(range.end_date)
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) continue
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

const serviceOptions = computed(() => {
  const merged = new Map()
  for (const room of selectedRooms.value) {
    for (const service of (room.additional_services || [])) {
      const name = String(service?.name || '').trim()
      if (!name) continue
      let entry = merged.get(name)
      if (!entry) {
        entry = { name, price: 0, has_subservices: false, subservices: new Map() }
        merged.set(name, entry)
      }
      entry.has_subservices = entry.has_subservices || !!service.has_subservices
      if (service.has_subservices) {
        for (const sub of (service.subservices || [])) {
          const subName = String(sub?.name || '').trim()
          if (!subName) continue
          entry.subservices.set(subName, (entry.subservices.get(subName) || 0) + Number(sub.price || 0))
        }
      } else {
        entry.price += Number(service.price || 0)
      }
    }
  }

  return [...merged.values()]
    .map((service) => ({
      name: service.name,
      price: service.has_subservices ? 0 : Math.round(service.price * 100) / 100,
      has_subservices: service.has_subservices,
      subservices: [...service.subservices.entries()].map(([name, price]) => ({
        name,
        price: Math.round(price * 100) / 100
      }))
    }))
    .sort((a, b) => serviceRank(a.name) - serviceRank(b.name) || a.name.localeCompare(b.name))
})

const selectedServicesSummary = computed(() => {
  const index = new Map(serviceOptions.value.map((service) => [service.name, service]))
  const summary = []
  for (const item of (form.additional_services_selected || [])) {
    const config = index.get(String(item?.name || ''))
    if (!config) continue
    if (config.has_subservices) {
      const subIndex = new Map((config.subservices || []).map((sub) => [sub.name, Number(sub.price || 0)]))
      for (const sub of (item.subservices || [])) {
        const price = subIndex.get(String(sub?.name || ''))
        if (price === undefined) continue
        summary.push({ key: `${config.name}-${sub.name}`, label: `${config.name} · ${sub.name}`, price })
      }
    } else {
      summary.push({ key: config.name, label: config.name, price: Number(config.price || 0) })
    }
  }
  return summary
})

const addonsTotal = computed(() =>
  Math.round(selectedServicesSummary.value.reduce((sum, item) => sum + Number(item.price || 0), 0) * 100) / 100
)

const baseTotal = computed(() => Math.round(nights.value * roomsPerNightTotal.value * 100) / 100)
// Le prix de la chambre est deja TTC : la taxe de 5% est incluse, pas ajoutee.
const taxTotal = computed(() => Math.round((baseTotal.value - (baseTotal.value / 1.05)) * 100) / 100)
const total = computed(() => Math.round((baseTotal.value + addonsTotal.value) * 100) / 100)

const fmt = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const displayDate = (d) => d ? d.toLocaleDateString(locale.value === 'en' ? 'en-US' : 'fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'
const isSame = (a, b) => !!(a && b && fmt(a) === fmt(b))
const isBetween = (d) => !!(checkIn.value && checkOut.value && d > checkIn.value && d < checkOut.value)

const isRoomSelected = (id) => selectedRoomIds.value.includes(id)

const detailsFilled = () => !!(form.full_name.trim() && form.email.trim() && form.phone.trim())

const canNavigate = (step) => {
  if (step <= 1) return true
  if (!selectedRooms.value.length) return false
  if (step === 2) return true
  if (!checkIn.value || !checkOut.value) return false
  if (step === 3) return true
  return detailsFilled()
}

const scrollTop = () => {
  if (process.client) window.scrollTo({ top: 0, behavior: 'smooth' })
}

const goToStep = (step) => {
  if (step === currentStep.value) return
  if (!canNavigate(step)) return
  currentStep.value = step
  scrollTop()
}

const prevStep = () => {
  if (currentStep.value > 1) {
    currentStep.value -= 1
    scrollTop()
  }
}

const nextStep = () => {
  if (currentStep.value === 1 && !selectedRooms.value.length) {
    notify(t('hotelBooking.errors.selectRoom'), 'warning')
    return
  }
  if (currentStep.value === 2 && (!checkIn.value || !checkOut.value)) {
    notify(t('hotelBooking.errors.selectDates'), 'warning')
    return
  }
  if (currentStep.value === 3 && !validateDetails()) return
  if (currentStep.value < steps.length) {
    currentStep.value += 1
    scrollTop()
  }
}

const clearError = (field) => {
  if (!fieldErrors.value[field]) return
  const next = { ...fieldErrors.value }
  delete next[field]
  fieldErrors.value = next
}

const validateDetails = () => {
  const errors = {}
  if (!form.full_name.trim()) errors.full_name = t('hotelBooking.errors.required')
  const email = form.email.trim()
  if (!email) errors.email = t('hotelBooking.errors.required')
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = t('hotelBooking.errors.invalidEmail')
  if (!form.phone.trim()) errors.phone = t('hotelBooking.errors.required')
  fieldErrors.value = errors
  if (Object.keys(errors).length) {
    notify(t('hotelBooking.errors.missingFields'), 'warning')
    return false
  }
  return true
}

const fetchRooms = async () => {
  loading.value = true
  try {
    const res = await api.get('rooms/public/')
    rooms.value = Array.isArray(res.data)
      ? res.data.map((room) => {
          const detailedServices = (Array.isArray(room.additional_services) ? room.additional_services : [])
            .filter((service) => service && service.name)
            .map((service) => ({ ...service, name: String(service.name).trim() }))
            .sort((a, b) => serviceRank(a.name) - serviceRank(b.name) || a.name.localeCompare(b.name))
          const baseGallery = roomGalleries[room.room_type] || defaultRoomGallery
          const shift = baseGallery.length ? Number(room.id || 0) % baseGallery.length : 0
          const gallery = [...baseGallery.slice(shift), ...baseGallery.slice(0, shift)]
          return {
            ...room,
            gallery,
            image: gallery[0],
            detailedServices,
            services: detailedServices.map((service) => service.name)
          }
        })
      : []
  } catch {
    rooms.value = []
    notify(t('hotelBooking.errors.loadRooms'), 'danger')
  } finally {
    loading.value = false
  }
}

const fetchCalendar = async () => {
  if (!selectedRoomIds.value.length) {
    calendarRanges.value = []
    return
  }
  try {
    const responses = await Promise.all(
      selectedRoomIds.value.map((roomId) => api.get('bookings/calendar/', { params: { room: roomId } }))
    )
    calendarRanges.value = responses.flatMap((res) => (Array.isArray(res.data) ? res.data : []))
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

const pruneServices = () => {
  const index = new Map(serviceOptions.value.map((service) => [service.name, service]))
  form.additional_services_selected = (form.additional_services_selected || [])
    .map((item) => {
      const config = index.get(String(item?.name || ''))
      if (!config) return null
      if (!config.has_subservices) return { name: config.name }
      const validSubs = new Set((config.subservices || []).map((sub) => sub.name))
      const subs = (item.subservices || []).filter((sub) => validSubs.has(String(sub?.name || '')))
      return subs.length ? { name: config.name, subservices: subs } : null
    })
    .filter(Boolean)
}

const afterRoomSelectionChange = async () => {
  pruneServices()

  if (!selectedRoomIds.value.length) {
    calendarRanges.value = []
    clearDates()
    if (currentStep.value > 1) currentStep.value = 1
    return
  }

  await fetchCalendar()

  if (checkIn.value && checkOut.value && hasConflict(checkIn.value, checkOut.value)) {
    clearDates()
    if (currentStep.value > 2) currentStep.value = 2
    notify(t('hotelBooking.errors.datesUnavailable'), 'warning')
  }
}

const toggleRoom = async (room) => {
  if (isRoomSelected(room.id)) {
    selectedRoomIds.value = selectedRoomIds.value.filter((id) => id !== room.id)
  } else {
    selectedRoomIds.value = [...selectedRoomIds.value, room.id]
  }
  await afterRoomSelectionChange()
}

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
  (form.additional_services_selected || []).some((service) => String(service?.name || '') === String(name || ''))

const toggleSimpleService = (service) => {
  const name = String(service?.name || '').trim()
  if (!name) return
  const list = [...(form.additional_services_selected || [])]
  const idx = list.findIndex((item) => String(item?.name || '') === name)
  if (idx >= 0) list.splice(idx, 1)
  else list.push({ name })
  form.additional_services_selected = list
}

const isSubserviceSelected = (serviceName, subName) => {
  const item = (form.additional_services_selected || []).find((service) => String(service?.name || '') === String(serviceName || ''))
  return (Array.isArray(item?.subservices) ? item.subservices : []).some((sub) => String(sub?.name || '') === String(subName || ''))
}

const toggleSubservice = (serviceName, subName) => {
  const name = String(serviceName || '').trim()
  const sub = String(subName || '').trim()
  if (!name || !sub) return
  const list = [...(form.additional_services_selected || [])]
  let item = list.find((service) => String(service?.name || '') === name)
  if (!item) {
    list.push({ name, subservices: [{ name: sub }] })
    form.additional_services_selected = list
    return
  }
  const subs = [...(Array.isArray(item.subservices) ? item.subservices : [])]
  const idx = subs.findIndex((entry) => String(entry?.name || '') === sub)
  if (idx >= 0) subs.splice(idx, 1)
  else subs.push({ name: sub })
  if (!subs.length) {
    form.additional_services_selected = list.filter((service) => String(service?.name || '') !== name)
  } else {
    item.subservices = subs
    form.additional_services_selected = list
  }
}

const submit = async () => {
  if (!selectedRooms.value.length) {
    currentStep.value = 1
    notify(t('hotelBooking.errors.selectRoom'), 'warning')
    return
  }
  if (!checkIn.value || !checkOut.value) {
    currentStep.value = 2
    notify(t('hotelBooking.errors.selectDates'), 'warning')
    return
  }
  if (!validateDetails()) {
    currentStep.value = 3
    return
  }

  submitting.value = true
  try {
    const res = await api.post('bookings/guest-room/', {
      full_name: form.full_name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      room_ids: [...selectedRoomIds.value],
      start_date: fmt(checkIn.value),
      end_date: fmt(checkOut.value),
      additional_services_selected: form.additional_services_selected
    })
    confirmation.value = res.data
    notify(res.data?.message || t('booking.notify.bookingSuccess'), 'success')
    await fetchCalendar()
    scrollTop()
  } catch (error) {
    const data = error?.response?.data
    const message = typeof data?.detail === 'string'
      ? data.detail
      : data && typeof data === 'object'
        ? Object.values(data).flat().find((value) => typeof value === 'string')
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
  selectedRoomIds.value = []
  fieldErrors.value = {}
  currentStep.value = 1
  calendarRanges.value = []
  clearDates()
}

onMounted(async () => {
  await fetchRooms()

  const requestedIds = String(route.query.room || '')
    .split(',')
    .map((value) => Number(value))
    .filter((id) => Number.isFinite(id) && rooms.value.some((room) => room.id === id))

  if (requestedIds.length) {
    selectedRoomIds.value = requestedIds
    await fetchCalendar()
  }
  if (localStorage.getItem('access_token')) await fetchMe()
})

const onModalKeydown = (event) => {
  if (event.key === 'Escape' && serviceModalRoom.value) closeServiceModal()
}

watch(serviceModalRoom, (room) => {
  if (!process.client) return
  document.body.style.overflow = room ? 'hidden' : ''
})

onMounted(() => {
  if (process.client) window.addEventListener('keydown', onModalKeydown)
})

onUnmounted(() => {
  if (process.client) {
    window.removeEventListener('keydown', onModalKeydown)
    document.body.style.overflow = ''
  }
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
  min-height: 260px;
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
  background: linear-gradient(90deg, rgba(10, 18, 40, 0.93), rgba(15, 23, 42, 0.55));
}
.hero-inner {
  position: relative;
  z-index: 1;
  padding-top: 76px;
  padding-bottom: 2.6rem;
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
  padding-top: 1.6rem;
}

/* Stepper */
.wizard-steps {
  position: relative;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  max-width: 780px;
  margin: 0 auto 1.5rem;
  padding: 0 0.4rem;
}
.stepper-track {
  position: absolute;
  top: 21px;
  left: 12.5%;
  right: 12.5%;
  height: 3px;
  border-radius: var(--rounded-full);
  background: var(--gray-200);
  overflow: hidden;
}
.stepper-track span {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, var(--accent), var(--primary));
  transition: width 0.35s ease;
}
.step-item {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  border: 0;
  background: transparent;
  padding: 0;
  cursor: pointer;
}
.step-item:disabled {
  cursor: not-allowed;
}
.step-circle {
  width: 46px;
  height: 46px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: #fff;
  border: 2px solid var(--gray-200);
  color: var(--gray-400);
  font-weight: 800;
  font-size: 0.95rem;
  transition: var(--transition-fast);
}
.step-item.active .step-circle {
  background: linear-gradient(135deg, var(--accent), var(--primary));
  border-color: transparent;
  color: #fff;
  box-shadow: 0 8px 20px rgba(215, 111, 2, 0.28);
}
.step-item.done .step-circle {
  background: #fff;
  border-color: var(--primary);
  color: var(--primary);
}
.step-item.disabled:not(.active) .step-circle {
  opacity: 0.55;
}
.step-label {
  font-size: 0.78rem;
  font-weight: 800;
  letter-spacing: 0.02em;
  color: var(--gray-400);
  transition: var(--transition-fast);
}
.step-item.active .step-label {
  color: var(--gray-900);
}
.step-item.done .step-label {
  color: var(--primary);
}

/* Wizard shell */
.wizard {
  max-width: 920px;
  margin: 0 auto;
  padding: 0;
  height: auto;
  background: #fff;
  border: 1px solid var(--gray-200);
  border-radius: clamp(18px, 3vw, 26px);
  box-shadow: 0 24px 60px -32px rgba(15, 23, 42, 0.28);
  overflow: hidden;
}
.wizard:hover {
  transform: none;
  border-color: var(--gray-200);
  box-shadow: 0 24px 60px -32px rgba(15, 23, 42, 0.28);
}
.step-panel {
  padding: clamp(1.2rem, 3.2vw, 2.2rem);
  animation: stepIn 0.32s ease;
}
@keyframes stepIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}
.step-heading {
  display: flex;
  align-items: flex-start;
  gap: 0.95rem;
  margin-bottom: 1.5rem;
}
.step-icon {
  width: 50px;
  height: 50px;
  flex-shrink: 0;
  border-radius: 15px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: rgba(215, 111, 2, 0.1);
  color: var(--primary);
  font-size: 1.15rem;
}
.step-heading h2 {
  font-family: var(--font-serif);
  font-size: clamp(1.25rem, 2.4vw, 1.6rem);
  color: var(--gray-900);
  margin: 0 0 0.25rem;
}
.step-heading p {
  color: var(--gray-500);
  font-size: 0.9rem;
  line-height: 1.55;
  margin: 0;
}

/* Rooms */
.room-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
}
.room-card {
  position: relative;
  display: flex;
  flex-direction: column;
  text-align: left;
  background: #fff;
  border: 1.5px solid var(--gray-200);
  border-radius: 20px;
  overflow: hidden;
  cursor: pointer;
  outline: none;
  transition: transform 0.4s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.4s ease, border-color 0.3s ease;
  animation: cardIn 0.5s cubic-bezier(0.22, 1, 0.36, 1) backwards;
}
.room-card:hover,
.room-card:focus-visible {
  transform: translateY(-6px);
  border-color: rgba(212, 175, 55, 0.75);
  box-shadow: 0 26px 48px -26px rgba(15, 23, 42, 0.5);
}
.room-card:focus-visible {
  box-shadow: 0 0 0 3px rgba(215, 111, 2, 0.25), 0 26px 48px -26px rgba(15, 23, 42, 0.5);
}
.room-card.selected {
  border-color: var(--primary);
  box-shadow: 0 0 0 2px rgba(215, 111, 2, 0.18), 0 22px 44px -26px rgba(15, 23, 42, 0.45);
}
@keyframes cardIn {
  from { opacity: 0; transform: translateY(22px) scale(0.97); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}
.room-media {
  position: relative;
  height: 190px;
  overflow: hidden;
  background: var(--gray-100);
}
.room-media::after {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 1;
  background: linear-gradient(180deg, rgba(10, 18, 40, 0.04) 0%, rgba(10, 18, 40, 0) 42%, rgba(10, 18, 40, 0.45) 100%);
  pointer-events: none;
}
.room-thumb {
  width: 100%;
  height: 100%;
  display: block;
  object-fit: cover;
  transition: transform 0.8s cubic-bezier(0.22, 1, 0.36, 1);
  will-change: transform;
}
.room-card:hover .room-thumb {
  transform: scale(1.07);
}
.img-fade-enter-active,
.img-fade-leave-active {
  transition: opacity 0.26s ease, transform 0.5s ease;
}
.img-fade-enter-from {
  opacity: 0;
  transform: scale(1.04);
}
.img-fade-leave-to {
  opacity: 0;
}
.selected-ribbon {
  position: absolute;
  top: 0.7rem;
  left: 0.7rem;
  z-index: 4;
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.32rem 0.7rem;
  border-radius: var(--rounded-full);
  background: linear-gradient(135deg, var(--accent), var(--primary));
  color: #fff;
  font-size: 0.66rem;
  font-weight: 800;
  letter-spacing: 0.02em;
  box-shadow: 0 8px 20px -8px rgba(215, 111, 2, 0.85);
  animation: ribbonIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) both;
}
@keyframes ribbonIn {
  from { opacity: 0; transform: translateY(-8px) scale(0.85); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}
.gallery-nav {
  position: absolute;
  top: 50%;
  z-index: 4;
  width: 32px;
  height: 32px;
  transform: translateY(-50%);
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.45);
  background: rgba(10, 18, 40, 0.42);
  color: #fff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 0.68rem;
  opacity: 0;
  cursor: pointer;
  backdrop-filter: blur(8px);
  transition: opacity 0.25s ease, background 0.25s ease, transform 0.25s ease;
}
.gallery-nav.left { left: 0.55rem; }
.gallery-nav.right { right: 0.55rem; }
.room-card:hover .gallery-nav,
.room-card:focus-within .gallery-nav {
  opacity: 1;
}
.gallery-nav:hover {
  background: var(--primary);
  border-color: var(--primary);
}
.gallery-nav.left:hover { transform: translateY(-50%) translateX(-2px); }
.gallery-nav.right:hover { transform: translateY(-50%) translateX(2px); }
.room-price-badge {
  position: absolute;
  left: 0.75rem;
  bottom: 0.75rem;
  z-index: 4;
  display: flex;
  flex-direction: column;
  gap: 0.02rem;
  padding: 0.45rem 0.72rem 0.5rem;
  border-radius: 14px;
  background: linear-gradient(135deg, rgba(12, 20, 38, 0.92), rgba(12, 20, 38, 0.62));
  border: 1px solid rgba(255, 255, 255, 0.22);
  color: #fff;
  backdrop-filter: blur(12px);
  box-shadow: 0 12px 28px -14px rgba(0, 0, 0, 0.65);
  transition: transform 0.35s ease, border-color 0.35s ease;
}
.room-price-badge::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0.7rem;
  right: 0.7rem;
  height: 2px;
  border-radius: 2px;
  background: linear-gradient(90deg, var(--accent), transparent);
  opacity: 0.9;
}
.room-card:hover .room-price-badge {
  transform: translateY(-3px);
  border-color: rgba(234, 203, 115, 0.55);
}
.room-price-main {
  display: flex;
  align-items: baseline;
  gap: 0.3rem;
}
.room-price-main strong {
  font-family: var(--font-serif);
  font-size: 1.3rem;
  line-height: 1;
  color: #fff;
}
.room-price-main span {
  font-size: 0.66rem;
  font-weight: 800;
  letter-spacing: 0.04em;
  color: #eacb73;
}
.room-price-badge small {
  font-size: 0.58rem;
  font-weight: 600;
  letter-spacing: 0.02em;
  color: rgba(255, 255, 255, 0.68);
}
.gallery-dots {
  position: absolute;
  right: 0.8rem;
  bottom: 0.95rem;
  z-index: 4;
  display: flex;
  align-items: center;
  gap: 0.25rem;
}
.gallery-dots button {
  width: 6px;
  height: 6px;
  padding: 0;
  border: 0;
  border-radius: var(--rounded-full);
  background: rgba(255, 255, 255, 0.44);
  cursor: pointer;
  transition: width 0.3s ease, background 0.3s ease;
}
.gallery-dots button.active {
  width: 18px;
  background: #fff;
}
.room-body {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  padding: 0.95rem 1rem 1.05rem;
  flex: 1;
}
.room-top {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  flex-wrap: wrap;
}
.room-top strong {
  color: var(--gray-900);
  font-size: 1.02rem;
}
.type-pill {
  background: rgba(212, 175, 55, 0.18);
  color: #8a6508;
  border-radius: var(--rounded-full);
  padding: 0.12rem 0.5rem;
  font-size: 0.64rem;
  font-weight: 800;
  text-transform: uppercase;
}
.room-meta {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
  color: var(--gray-500);
  font-size: 0.76rem;
}
.room-meta i {
  color: var(--primary);
  margin-right: 0.28rem;
}
.services-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  margin-top: 0.25rem;
  padding-top: 0.55rem;
  border-top: 1px dashed var(--gray-200);
}
.services-title {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.66rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--gray-400);
}
.services-title i {
  color: var(--accent);
  font-size: 0.64rem;
}
.view-services-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  border: 0;
  background: transparent;
  color: var(--primary);
  font-size: 0.7rem;
  font-weight: 800;
  padding: 0.15rem 0;
  cursor: pointer;
}
.view-services-btn i {
  font-size: 0.56rem;
  transition: transform 0.25s ease;
}
.view-services-btn:hover {
  text-decoration: underline;
  text-underline-offset: 2px;
}
.view-services-btn:hover i {
  transform: translate(1px, -1px);
}
.room-services {
  display: flex;
  flex-wrap: wrap;
  gap: 0.3rem;
}
.service-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.2rem 0.5rem;
  border-radius: var(--rounded-full);
  background: linear-gradient(135deg, rgba(215, 111, 2, 0.09), rgba(212, 175, 55, 0.08));
  border: 1px solid rgba(215, 111, 2, 0.16);
  color: var(--gray-600);
  font-size: 0.66rem;
  font-weight: 600;
  transition: background 0.25s ease;
}
.room-card:hover .service-chip {
  background: linear-gradient(135deg, rgba(215, 111, 2, 0.13), rgba(212, 175, 55, 0.12));
}
.service-chip i {
  color: var(--primary);
  font-size: 0.56rem;
}
.service-more {
  padding: 0.16rem 0.5rem;
  border-radius: var(--rounded-full);
  border: 1px dashed rgba(215, 111, 2, 0.4);
  background: transparent;
  color: var(--primary);
  font-size: 0.66rem;
  font-weight: 800;
  cursor: pointer;
  transition: background 0.25s ease;
}
.service-more:hover {
  background: rgba(215, 111, 2, 0.1);
}
.room-no-service {
  color: var(--gray-400);
  font-size: 0.7rem;
  font-style: italic;
}
.selection-note {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  flex-wrap: wrap;
  margin-top: 1.1rem;
  padding: 0.8rem 1rem;
  background: rgba(16, 185, 129, 0.07);
  border: 1px solid rgba(16, 185, 129, 0.22);
  border-radius: 14px;
  animation: noteIn 0.35s ease;
}
@keyframes noteIn {
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: translateY(0); }
}
.selection-icon {
  color: var(--success);
  font-size: 1.05rem;
}
.selection-text {
  color: var(--gray-700);
  font-weight: 700;
  font-size: 0.86rem;
}
.selection-price {
  margin-left: auto;
  color: var(--primary);
  font-family: var(--font-serif);
  font-size: 1.05rem;
}
.selection-price small {
  font-family: var(--font-sans);
  font-size: 0.7rem;
  font-weight: 600;
  color: var(--gray-400);
}

.panel-empty {
  text-align: center;
  padding: 2.4rem 1rem;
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

/* Dates */
.selected-room-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  margin-bottom: 1rem;
}
.room-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  background: rgba(215, 111, 2, 0.08);
  border: 1px solid rgba(215, 111, 2, 0.2);
  border-radius: var(--rounded-full);
  padding: 0.28rem 0.7rem;
  color: var(--gray-700);
  font-size: 0.75rem;
  font-weight: 700;
}
.room-chip i {
  color: var(--primary);
  font-size: 0.7rem;
}
.dates-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 230px;
  gap: 1.2rem;
  align-items: start;
}
.calendar-card {
  background: var(--gray-50);
  border: 1px solid var(--gray-200);
  border-radius: 18px;
  padding: 1rem;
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
  width: 32px;
  height: 32px;
  border-radius: var(--rounded-md);
  border: 1px solid var(--gray-200);
  background: #fff;
  color: var(--gray-700);
  transition: var(--transition-fast);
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
  font-size: 0.7rem;
  font-weight: 800;
  color: var(--gray-400);
  padding-bottom: 0.35rem;
  text-transform: uppercase;
}
.day {
  height: 42px;
  border: 1px solid transparent;
  border-radius: 11px;
  background: #fff;
  color: var(--gray-800);
  font-weight: 600;
  font-size: 0.86rem;
  transition: var(--transition-fast);
}
.day:hover:not(:disabled) {
  border-color: var(--accent);
  background: rgba(212, 175, 55, 0.08);
}
.day.muted {
  color: var(--gray-300);
  background: transparent;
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
  box-shadow: 0 6px 14px rgba(215, 111, 2, 0.3);
}
.day.inrange {
  background: rgba(215, 111, 2, 0.13);
  border-color: rgba(215, 111, 2, 0.25);
}
.legend {
  display: flex;
  gap: 1rem;
  margin-top: 0.75rem;
  font-size: 0.73rem;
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

.stay-summary {
  display: grid;
  gap: 0.55rem;
  background: #fff;
  border: 1px solid var(--gray-200);
  border-radius: 18px;
  padding: 1rem;
}
.stay-field {
  border: 1px solid var(--gray-200);
  border-radius: 12px;
  padding: 0.65rem 0.75rem;
  background: var(--gray-50);
}
.stay-field small {
  display: block;
  color: var(--gray-400);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  font-size: 0.66rem;
  margin-bottom: 0.2rem;
}
.stay-field strong {
  color: var(--gray-800);
  font-size: 0.88rem;
}
.stay-arrow {
  text-align: center;
  color: var(--gray-300);
  font-size: 0.75rem;
  margin: -0.2rem 0;
}
.nights-card {
  display: flex;
  align-items: baseline;
  justify-content: center;
  gap: 0.4rem;
  background: rgba(215, 111, 2, 0.08);
  border: 1px solid rgba(215, 111, 2, 0.18);
  border-radius: 12px;
  padding: 0.65rem;
}
.nights-card strong {
  font-family: var(--font-serif);
  color: var(--primary);
  font-size: 1.6rem;
  line-height: 1;
}
.nights-card span {
  color: var(--gray-500);
  font-size: 0.76rem;
  font-weight: 700;
}
.clear-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
  border: 1px solid var(--gray-200);
  background: #fff;
  border-radius: 10px;
  padding: 0.5rem;
  color: var(--gray-600);
  font-weight: 700;
  font-size: 0.78rem;
}
.clear-btn:hover {
  border-color: var(--danger);
  color: var(--danger);
}
.stay-hint {
  margin: 0.2rem 0 0;
  color: var(--gray-400);
  font-size: 0.72rem;
  line-height: 1.45;
  text-align: center;
}

/* Details */
.details-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.95rem;
  margin-bottom: 1.3rem;
}
.form-group.full {
  grid-column: 1 / -1;
}
.form-group .form-label {
  display: block;
  font-weight: 700;
  color: var(--gray-700);
  font-size: 0.85rem;
  margin-bottom: 0.35rem;
}
.req { color: var(--danger); }
.form-input.invalid {
  border-color: var(--danger);
  box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.1);
}
.field-error {
  display: block;
  margin-top: 0.3rem;
  color: var(--danger);
  font-size: 0.74rem;
  font-weight: 600;
}

.extras {
  border-top: 1px solid var(--gray-200);
  padding-top: 1.1rem;
}
.extras-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.7rem;
  margin-bottom: 0.7rem;
}
.extras-head strong {
  display: block;
  color: var(--gray-800);
  margin-bottom: 0.1rem;
}
.extras-head small {
  display: block;
  color: var(--gray-400);
  font-size: 0.78rem;
}
.optional-pill {
  flex-shrink: 0;
  background: var(--gray-100);
  color: var(--gray-500);
  border-radius: var(--rounded-full);
  padding: 0.2rem 0.6rem;
  font-size: 0.66rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}
.extras-list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.55rem;
}
.extra-item {
  border: 1px solid var(--gray-200);
  border-radius: 12px;
  padding: 0.6rem 0.75rem;
  background: var(--gray-50);
}
.extra-line {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  cursor: pointer;
  font-size: 0.86rem;
  color: var(--gray-700);
}
.extra-line input {
  accent-color: var(--primary);
  width: 16px;
  height: 16px;
  flex-shrink: 0;
}
.extra-line span { flex: 1; }
.extra-line strong {
  color: var(--primary);
  white-space: nowrap;
  font-size: 0.8rem;
}
.extra-subs-title {
  display: block;
  color: var(--gray-800);
  margin-bottom: 0.4rem;
  font-size: 0.84rem;
}
.extra-subs .extra-line {
  padding: 0.25rem 0 0.25rem 0.35rem;
}
.extras-empty {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  border: 1px dashed var(--gray-300);
  border-radius: 12px;
  padding: 0.9rem 1rem;
  color: var(--gray-400);
  font-size: 0.84rem;
}
.extras-empty i {
  color: var(--accent);
}

/* Summary */
.review-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.9rem;
  margin-bottom: 1.2rem;
}
.review-block {
  border: 1px solid var(--gray-200);
  border-radius: 16px;
  background: #fff;
  padding: 0.9rem 1rem;
}
.review-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  margin-bottom: 0.6rem;
}
.review-head h3 {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  margin: 0;
  font-size: 0.88rem;
  color: var(--gray-800);
}
.review-head h3 i {
  color: var(--primary);
  font-size: 0.8rem;
}
.link-btn {
  border: 0;
  background: transparent;
  color: var(--primary);
  font-size: 0.74rem;
  font-weight: 800;
  text-decoration: underline;
  text-underline-offset: 2px;
  cursor: pointer;
  padding: 0;
}
.review-rooms {
  display: grid;
  gap: 0.5rem;
}
.review-room {
  display: flex;
  align-items: center;
  gap: 0.6rem;
}
.review-room img {
  width: 48px;
  height: 42px;
  object-fit: cover;
  border-radius: 8px;
  flex-shrink: 0;
}
.review-room-info {
  min-width: 0;
  flex: 1;
}
.review-room-info strong {
  display: block;
  color: var(--gray-800);
  font-size: 0.83rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.review-room-info small {
  color: var(--gray-400);
  font-size: 0.7rem;
}
.review-room-price {
  color: var(--gray-700);
  font-weight: 800;
  font-size: 0.8rem;
  white-space: nowrap;
}
.review-room-price small {
  color: var(--gray-400);
  font-weight: 600;
  font-size: 0.64rem;
}
.review-rows {
  display: grid;
  gap: 0.3rem;
}
.review-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.6rem;
  font-size: 0.8rem;
}
.review-row span {
  color: var(--gray-500);
  flex-shrink: 0;
}
.review-row strong {
  color: var(--gray-800);
  text-align: right;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.price-box {
  border: 1px solid var(--gray-200);
  border-radius: 18px;
  background: linear-gradient(180deg, #fff, var(--gray-50));
  padding: 1rem 1.15rem;
}
.price-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.7rem;
  padding: 0.45rem 0;
  border-bottom: 1px dashed var(--gray-200);
  font-size: 0.86rem;
}
.price-row span {
  color: var(--gray-500);
}
.price-row span small {
  color: var(--gray-400);
  font-size: 0.72rem;
}
.price-row strong {
  color: var(--gray-800);
  white-space: nowrap;
}
.price-row.tax-row strong {
  color: var(--gray-500);
  font-weight: 600;
}
.price-total {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.7rem;
  margin-top: 0.55rem;
  padding-top: 0.7rem;
  border-top: 2px solid var(--gray-800);
}
.price-total span {
  color: var(--gray-800);
  font-weight: 800;
}
.price-total strong {
  font-family: var(--font-serif);
  font-size: 1.7rem;
  color: var(--primary);
}
.price-total small {
  font-family: var(--font-sans);
  font-size: 0.78rem;
  color: var(--gray-500);
}
.tax-note {
  display: flex;
  align-items: flex-start;
  gap: 0.4rem;
  margin: 0.7rem 0 0;
  color: var(--gray-400);
  font-size: 0.72rem;
  line-height: 1.45;
}
.tax-note i {
  color: var(--accent);
  margin-top: 0.12rem;
}

/* Room services / gallery modal */
.service-modal {
  position: fixed;
  inset: 0;
  z-index: 3000;
  display: grid;
  place-items: center;
  padding: 1rem;
  background: rgba(10, 18, 40, 0.58);
  backdrop-filter: blur(7px);
  overflow-y: auto;
}
.service-modal-card {
  position: relative;
  width: min(900px, 100%);
  max-height: min(88vh, 720px);
  display: grid;
  grid-template-columns: minmax(0, 1.02fr) minmax(0, 1fr);
  grid-template-rows: minmax(0, 1fr);
  background: #fff;
  border-radius: 24px;
  overflow: hidden;
  box-shadow: 0 40px 90px -30px rgba(2, 8, 23, 0.65);
}
.modal-close {
  position: absolute;
  top: 0.8rem;
  right: 0.8rem;
  z-index: 5;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: 0;
  background: rgba(255, 255, 255, 0.94);
  color: var(--gray-700);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 8px 20px rgba(2, 8, 23, 0.25);
  cursor: pointer;
  transition: var(--transition-fast);
}
.modal-close:hover {
  background: var(--danger);
  color: #fff;
  transform: rotate(90deg);
}
.service-modal-media {
  position: relative;
  min-height: 430px;
  overflow: hidden;
  background: #0a1228;
}
.service-modal-media img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
  object-fit: cover;
}
.service-modal-media::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(10, 18, 40, 0.06), rgba(10, 18, 40, 0.38));
  pointer-events: none;
}
.modal-photo-count {
  position: absolute;
  left: 0.9rem;
  bottom: 0.9rem;
  z-index: 3;
  padding: 0.3rem 0.6rem;
  border-radius: var(--rounded-full);
  background: rgba(10, 18, 40, 0.65);
  color: #fff;
  font-size: 0.68rem;
  font-weight: 700;
  backdrop-filter: blur(8px);
}
.modal-nav {
  position: absolute;
  top: 50%;
  z-index: 3;
  width: 36px;
  height: 36px;
  transform: translateY(-50%);
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.45);
  background: rgba(10, 18, 40, 0.42);
  color: #fff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  backdrop-filter: blur(8px);
  transition: background 0.25s ease, border-color 0.25s ease, transform 0.25s ease;
}
.modal-nav.left { left: 0.8rem; }
.modal-nav.right { right: 0.8rem; }
.modal-nav:hover {
  background: var(--primary);
  border-color: var(--primary);
}
.modal-nav.left:hover { transform: translateY(-50%) translateX(-2px); }
.modal-nav.right:hover { transform: translateY(-50%) translateX(2px); }
.modal-dots {
  position: absolute;
  left: 50%;
  bottom: 0.95rem;
  z-index: 3;
  display: flex;
  gap: 0.3rem;
  transform: translateX(-50%);
}
.modal-dots button {
  width: 7px;
  height: 7px;
  padding: 0;
  border: 0;
  border-radius: var(--rounded-full);
  background: rgba(255, 255, 255, 0.45);
  cursor: pointer;
  transition: width 0.3s ease, background 0.3s ease;
}
.modal-dots button.active {
  width: 20px;
  background: #fff;
}
.service-modal-body {
  padding: 1.4rem 1.4rem 1.5rem;
  overflow-y: auto;
  min-height: 0;
}
.modal-heading h3 {
  font-family: var(--font-serif);
  font-size: 1.5rem;
  color: var(--gray-900);
  margin: 0.45rem 0 0.3rem;
}
.modal-heading p {
  display: flex;
  gap: 0.9rem;
  flex-wrap: wrap;
  margin: 0;
  color: var(--gray-500);
  font-size: 0.78rem;
}
.modal-heading p i {
  color: var(--primary);
  margin-right: 0.3rem;
}
.modal-price {
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
  margin: 0.9rem 0;
  padding: 0.7rem 0.85rem;
  border-radius: 14px;
  background: linear-gradient(135deg, rgba(215, 111, 2, 0.08), rgba(212, 175, 55, 0.08));
  border: 1px solid rgba(215, 111, 2, 0.16);
}
.modal-price-main {
  display: flex;
  align-items: baseline;
  gap: 0.3rem;
}
.modal-price-main strong {
  font-family: var(--font-serif);
  font-size: 1.55rem;
  line-height: 1;
  color: var(--primary);
}
.modal-price-main span {
  font-size: 0.72rem;
  font-weight: 800;
  color: var(--gray-500);
}
.modal-price small {
  color: var(--gray-400);
  font-size: 0.68rem;
}
.modal-services-title {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  margin: 0.8rem 0 0.55rem;
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--gray-500);
}
.modal-services-title i {
  color: var(--accent);
}
.modal-services {
  list-style: none;
  margin: 0 0 1.1rem;
  padding: 0;
  display: grid;
  gap: 0.45rem;
  max-height: 220px;
  overflow-y: auto;
}
.modal-service {
  display: flex;
  align-items: flex-start;
  gap: 0.6rem;
  padding: 0.55rem 0.65rem;
  border: 1px solid var(--gray-200);
  border-radius: 12px;
  background: var(--gray-50);
}
.modal-service-icon {
  width: 34px;
  height: 34px;
  flex-shrink: 0;
  border-radius: 10px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: rgba(215, 111, 2, 0.1);
  color: var(--primary);
  font-size: 0.8rem;
}
.modal-service-body {
  min-width: 0;
  flex: 1;
}
.modal-service-body strong {
  display: block;
  color: var(--gray-800);
  font-size: 0.82rem;
}
.modal-subservices {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem 0.6rem;
  margin-top: 0.2rem;
}
.modal-subservices span {
  color: var(--gray-500);
  font-size: 0.7rem;
}
.modal-subservices em {
  color: var(--primary);
  font-style: normal;
  font-weight: 700;
}
.modal-service-price {
  margin-left: auto;
  color: var(--primary);
  font-weight: 800;
  font-size: 0.75rem;
  text-align: right;
  white-space: nowrap;
}
.modal-empty {
  color: var(--gray-400);
  font-size: 0.82rem;
  border: 1px dashed var(--gray-300);
  border-radius: 12px;
  padding: 0.8rem;
  text-align: center;
}
.modal-select-btn {
  width: 100%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
}
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.25s ease;
}
.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}
.modal-enter-active .service-modal-card,
.modal-leave-active .service-modal-card {
  transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.3s ease;
}
.modal-enter-from .service-modal-card,
.modal-leave-to .service-modal-card {
  opacity: 0;
  transform: translateY(26px) scale(0.96);
}

/* Footer */
.wizard-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.8rem;
  padding: 1rem clamp(1.2rem, 3.2vw, 2.2rem);
  background: var(--gray-50);
  border-top: 1px solid var(--gray-200);
}
.nav-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  white-space: nowrap;
}
.nav-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
.footer-center {
  display: grid;
  justify-items: center;
  gap: 0.1rem;
  text-align: center;
}
.footer-center small {
  color: var(--gray-400);
  font-size: 0.68rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}
.footer-center strong {
  color: var(--primary);
  font-family: var(--font-serif);
  font-size: 1.12rem;
}
.footer-center strong small {
  font-family: var(--font-sans);
  font-size: 0.66rem;
  color: var(--gray-400);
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

/* Confirmation */
.confirmation {
  max-width: 620px;
  margin: 1.5rem auto 3rem;
  text-align: center;
  padding: 2.5rem 1.5rem;
  height: auto;
  background: #fff;
  border: 1px solid var(--gray-200);
  border-radius: 22px;
  box-shadow: var(--shadow-sm);
}
.confirmation:hover {
  transform: none;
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
.skeleton-card { pointer-events: none; }
.skeleton-media {
  height: 148px;
  background: linear-gradient(90deg, #eef2f7 25%, #e2e8f0 37%, #eef2f7 63%);
  background-size: 400% 100%;
  animation: shimmer 1.4s ease infinite;
}
.skeleton-body {
  padding: 0.85rem 0.9rem 0.95rem;
}
.skeleton-line {
  height: 12px;
  margin-bottom: 0.6rem;
  background: linear-gradient(90deg, #eef2f7 25%, #e2e8f0 37%, #eef2f7 63%);
  background-size: 400% 100%;
  animation: shimmer 1.4s ease infinite;
  border-radius: var(--rounded-md);
}
.skeleton-w-60 { width: 60%; }
.skeleton-w-40 { width: 40%; }
@keyframes shimmer {
  0% { background-position: 100% 0; }
  100% { background-position: 0 0; }
}

@media (hover: none) {
  .gallery-nav {
    display: none;
  }
}

@media (max-width: 820px) {
  .service-modal {
    align-items: end;
    padding: 0.5rem;
  }
  .service-modal-card {
    grid-template-columns: 1fr;
    max-height: 92vh;
    border-radius: 20px;
  }
  .service-modal-media {
    min-height: 0;
    height: 220px;
  }
  .service-modal-body {
    padding: 1.1rem;
  }
  .modal-heading h3 {
    font-size: 1.3rem;
  }
}

@media (max-width: 760px) {
  .room-grid {
    grid-template-columns: 1fr;
  }
  .room-media {
    height: 172px;
  }
  .dates-layout {
    grid-template-columns: 1fr;
  }
  .details-grid {
    grid-template-columns: 1fr;
  }
  .review-grid {
    grid-template-columns: 1fr;
  }
  .extras-list {
    grid-template-columns: 1fr;
  }
  .step-label {
    font-size: 0.68rem;
  }
  .step-circle {
    width: 40px;
    height: 40px;
  }
  .stepper-track {
    top: 18px;
  }
  .wizard-footer {
    flex-wrap: wrap;
  }
  .footer-center {
    order: -1;
    flex-basis: 100%;
  }
  .nav-btn {
    flex: 1;
    justify-content: center;
  }
}

@media (max-width: 460px) {
  .step-label {
    font-size: 0.6rem;
  }
  .hero-inner {
    padding-top: 58px;
  }
}
</style>
