import { defineStore } from 'pinia'

export const useProfileStore = defineStore('profile', () => {
  const supabase = useSupabaseClient()
  const userUser = useSupabaseUser()
  
  const user = ref({
    full_name: '',
    title: '',
    bio: '',
    github_url: '',
    portfolio_url: '',
    cv_storage_path: null as string | null
  })

  const profileCompleteness = computed(() => {
    // Define key fields to check
    const fields = ['full_name', 'title', 'bio', 'cv_storage_path']
    const filled = fields.filter(key => {
      const val = user.value[key as keyof typeof user.value]
      return val && val.length > 0
    }).length

    // Optional fields (bonus points?)
    const optionalFields = ['github_url', 'portfolio_url']
    const filledOptional = optionalFields.filter(key => {
      const val = user.value[key as keyof typeof user.value]
      return val && val.length > 0
    }).length

    const totalScore = filled + (filledOptional * 0.5)
    const maxScore = fields.length + (optionalFields.length * 0.5)

    return Math.min(100, Math.round((totalScore / maxScore) * 100))
  })

  const loading = ref(false)

  // Fetch profile from Supabase or LocalStorage
  async function fetchProfile() {
    // 1. Try LocalStorage first (for instant UI and Dev mode)
    const localData = localStorage.getItem('applyflow_profile')
    if (localData) {
      user.value = JSON.parse(localData)
    }

    // 2. Try Supabase if logged in
    if (!userUser.value) return

    loading.value = true
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userUser.value.id)
        .single()

      if (data) {
        user.value = { ...user.value, ...data }
        // Sync local storage with DB data
        localStorage.setItem('applyflow_profile', JSON.stringify(user.value))
      }
    } finally {
      loading.value = false
    }
  }

  // Update or Insert profile
  async function updateProfile(data: Partial<typeof user.value>) {
    user.value = { ...user.value, ...data }
    
    // Always save to LocalStorage for persistence in Bypass mode
    localStorage.setItem('applyflow_profile', JSON.stringify(user.value))

    if (!userUser.value) return

    try {
      const updates = {
        id: userUser.value.id,
        ...user.value,
        updated_at: new Date(),
      }

      const { error } = await supabase.from('profiles').upsert(updates)
      if (error) throw error
      
    } catch (error) {
      console.error('Error saving profile:', error)
    }
  }

  return {
    user,
    profileCompleteness,
    loading,
    fetchProfile,
    updateProfile
  }
})
