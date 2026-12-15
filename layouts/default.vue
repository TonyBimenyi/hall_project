<template>
  <div class="client-site">
    <NuxtLoadingIndicator color="#b48a52" :height="3" />
    <AppClientNavBar />
    <main class="client-main">
      <slot />
    </main>
    <Notification />
    <AppClientFooter />
  </div>
</template>

<script setup>
onMounted(() => {
  if (typeof document !== 'undefined') {
    document.documentElement.style.scrollBehavior = 'smooth'
  }
})

onBeforeUnmount(() => {
  if (typeof document !== 'undefined') {
    document.documentElement.style.scrollBehavior = ''
  }
})
</script>

<style scoped>
.client-main {
  min-height: 70vh;
  padding: 0;
}
</style>
