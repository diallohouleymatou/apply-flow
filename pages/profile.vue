<template>
  <div class="max-w-3xl mx-auto py-10 px-8">
    <div class="mb-8">
      <h2 class="text-2xl font-semibold tracking-tight mb-2">Profile Settings</h2>
      <p class="text-gray-500 text-sm">Manage your professional identity and CV for auto-generation.</p>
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

      <UFormGroup label="Professional Bio" name="bio" help="Brief summary of your expertise (injected into context)">
        <UTextarea v-model="profile.user.bio" :rows="4" placeholder="I have 5 years of experience in..." />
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
        <div class="border border-gray-200 rounded-lg p-6 bg-gray-50 flex flex-col items-center justify-center text-center">
          <div v-if="profile.user.cv_storage_path" class="flex items-center gap-2 text-green-600 mb-3">
            <UIcon name="i-heroicons-check-circle" class="w-5 h-5" />
            <span class="text-sm font-medium">CV Uploaded</span>
          </div>
          <div v-else class="flex items-center gap-2 text-gray-400 mb-3">
             <UIcon name="i-heroicons-document" class="w-8 h-8" />
          </div>
          
          <input 
            type="file" 
            accept=".pdf" 
            @change="uploadCV" 
            class="block w-full text-sm text-gray-500
              file:mr-4 file:py-2 file:px-4
              file:rounded-md file:border-0
              file:text-sm file:font-semibold
              file:bg-gray-900 file:text-white
              hover:file:bg-gray-700
              cursor-pointer"
          />
          <p class="text-xs text-gray-400 mt-2">Max 5MB. PDF only.</p>
        </div>
      </div>

      <div class="flex justify-end pt-6">
        <UButton type="submit" color="black" :loading="saving">Save Profile</UButton>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  middleware: 'auth'
})

const profile = useProfileStore()
const supabase = useSupabaseClient()
const toast = useToast()

const saving = ref(false)

onMounted(() => {
  profile.fetchProfile()
})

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
