<template>
  <div>
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
    <UNotifications />
  </div>
</template>

<script setup lang="ts">
// Global app setup
useHead({
  title: 'ApplyFlow',
  meta: [
    { name: 'description', content: 'Intelligent Job Application Automation' }
  ],
  bodyAttrs: {
    class: 'bg-white text-gray-900 antialiased font-sans'
  }
})

onMounted(() => {
  console.log('ApplyFlow App Mounted')
})
</script>