/**
 * Global maintenance gate.
 *
 * While `runtimeConfig.public.maintenanceMode` is true, every public page is
 * redirected to the maintenance screen. Only the maintenance page itself, the
 * admin login flow and the admin area remain reachable.
 *
 * Toggle it in nuxt.config.ts or with NUXT_PUBLIC_MAINTENANCE_MODE=false.
 */
export default defineNuxtRouteMiddleware((to) => {
  const config = useRuntimeConfig()
  if (!config.public.maintenanceMode) return

  const path = (to.path || '/').replace(/\/+$/, '') || '/'
  const barePath = path.replace(/^\/(fr|en)(?=\/|$)/, '') || '/'

  const isAllowed =
    barePath === '/maintenance' ||
    barePath === '/login' ||
    barePath === '/force-password-change' ||
    barePath === '/admin' ||
    barePath.startsWith('/admin/')

  if (isAllowed) return

  const localePrefix = path.startsWith('/en') ? '/en' : path.startsWith('/fr') ? '/fr' : ''
  return navigateTo(`${localePrefix}/maintenance`)
})
