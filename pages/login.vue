<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-50">
    <div class="max-w-md w-full bg-white p-8 rounded-lg border border-gray-200 shadow-sm">
      <div class="text-center mb-8">
        <h1 class="text-2xl font-semibold tracking-tight">ApplyFlow</h1>
        <p class="text-sm text-gray-500 mt-2">
          {{ isSignUp ? 'Create an account' : 'Sign in to continue' }}
        </p>
      </div>

      <form @submit.prevent="handleAuth" class="space-y-4">
        <UFormGroup label="Email">
          <UInput v-model="email" type="email" placeholder="name@company.com" icon="i-heroicons-at-symbol" required />
        </UFormGroup>
        
        <UFormGroup label="Password">
          <UInput v-model="password" type="password" placeholder="••••••••" icon="i-heroicons-lock-closed" required />
        </UFormGroup>

        <UButton 
          type="submit"
          block 
          color="black" 
          :loading="loading"
        >
          {{ isSignUp ? 'Sign Up' : 'Sign In' }}
        </UButton>
      </form>

      <div class="mt-4 text-center">
        <button 
          @click="isSignUp = !isSignUp" 
          class="text-xs text-gray-500 hover:underline"
        >
          {{ isSignUp ? 'Already have an account? Sign in' : "Don't have an account? Sign up" }}
        </button>
      </div>
      
      <div class="mt-6 pt-6 border-t border-gray-100 text-center">
         <p class="text-xs text-gray-400 mb-2">Development Tools</p>
         <UButton 
          size="xs"
          color="white" 
          variant="solid"
          icon="i-heroicons-code-bracket" 
          @click="navigateTo('/')"
        >
          Dev Bypass (Guest Mode)
        </UButton>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  layout: 'auth'
})

const supabase = useSupabaseClient()
const email = ref('')
const password = ref('')
const loading = ref(false)
const isSignUp = ref(false)
const toast = useToast()

async function handleAuth() {
  if (!email.value || !password.value) return
  loading.value = true

  try {
    if (isSignUp.value) {
      // Sign Up Logic
      const { error } = await supabase.auth.signUp({
        email: email.value,
        password: password.value
      })
      if (error) throw error
      toast.add({ title: 'Account Created', description: 'You are now logged in!', color: 'green' })
      navigateTo('/') // Redirect immediately
    } else {
      // Sign In Logic
      const { error } = await supabase.auth.signInWithPassword({
        email: email.value,
        password: password.value
      })
      if (error) throw error
      toast.add({ title: 'Welcome back', color: 'green' })
      navigateTo('/')
    }
  } catch (error: any) {
    toast.add({ title: 'Error', description: error.message, color: 'red' })
  } finally {
    loading.value = false
  }
}
</script>