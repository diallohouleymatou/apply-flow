<template>
  <div class="h-full flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x divide-gray-200">
    
    <!-- Left Pane: Input -->
    <div class="w-full md:w-1/2 p-6 flex flex-col h-full bg-white">
      <div class="mb-6">
        <h2 class="text-lg font-semibold tracking-tight">Job Context</h2>
        <p class="text-xs text-gray-500">Paste the job description below.</p>
      </div>

      <div class="flex-1 flex flex-col gap-4">
         <UTextarea 
            v-model="appStore.jobDescription" 
            placeholder="Paste job description here..." 
            class="flex-1 h-full"
            :ui="{ wrapper: 'h-full', base: 'h-full p-4 font-mono text-sm' }"
            resize
          />
      </div>

      <div class="mt-6 pt-6 border-t border-gray-100 flex items-center justify-between">
         <div class="text-xs text-gray-400">
            {{ appStore.jobDescription.length }} chars
         </div>
         <UButton 
            @click="generateContent" 
            color="black" 
            :loading="appStore.isGenerating"
            icon="i-heroicons-sparkles"
          >
            Generate Application
          </UButton>
      </div>
    </div>

    <!-- Right Pane: Output/Preview -->
    <div class="w-full md:w-1/2 p-6 flex flex-col h-full bg-gray-50/30">
      <div class="mb-6 flex items-center justify-between">
        <div>
          <h2 class="text-lg font-semibold tracking-tight">Preview & Send</h2>
          <p class="text-xs text-gray-500">Review and edit before sending.</p>
        </div>
        <UBadge v-if="appStore.status === 'generated'" color="green" variant="subtle">AI Generated</UBadge>
      </div>

      <div class="flex-1 relative">
         <UTextarea 
            v-model="appStore.generatedContent" 
            placeholder="Generated content will appear here..." 
            class="h-full"
            :ui="{ wrapper: 'h-full', base: 'h-full p-6 font-sans text-sm leading-relaxed border-0 bg-white shadow-sm' }"
            resize
          />
          <div v-if="appStore.isGenerating" class="absolute inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center z-10">
             <div class="flex flex-col items-center gap-3">
               <UIcon name="i-heroicons-arrow-path" class="w-8 h-8 animate-spin text-gray-400" />
               <p class="text-sm text-gray-500 animate-pulse">Crafting response...</p>
             </div>
          </div>
      </div>

      <div class="mt-6 pt-6 border-t border-gray-200 grid gap-4">
        <UFormGroup label="Recipient Email">
           <UInput v-model="appStore.recipientEmail" placeholder="hiring@company.com" icon="i-heroicons-envelope" />
        </UFormGroup>

        <div class="flex justify-end">
           <UButton 
              @click="sendEmail" 
              :disabled="!canSend"
              :loading="appStore.isSending"
              color="black"
              block
            >
              Send Application
            </UButton>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup lang="ts">
definePageMeta({
  middleware: 'auth'
})

const appStore = useApplicationStore()
const profileStore = useProfileStore()
const toast = useToast()

const canSend = computed(() => {
  return appStore.generatedContent.length > 10 && appStore.recipientEmail.includes('@')
})

async function generateContent() {
  if (!appStore.jobDescription) {
    toast.add({ title: 'Input Required', description: 'Please paste a job description first.', color: 'red' })
    return
  }
  
  if (!profileStore.user.bio && !profileStore.user.full_name) {
    toast.add({ title: 'Profile Missing', description: 'Please complete your profile details first.', color: 'orange', actions: [{ label: 'Go to Profile', click: () => navigateTo('/profile') }] })
    return
  }

  appStore.isGenerating = true
  appStore.status = 'generating'

  try {
    const { data, error } = await useFetch('/api/generate', {
      method: 'POST',
      body: {
        jobDescription: appStore.jobDescription,
        profile: profileStore.user
      }
    })

    if (error.value) throw error.value

    appStore.generatedContent = data.value?.content || ''
    appStore.status = 'generated'
    toast.add({ title: 'Generated', description: 'Draft ready for review.', color: 'green' })

  } catch (err: any) {
    toast.add({ title: 'Error', description: err.message || 'Failed to generate content', color: 'red' })
    appStore.status = 'error'
  } finally {
    appStore.isGenerating = false
  }
}

async function sendEmail() {
  appStore.isSending = true
  appStore.status = 'sending'

  try {
    const { error } = await useFetch('/api/send', {
      method: 'POST',
      body: {
        to: appStore.recipientEmail,
        subject: `Application for Position - ${profileStore.user.full_name}`,
        content: appStore.generatedContent,
        cvPath: profileStore.user.cv_storage_path
      }
    })

    if (error.value) throw error.value

    appStore.status = 'sent'
    toast.add({ title: 'Sent!', description: 'Your application is on its way.', color: 'green' })
    // Optional: clear state or redirect
  } catch (err: any) {
    toast.add({ title: 'Sending Failed', description: err.message, color: 'red' })
    appStore.status = 'error'
  } finally {
    appStore.isSending = false
  }
}
</script>
