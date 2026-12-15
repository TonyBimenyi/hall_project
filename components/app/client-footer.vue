<template>
  <footer class="lv-footer">
    <div class="lv-footer__halo" aria-hidden="true"></div>
    <div class="lv-container">
      <div class="lv-footer__top">
        <div class="lv-footer__brand">
          <div class="lv-footer__brandline">
            <div class="lv-footer__logo">
              <img src="../../labertha-logo.png" alt="LaBertha Villa" />
            </div>
            <div class="lv-footer__wordmark">
              <strong>LaBertha</strong>
              <span>{{ $t('lux.brand.tagline') }}</span>
            </div>
          </div>
          <p>{{ $t('footer.description') }}</p>
          <div class="lv-footer__social">
            <a href="#" aria-label="Facebook"><i class="fab fa-facebook-f"></i></a>
            <a href="#" aria-label="Instagram"><i class="fab fa-instagram"></i></a>
            <a href="#" aria-label="LinkedIn"><i class="fab fa-linkedin-in"></i></a>
            <a href="https://wa.me/25766476643" aria-label="WhatsApp"><i class="fab fa-whatsapp"></i></a>
          </div>
        </div>

        <div class="lv-footer__col">
          <h4>{{ $t('footer.navigation') }}</h4>
          <NuxtLink :to="localePath('/')">{{ $t('lux.nav.home') }}</NuxtLink>
          <NuxtLink :to="localePath('/hotel')">{{ $t('lux.nav.roomsSuites') }}</NuxtLink>
          <NuxtLink :to="localePath('/restaurant')">{{ $t('lux.nav.restoBar') }}</NuxtLink>
          <NuxtLink :to="localePath('/book')">{{ $t('lux.nav.events') }}</NuxtLink>
          <NuxtLink :to="localePath('/about')">{{ $t('lux.nav.about') }}</NuxtLink>
          <NuxtLink :to="localePath('/blog')">{{ $t('lux.nav.blog') }}</NuxtLink>
          <NuxtLink :to="localePath('/contact')">{{ $t('lux.nav.contact') }}</NuxtLink>
        </div>

        <div class="lv-footer__col lv-footer__contact">
          <h4>{{ $t('footer.contact') }}</h4>
          <p><i class="fas fa-location-dot"></i> Karurama, Cibitoke, Bujumbura, Burundi</p>
          <a href="tel:+25766476643"><i class="fas fa-phone"></i> +257 66 47 66 43</a>
          <a href="tel:+25776653931"><i class="fas fa-phone"></i> +257 76 65 39 31</a>
          <a href="mailto:info@labertha-villa.com"><i class="fas fa-envelope"></i> info@labertha-villa.com</a>
          <a href="https://labertha-villa.com"><i class="fas fa-globe"></i> labertha-villa.com</a>
        </div>

        <div class="lv-footer__col lv-footer__visit">
          <h4>{{ $t('lux.contact.hoursLabel') }}</h4>
          <p class="lv-footer__hours">{{ $t('lux.home.hoursValue') }}</p>
          <p class="lv-footer__muted">{{ $t('contact.hours') }}</p>
          <NuxtLink :to="localePath('/book')" class="lv-footer__cta">
            {{ $t('lux.common.bookNow') }}
            <i class="fas fa-arrow-right"></i>
          </NuxtLink>
        </div>
      </div>

      <div class="lv-footer__bottom">
        <span>© {{ currentYear }} LaBertha Villa</span>
        <span class="lv-footer__sep">·</span>
        <span>{{ $t('footer.rights') }}</span>
        <button type="button" class="lv-footer__top-btn" @click="scrollTop">
          <i class="fas fa-arrow-up"></i>
          {{ $t('lux.common.scroll') }}
        </button>
      </div>
    </div>
  </footer>
</template>

<script setup>
const localePath = useLocalePath()
const currentYear = new Date().getFullYear()

const scrollTop = () => {
  if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' })
}
</script>

<style scoped>
.lv-footer {
  position: relative;
  overflow: hidden;
  background: #101b17;
  color: rgba(250, 247, 241, 0.66);
  padding-top: clamp(3.5rem, 7vw, 6rem);
}

.lv-footer__halo {
  position: absolute;
  top: -180px;
  right: -80px;
  width: 520px;
  height: 520px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(180, 138, 82, 0.22), transparent 65%);
  pointer-events: none;
}

.lv-footer__top {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1.6fr) minmax(0, 0.75fr) minmax(0, 1.1fr) minmax(0, 0.9fr);
  gap: clamp(2rem, 4vw, 3.5rem);
  padding-bottom: clamp(2.5rem, 5vw, 4rem);
  border-bottom: 1px solid rgba(250, 247, 241, 0.12);
}

.lv-footer__brandline {
  display: flex;
  align-items: center;
  gap: 0.9rem;
  margin-bottom: 1.4rem;
}

.lv-footer__logo {
  width: 58px;
  height: 58px;
  border-radius: 15px;
  overflow: hidden;
  flex-shrink: 0;
  box-shadow: 0 14px 30px -20px rgba(0, 0, 0, 0.7);
}

.lv-footer__logo img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.lv-footer__wordmark {
  display: grid;
  gap: 0.15rem;
  line-height: 1;
}

.lv-footer__wordmark strong {
  font-family: var(--lv-serif);
  font-size: 1.7rem;
  font-weight: 600;
  letter-spacing: 0.01em;
  color: var(--lv-cream);
}

.lv-footer__wordmark span {
  font-size: 0.52rem;
  font-weight: 800;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: rgba(250, 247, 241, 0.55);
}

.lv-footer__brand p {
  max-width: 38ch;
  line-height: 1.8;
  font-size: 0.9rem;
}

.lv-footer__social {
  display: flex;
  gap: 0.55rem;
  margin-top: 1.5rem;
}

.lv-footer__social a {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: 1px solid rgba(250, 247, 241, 0.22);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--lv-cream);
  font-size: 0.88rem;
  transition: background 0.3s ease, border-color 0.3s ease, transform 0.35s var(--lv-ease);
}

.lv-footer__social a:hover {
  background: var(--lv-gold);
  border-color: var(--lv-gold);
  transform: translateY(-3px);
}

.lv-footer__col {
  display: grid;
  align-content: start;
  gap: 0.65rem;
  font-size: 0.9rem;
}

.lv-footer__col h4 {
  font-family: var(--lv-sans);
  font-size: 0.66rem;
  font-weight: 800;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: var(--lv-cream);
  margin-bottom: 0.6rem;
}

.lv-footer__col a {
  color: rgba(250, 247, 241, 0.62);
  transition: color 0.25s ease, transform 0.25s ease;
  width: fit-content;
}

.lv-footer__col a:hover {
  color: var(--lv-gold-light);
  transform: translateX(3px);
}

.lv-footer__contact p,
.lv-footer__contact a {
  display: inline-flex;
  align-items: flex-start;
  gap: 0.6rem;
  line-height: 1.55;
}

.lv-footer__contact i {
  color: var(--lv-gold-light);
  font-size: 0.78rem;
  margin-top: 0.3rem;
}

.lv-footer__hours {
  font-family: var(--lv-serif);
  font-size: 1.7rem;
  line-height: 1;
  color: var(--lv-cream);
}

.lv-footer__muted {
  font-size: 0.82rem;
  color: rgba(250, 247, 241, 0.5);
}

.lv-footer__cta {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  margin-top: 0.75rem;
  padding: 0.85rem 1.3rem;
  border-radius: 999px;
  border: 1px solid rgba(250, 247, 241, 0.25);
  color: var(--lv-cream);
  font-size: 0.66rem;
  font-weight: 800;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  transition: background 0.3s ease, border-color 0.3s ease;
}

.lv-footer__cta:hover {
  background: var(--lv-gold);
  border-color: var(--lv-gold);
}

.lv-footer__cta i {
  font-size: 0.6rem;
}

.lv-footer__bottom {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 1.4rem 0 1.6rem;
  font-size: 0.75rem;
  color: rgba(250, 247, 241, 0.42);
}

.lv-footer__sep {
  opacity: 0.4;
}

.lv-footer__top-btn {
  margin-left: auto;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.55rem 0.9rem;
  border-radius: 999px;
  border: 1px solid rgba(250, 247, 241, 0.16);
  color: rgba(250, 247, 241, 0.62);
  font-size: 0.62rem;
  font-weight: 800;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  cursor: pointer;
  transition: color 0.25s ease, border-color 0.25s ease;
}

.lv-footer__top-btn:hover {
  color: var(--lv-cream);
  border-color: rgba(250, 247, 241, 0.4);
}

.lv-footer__top-btn i {
  font-size: 0.62rem;
}

@media (max-width: 1080px) {
  .lv-footer__top {
    grid-template-columns: 1fr 1fr;
  }

  .lv-footer__brand {
    grid-column: 1 / -1;
  }
}

@media (max-width: 640px) {
  .lv-footer__top {
    grid-template-columns: 1fr;
  }

  .lv-footer__bottom {
    flex-wrap: wrap;
  }

  .lv-footer__top-btn {
    margin-left: 0;
  }
}
</style>
