<template>
  <div class="flex h-screen w-full bg-white text-gray-900 font-sans">
    <!-- Sidebar -->
    <aside class="w-64 border-r border-gray-200 flex flex-col h-full bg-gray-50/50">
      <div class="p-6 border-b border-gray-100">
        <h1 class="text-xl font-semibold tracking-tight">ApplyFlow</h1>
        <p class="text-xs text-gray-500 mt-1">Swiss Automation</p>
      </div>

      <nav class="flex-1 p-4 space-y-1">
        <NuxtLink 
          to="/" 
          class="flex items-center px-3 py-2 text-sm rounded-md transition-colors"
          active-class="bg-gray-200/50 text-gray-900 font-medium"
          :class="[$route.path === '/' ? '' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900']"
        >
          <UIcon name="i-heroicons-document-text" class="w-5 h-5 mr-3 text-gray-400" />
          Application
        </NuxtLink>
        <NuxtLink 
          to="/profile" 
          class="flex items-center px-3 py-2 text-sm rounded-md transition-colors"
          active-class="bg-gray-200/50 text-gray-900 font-medium"
          :class="[$route.path === '/profile' ? '' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900']"
        >
          <UIcon name="i-heroicons-user" class="w-5 h-5 mr-3 text-gray-400" />
          Profile & CV
        </NuxtLink>
      </nav>

      <div class="p-4 border-t border-gray-100">
        <div class="flex items-center gap-3 px-3 py-2">
          <UAvatar size="sm" alt="User" class="bg-gray-200 text-gray-600" />
          <div class="text-sm">
            <p class="font-medium">User</p>
            <p class="text-xs text-gray-500">Free Plan</p>
          </div>
        </div>
      </div>
    </aside>

    <!-- Main Content -->
    <main class="flex-1 overflow-auto bg-white">
      <slot />
    </main>
  </div>
</template>

<script setup>
// Layout logic
</script>

<style scoped>
/* Minimalist overrides if needed */
</style>
