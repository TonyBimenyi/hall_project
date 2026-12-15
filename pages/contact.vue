<template>
  <div class="contact">
    <ReusablePageHeader />

    <section class="lv-section">
      <div class="lv-container contact__grid">
        <div class="contact__info">
          <span class="lv-eyebrow" data-reveal>{{ $t('lux.contact.kicker') }}</span>
          <h2 class="lv-h2" data-reveal style="--reveal-delay: 0.08s">{{ $t('contact.title') }}</h2>
          <p class="lv-lead" data-reveal style="--reveal-delay: 0.14s">{{ $t('lux.contact.intro') }}</p>

          <div class="contact__cards">
            <a
              v-for="(item, index) in info"
              :key="item.label"
              :href="item.href"
              class="contact__card"
              data-reveal
              :style="{ '--reveal-delay': `${0.18 + index * 0.06}s` }"
            >
              <span class="contact__icon"><i :class="item.icon"></i></span>
              <span class="contact__card-body">
                <small>{{ item.label }}</small>
                <strong>{{ item.value }}</strong>
                <span v-if="item.note">{{ item.note }}</span>
              </span>
              <i class="fas fa-arrow-up-right-from-square contact__card-arrow"></i>
            </a>
          </div>

          <div class="contact__social" data-reveal>
            <span>{{ $t('lux.contact.followLabel') }}</span>
            <div>
              <a href="#" aria-label="Facebook"><i class="fab fa-facebook-f"></i></a>
              <a href="#" aria-label="Instagram"><i class="fab fa-instagram"></i></a>
              <a href="#" aria-label="LinkedIn"><i class="fab fa-linkedin-in"></i></a>
              <a href="https://wa.me/25766476643" aria-label="WhatsApp"><i class="fab fa-whatsapp"></i></a>
            </div>
          </div>
        </div>

        <div class="contact__form-card" data-reveal style="--reveal-delay: 0.12s">
          <div class="contact__form-head">
            <span class="lv-eyebrow">{{ $t('lux.contact.formTitle') }}</span>
            <h3>{{ $t('lux.contact.formText') }}</h3>
          </div>

          <form class="contact__form" @submit.prevent="sendMessage">
            <label class="lv-field">
              <span>{{ $t('contact.name') }}</span>
              <input v-model="form.name" class="lv-input" type="text" :placeholder="$t('lux.contact.namePlaceholder')" required />
            </label>

            <label class="lv-field">
              <span>{{ $t('contact.email') }}</span>
              <input
                v-model="form.email"
                class="lv-input"
                type="email"
                :placeholder="$t('lux.contact.emailPlaceholder')"
                required
              />
            </label>

            <label class="lv-field contact__field--full">
              <span>{{ $t('contact.message') }}</span>
              <textarea
                v-model="form.message"
                class="lv-input"
                rows="5"
                :placeholder="$t('lux.contact.messagePlaceholder')"
                required
              ></textarea>
            </label>

            <div class="contact__form-foot">
              <p><i class="fas fa-lock"></i>{{ $t('lux.auth.secure') }}</p>
              <button type="submit" class="lv-btn lv-btn--primary">
                {{ $t('contact.send') }}
                <i class="fas fa-arrow-right"></i>
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>

    <!-- MAP -->
    <section class="contact__map-section">
      <div class="lv-container">
        <div class="contact__map-head" data-reveal>
          <div>
            <span class="lv-eyebrow">{{ $t('lux.contact.kicker') }}</span>
            <h2 class="lv-h2 contact__map-title">{{ $t('lux.contact.mapTitle') }}</h2>
          </div>
          <p>{{ $t('lux.contact.mapText') }}</p>
        </div>

        <div class="contact__map" data-reveal>
          <iframe
            title="Carte LaBertha Villa"
            :src="mapSrc"
            loading="lazy"
            referrerpolicy="no-referrer-when-downgrade"
          ></iframe>
          <div class="contact__map-card">
            <span class="lv-eyebrow">LaBertha Villa</span>
            <strong>Karurama, Cibitoke</strong>
            <span>Bujumbura, Burundi</span>
            <a
              href="https://www.google.com/maps/search/?api=1&query=-2.8778673,29.1145199"
              target="_blank"
              rel="noopener"
              class="lv-link"
            >
              {{ $t('lux.home.directions') }}
              <i class="fas fa-arrow-right"></i>
            </a>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { notify } from '~/composables/useNotification'

const { t } = useI18n()

const info = computed(() => [
  {
    label: t('lux.contact.phoneLabel'),
    value: '+257 66 47 66 43',
    note: '+257 76 65 39 31',
    icon: 'fas fa-phone',
    href: 'tel:+25766476643'
  },
  {
    label: t('lux.contact.emailLabel'),
    value: 'info@labertha-villa.com',
    note: 'labertha-villa.com',
    icon: 'fas fa-envelope',
    href: 'mailto:info@labertha-villa.com'
  },
  {
    label: t('lux.contact.addressLabel'),
    value: 'Karurama, Cibitoke',
    note: 'Bujumbura, Burundi',
    icon: 'fas fa-location-dot',
    href: 'https://www.google.com/maps/search/?api=1&query=-2.8778673,29.1145199'
  },
  {
    label: t('lux.contact.hoursLabel'),
    value: t('lux.home.hoursValue'),
    note: t('contact.hours'),
    icon: 'fas fa-clock',
    href: '#'
  }
])

const lat = -2.8778673
const lon = 29.1145199
const mapSrc = computed(() => {
  const bbox = `${lon - 0.02}%2C${lat - 0.02}%2C${lon + 0.02}%2C${lat + 0.02}`
  return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat}%2C${lon}`
})

const form = ref({
  name: '',
  email: '',
  message: ''
})

const sendMessage = () => {
  notify(t('contact.successMessage'), 'success')
  form.value = { name: '', email: '', message: '' }
}
</script>

<style scoped>
.contact {
  background: var(--lv-cream);
}

.contact__grid {
  display: grid;
  grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
  gap: clamp(2.5rem, 6vw, 5.5rem);
  align-items: start;
}

.contact__info {
  display: grid;
  justify-items: start;
  gap: 1.2rem;
}

.contact__cards {
  display: grid;
  gap: 0.7rem;
  width: 100%;
  margin-top: 0.6rem;
}

.contact__card {
  display: flex;
  align-items: center;
  gap: 1rem;
  width: 100%;
  padding: 1.1rem 1.2rem;
  border-radius: 16px;
  border: 1px solid var(--lv-line-soft);
  background: rgba(255, 255, 255, 0.6);
  transition: background 0.3s ease, border-color 0.3s ease, transform 0.35s var(--lv-ease);
}

.contact__card:hover {
  background: #fff;
  border-color: rgba(180, 138, 82, 0.35);
  transform: translateY(-2px);
}

.contact__icon {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--lv-ink);
  color: var(--lv-gold-light);
  font-size: 0.85rem;
  flex-shrink: 0;
}

.contact__card-body {
  display: grid;
  gap: 0.15rem;
  min-width: 0;
}

.contact__card-body small {
  font-size: 0.56rem;
  font-weight: 800;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--lv-muted);
}

.contact__card-body strong {
  font-size: 0.92rem;
  font-weight: 700;
  color: var(--lv-ink);
  line-height: 1.35;
  word-break: break-word;
}

.contact__card-body span {
  font-size: 0.76rem;
  color: var(--lv-muted);
}

.contact__card-arrow {
  margin-left: auto;
  font-size: 0.62rem;
  color: var(--lv-gold-dark);
  opacity: 0;
  transform: translate(-3px, 3px);
  transition: opacity 0.3s ease, transform 0.3s ease;
}

.contact__card:hover .contact__card-arrow {
  opacity: 1;
  transform: none;
}

.contact__social {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-top: 0.6rem;
}

.contact__social > span {
  font-size: 0.6rem;
  font-weight: 800;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--lv-muted);
}

.contact__social div {
  display: flex;
  gap: 0.4rem;
}

.contact__social a {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  border: 1px solid var(--lv-line);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--lv-ink);
  font-size: 0.82rem;
  transition: background 0.3s ease, color 0.3s ease, border-color 0.3s ease;
}

.contact__social a:hover {
  background: var(--lv-gold);
  border-color: var(--lv-gold);
  color: #fff;
}

/* Form ------------------------------------------------------------------- */
.contact__form-card {
  position: relative;
  padding: clamp(1.6rem, 3vw, 2.6rem);
  border-radius: 24px;
  background: #fff;
  border: 1px solid var(--lv-line-soft);
  box-shadow: var(--lv-shadow);
}

.contact__form-head {
  display: grid;
  gap: 0.6rem;
  margin-bottom: 1.8rem;
}

.contact__form-head h3 {
  font-size: clamp(1.6rem, 2.4vw, 2.1rem);
  line-height: 1.15;
  max-width: 22ch;
}

.contact__form {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
}

.contact__field--full {
  grid-column: 1 / -1;
}

.contact__form-foot {
  grid-column: 1 / -1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
  margin-top: 0.4rem;
}

.contact__form-foot p {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  font-size: 0.66rem;
  font-weight: 700;
  letter-spacing: 0.05em;
  color: var(--lv-muted);
}

.contact__form-foot i {
  color: var(--lv-gold-dark);
  font-size: 0.62rem;
}

/* Map -------------------------------------------------------------------- */
.contact__map-section {
  padding-bottom: clamp(4rem, 8vw, 7rem);
}

.contact__map-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 2rem;
  flex-wrap: wrap;
  margin-bottom: 1.5rem;
}

.contact__map-head > div {
  display: grid;
  gap: 0.8rem;
}

.contact__map-title {
  font-size: clamp(1.8rem, 3vw, 2.6rem);
}

.contact__map-head > p {
  max-width: 42ch;
  color: var(--lv-muted);
  font-size: 0.9rem;
  line-height: 1.7;
}

.contact__map {
  position: relative;
  border-radius: 24px;
  overflow: hidden;
  border: 1px solid var(--lv-line);
  min-height: 460px;
  box-shadow: var(--lv-shadow-soft);
}

.contact__map iframe {
  width: 100%;
  height: 100%;
  min-height: 460px;
  border: 0;
  filter: grayscale(0.2);
}

.contact__map-card {
  position: absolute;
  left: 1.5rem;
  bottom: 1.5rem;
  display: grid;
  gap: 0.25rem;
  padding: 1.4rem 1.5rem;
  border-radius: 18px;
  background: rgba(250, 247, 241, 0.96);
  border: 1px solid var(--lv-line-soft);
  box-shadow: var(--lv-shadow);
  max-width: 300px;
}

.contact__map-card strong {
  font-family: var(--lv-serif);
  font-size: 1.4rem;
  font-weight: 600;
  color: var(--lv-ink);
}

.contact__map-card > span:not(.lv-eyebrow) {
  font-size: 0.8rem;
  color: var(--lv-muted);
}

.contact__map-card .lv-link {
  margin-top: 0.6rem;
}

/* Responsive ------------------------------------------------------------- */
@media (max-width: 960px) {
  .contact__grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 620px) {
  .contact__form {
    grid-template-columns: 1fr;
  }

  .contact__map,
  .contact__map iframe {
    min-height: 340px;
  }

  .contact__map-card {
    left: 1rem;
    right: 1rem;
    bottom: 1rem;
    max-width: none;
  }
}
</style>
