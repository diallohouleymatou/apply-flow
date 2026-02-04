<template>
  <ClientOnly>
  <div class="max-w-3xl mx-auto py-10 px-8">
    <div class="mb-8">
      <div class="flex items-center justify-between">
        <div>
          <h2 class="text-2xl font-semibold tracking-tight mb-2">Profile Settings</h2>
          <p class="text-gray-500 text-sm">Manage your professional identity and CV for auto-generation.</p>
        </div>
        <div class="flex flex-col items-end gap-1">
           <span class="text-xs font-medium text-gray-600">{{ profile.profileCompleteness }}% Complete</span>
           <UProgress :value="profile.profileCompleteness" class="w-32" :color="profile.profileCompleteness === 100 ? 'green' : 'orange'" />
        </div>
      </div>
    </div>

    <form @submit.prevent="saveProfile" class="space-y-6">
      <div class="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <UFormGroup label="Full Name" name="fullname">
          <UInput v-model="profile.user.full_name" placeholder="John Doe" />
        </UFormGroup>
        
        <UFormGroup label="Professional Title" name="title">
          <UInput v-model="profile.user.title" placeholder="Senior Frontend Engineer" />
        </UFormGroup>
      </div>

      <UFormGroup label="Professional Bio" name="bio" help="Brief summary of your expertise.">
        <UTextarea v-model="profile.user.bio" :rows="4" placeholder="I have 5 years of experience in..." />
      </UFormGroup>

      <UFormGroup label="Top Skills" name="skills" help="Comma separated list (e.g. Vue, React, Node)">
         <div class="flex gap-2">
            <UInput
              v-model="skillsInput"
              placeholder="Add your top skills here..."
              icon="i-heroicons-bolt"
              @input="updateBioWithSkills"
              class="flex-1"
            />
            <UButton
               v-if="!skillsInput && profile.user.bio"
               color="gray"
               variant="soft"
               size="xs"
               :loading="parsingSkills"
               icon="i-heroicons-sparkles"
               @click="extractSkills(true)"
            >
               Auto-extract
            </UButton>
         </div>
      </UFormGroup>

      <div class="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <UFormGroup label="GitHub URL" name="github">
          <UInput v-model="profile.user.github_url" placeholder="https://github.com/..." icon="i-heroicons-code-bracket" />
        </UFormGroup>
        
        <UFormGroup label="Portfolio URL" name="portfolio">
          <UInput v-model="profile.user.portfolio_url" placeholder="https://..." icon="i-heroicons-globe-alt" />
        </UFormGroup>
      </div>

      <UDivider label="CV Attachment" />

      <div class="space-y-2">
        <label class="block text-sm font-medium text-gray-700">Resume (PDF)</label>
        <div class="border border-dashed border-gray-300 rounded-lg p-8 bg-gray-50 hover:bg-gray-100 transition-colors flex flex-col items-center justify-center text-center relative">

          <div v-if="profile.user.cv_storage_path" class="flex flex-col items-center gap-2 mb-4">
             <div class="flex items-center gap-2 text-green-600">
               <UIcon name="i-heroicons-check-circle" class="w-8 h-8" />
               <span class="text-base font-medium">CV Active</span>
             </div>
             <div class="text-xs font-mono text-gray-500 bg-white border border-gray-200 px-3 py-1 rounded-full shadow-sm">
                {{ profile.user.cv_storage_path.split('/').pop() }}
             </div>
          </div>
          <div v-else class="flex flex-col items-center gap-2 mb-4 text-gray-400">
             <UIcon name="i-heroicons-cloud-arrow-up" class="w-10 h-10" />
             <span class="text-sm">Drag & drop or click to upload</span>
          </div>
          
          <div class="relative">
            <UButton :color="profile.user.cv_storage_path ? 'white' : 'black'" icon="i-heroicons-document-arrow-up">
               {{ profile.user.cv_storage_path ? 'Replace CV' : 'Select PDF' }}
            </UButton>
            <input
              type="file"
              accept=".pdf"
              @change="uploadCV"
              class="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
          </div>

          <p class="text-xs text-gray-400 mt-4">Max 5MB. PDF only.</p>
        </div>
      </div>

      <div class="flex justify-end pt-6">
        <UButton type="submit" color="black" :loading="saving">Save Profile</UButton>
      </div>
    </form>
  </div>
  </ClientOnly>
</template>

<script setup lang="ts">
definePageMeta({
  middleware: 'auth'
})

const profile = useProfileStore()
const supabase = useSupabaseClient()
const toast = useToast()

const saving = ref(false)
const skillsInput = ref('')
const parsingSkills = ref(false)

onMounted(async () => {
  await profile.fetchProfile()
  extractSkills(false) // Non-force, just regex check on mount
})

async function extractSkills(forceAI = false) {
   // 1. Try Regex first (Instant)
   const match = profile.user.bio.match(/Skills: (.*)$/)
   if (match) {
      skillsInput.value = match[1]
      return
   }

   // 2. If forced or empty, try AI
   if (forceAI && profile.user.bio) {
      parsingSkills.value = true
      try {
         const { data } = await useFetch('/api/parse', {
            method: 'POST',
            body: { text: profile.user.bio, type: 'skills' }
         })

         if (data.value?.extracted) {
            skillsInput.value = data.value.extracted
            updateBioWithSkills() // Sync back to bio
         }
      } catch (e) {
         console.error('AI Skills Parse failed', e)
      } finally {
         parsingSkills.value = false
      }
   }
}

function updateBioWithSkills() {
   const prefix = 'Skills: '
   const regex = /Skills: .*$/
   const newSkillsEntry = prefix + skillsInput.value

   if (profile.user.bio.match(regex)) {
      if (!skillsInput.value) {
         profile.user.bio = profile.user.bio.replace(/\n\nSkills: .*$/, '').replace(/Skills: .*$/, '')
      } else {
         profile.user.bio = profile.user.bio.replace(regex, newSkillsEntry)
      }
   } else if (skillsInput.value) {
      profile.user.bio = profile.user.bio.trim() + '\n\n' + newSkillsEntry
   }
}

async function uploadCV(event: Event) {
  const input = event.target as HTMLInputElement
  if (!input.files || input.files.length === 0) return

  const file = input.files[0]
  const fileExt = file.name.split('.').pop()
  const fileName = `cv-${Date.now()}.${fileExt}`
  const filePath = `cvs/${fileName}`

  try {
    saving.value = true
    const { error: uploadError } = await supabase.storage
      .from('cv_documents')
      .upload(filePath, file)

    if (uploadError) throw uploadError

    profile.updateProfile({ cv_storage_path: filePath })
    toast.add({ title: 'CV Uploaded', description: 'Your resume has been stored securely.', color: 'green' })
  } catch (error: any) {
    toast.add({ title: 'Upload Failed', description: error.message, color: 'red' })
  } finally {
    saving.value = false
  }
}

async function saveProfile() {
  saving.value = true
  await profile.updateProfile(profile.user)
  saving.value = false
  toast.add({ title: 'Profile Saved', description: 'Your information is safely stored.', color: 'green' })
}
</script>
