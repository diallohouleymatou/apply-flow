import { defineStore } from 'pinia'

export const useApplicationStore = defineStore('application', () => {
  const jobDescription = ref('')
  const recipientEmail = ref('')
  const generatedContent = ref('')
  const isGenerating = ref(false)
  const isSending = ref(false)

  // Status: 'idle', 'generating', 'generated', 'sending', 'sent', 'error'
  const status = ref('idle') 

  return {
    jobDescription,
    recipientEmail,
    generatedContent,
    isGenerating,
    isSending,
    status
  }
})
