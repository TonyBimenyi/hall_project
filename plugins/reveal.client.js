export default defineNuxtPlugin((nuxtApp) => {
  let observer = null

  if (typeof window !== 'undefined') {
    document.documentElement.classList.add('lv-reveal-ready')
  }

  const showAll = () => {
    document.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('is-visible'))
  }

  const setup = () => {
    if (typeof window === 'undefined') return

    if (!('IntersectionObserver' in window)) {
      showAll()
      return
    }

    if (observer) observer.disconnect()

    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          entry.target.classList.add('is-visible')
          observer?.unobserve(entry.target)
        })
      },
      { threshold: 0.08, rootMargin: '0px 0px -40px 0px' }
    )

    document.querySelectorAll('[data-reveal]:not(.is-visible)').forEach((el) => {
      observer.observe(el)
    })
  }

  const schedule = () => {
    if (typeof window === 'undefined') return
    window.requestAnimationFrame(() => window.setTimeout(setup, 60))
  }

  nuxtApp.hook('app:mounted', schedule)
  nuxtApp.hook('page:finish', schedule)

  if (typeof window !== 'undefined') {
    window.setTimeout(setup, 500)
  }
})
