<template>
  <div class="h-full flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x divide-gray-200">
    
    <!-- Left Pane: Input -->
    <div class="w-full md:w-1/2 p-6 flex flex-col h-full bg-white">
      <div class="mb-6 flex items-start justify-between">
        <div>
          <h2 class="text-lg font-semibold tracking-tight">Job Context</h2>
          <p class="text-xs text-gray-500">Details about the position you're applying for.</p>
        </div>

        <UPopover mode="hover">
          <UButton color="white" variant="soft" size="xs" icon="i-heroicons-user-circle">
             {{ profileStore.user.full_name || 'Profile' }}
          </UButton>
          <template #panel>
             <div class="p-4 w-64 text-sm">
                <p class="font-medium mb-1">Using Profile Context:</p>
                <p class="text-gray-500 text-xs mb-2 line-clamp-2">{{ profileStore.user.bio || 'No bio set' }}</p>
                <NuxtLink to="/profile" class="text-blue-600 hover:underline text-xs">Edit Profile</NuxtLink>
             </div>
          </template>
        </UPopover>
      </div>

      <div class="flex-1 flex flex-col gap-4">
         <UFormGroup label="Job Title / Role">
            <div class="flex gap-2">
               <UInput
                 v-model="appStore.jobTitle"
                 placeholder="e.g. Senior Frontend Engineer"
                 icon="i-heroicons-briefcase"
                 class="flex-1"
               />
               <UButton
                  v-if="appStore.jobDescription && !appStore.jobTitle"
                  size="xs"
                  color="gray"
                  variant="soft"
                  :loading="parsingJob"
                  icon="i-heroicons-sparkles"
                  @click="extractJobDetails"
               >
                  Auto-fill
               </UButton>
            </div>
         </UFormGroup>

         <div class="flex-1 flex flex-col">
           <label class="block text-sm font-medium text-gray-700 mb-1">Job Description</label>
           <UTextarea
              v-model="appStore.jobDescription"
              placeholder="Paste the full job description here..."
              class="flex-1 h-full"
              :ui="{ wrapper: 'h-full', base: 'h-full p-4 font-mono text-sm' }"
              resize
              @paste="handlePaste"
            />
         </div>
      </div>

      <div class="mt-6 pt-6 border-t border-gray-100 flex items-center justify-between">
         <div class="flex items-center gap-3">
            <UButton
              size="xs"
              color="gray"
              variant="ghost"
              icon="i-heroicons-trash"
              @click="clearInput"
              :disabled="!appStore.jobDescription && !appStore.jobTitle"
            >
              Clear
            </UButton>
            <div class="text-xs text-gray-400">
               {{ appStore.jobDescription.length }} chars
            </div>
         </div>
         <UButton 
            @click="generateContent" 
            color="black" 
            :loading="appStore.isGenerating"
            icon="i-heroicons-sparkles"
            :disabled="!appStore.jobDescription"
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
        <div class="flex items-center gap-2">
           <UBadge v-if="appStore.status === 'generated'" color="green" variant="subtle">AI Generated</UBadge>
           <UButton
             v-if="appStore.generatedContent"
             size="xs"
             color="white"
             icon="i-heroicons-clipboard"
             @click="copyContent"
             title="Copy to clipboard"
            >
             Copy
           </UButton>
           <UButton
             v-if="appStore.generatedContent"
             size="xs"
             color="white"
             icon="i-heroicons-arrow-down-tray"
             @click="downloadContent"
             title="Download as .txt"
            />
        </div>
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
        <UFormGroup label="Subject Line">
           <UInput v-model="appStore.subject" placeholder="Application for..." icon="i-heroicons-tag" />
        </UFormGroup>

        <UFormGroup label="Recipient Email">
           <UInput v-model="appStore.recipientEmail" placeholder="hiring@company.com" icon="i-heroicons-envelope" />
        </UFormGroup>

        <div class="flex items-center justify-between mt-2">
            <div class="flex items-center gap-2 text-xs">
               <UIcon name="i-heroicons-paper-clip" class="w-4 h-4 text-gray-400" />
               <div v-if="profileStore.user.cv_storage_path" class="flex items-center gap-1 text-green-600 font-medium">
                  <span>CV Attached</span>
                  <UIcon name="i-heroicons-check-circle" class="w-3 h-3" />
               </div>
               <NuxtLink v-else to="/profile" class="text-red-500 hover:underline flex items-center gap-1">
                  <span>No CV</span>
                  <UIcon name="i-heroicons-exclamation-circle" class="w-3 h-3" />
               </NuxtLink>
            </div>

           <UButton 
              @click="sendEmail" 
              :disabled="!canSend"
              :loading="appStore.isSending"
              color="black"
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
const parsingJob = ref(false)

const canSend = computed(() => {
  return appStore.generatedContent.length > 10 && appStore.recipientEmail.includes('@')
})

function handlePaste() {
   // Small delay to allow v-model to update
   setTimeout(() => {
      if (!appStore.jobTitle) extractJobDetails()
   }, 100)
}

async function extractJobDetails() {
   if (!appStore.jobDescription) return
   parsingJob.value = true

   try {
      // 1. Try AI extraction
      const { data } = await useFetch('/api/parse', {
         method: 'POST',
         body: { text: appStore.jobDescription, type: 'job_title' }
      })

      if (data.value?.extracted) {
         appStore.jobTitle = data.value.extracted
         parsingJob.value = false
         return
      }
   } catch (e) {
      console.error('AI Parse failed, falling back to regex', e)
   }

   // 2. Fallback: Regex / Heuristics
   // Look for "Role:", "Title:", "Position:"
   const regex = /(?:Role|Title|Position|Opportunity):\s*([^\n]+)/i
   const match = appStore.jobDescription.match(regex)
   if (match && match[1]) {
      appStore.jobTitle = match[1].trim()
   } else {
      // Last resort: First non-empty line if short enough
      const lines = appStore.jobDescription.split('\n').filter(l => l.trim())
      if (lines.length > 0 && lines[0].length < 60) {
         appStore.jobTitle = lines[0].trim()
      }
   }
   parsingJob.value = false
}

async function clearInput() {
  appStore.jobDescription = ''
  appStore.jobTitle = ''
  toast.add({ title: 'Cleared', color: 'gray' })
}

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
        jobTitle: appStore.jobTitle,
        jobDescription: appStore.jobDescription,
        profile: profileStore.user
      }
    })

    if (error.value) throw error.value

    appStore.generatedContent = data.value?.content || ''

    // Auto-fill subject line if empty
    if (!appStore.subject && appStore.jobTitle) {
      appStore.subject = `Application for ${appStore.jobTitle} - ${profileStore.user.full_name}`
    }
    appStore.status = 'generated'
    toast.add({ title: 'Generated', description: 'Draft ready for review.', color: 'green' })

  } catch (err: any) {
    toast.add({ title: 'Error', description: err.message || 'Failed to generate content', color: 'red' })
    appStore.status = 'error'
  } finally {
    appStore.isGenerating = false
  }
}

function copyContent() {
  navigator.clipboard.writeText(appStore.generatedContent)
  toast.add({ title: 'Copied to clipboard', color: 'green', timeout: 2000 })
}

function downloadContent() {
  const element = document.createElement('a')
  const file = new Blob([appStore.generatedContent], {type: 'text/plain'})
  element.href = URL.createObjectURL(file)
  element.download = 'cover-letter.txt'
  document.body.appendChild(element)
  element.click()
  document.body.removeChild(element)
}

async function sendEmail() {
  appStore.isSending = true
  appStore.status = 'sending'

  try {
    const { error } = await useFetch('/api/send', {
      method: 'POST',
      body: {
        to: appStore.recipientEmail,
        subject: appStore.subject || `Application - ${profileStore.user.full_name}`,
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
