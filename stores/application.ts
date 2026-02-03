import { defineStore } from 'pinia'

export const useApplicationStore = defineStore('application', () => {
  const jobTitle = ref('')
  const jobDescription = ref('')
  const recipientEmail = ref('')
  const subject = ref('')
  const generatedContent = ref('')
  const isGenerating = ref(false)
  const isSending = ref(false)

  // Status: 'idle', 'generating', 'generated', 'sending', 'sent', 'error'
  const status = ref('idle') 

  return {
    jobTitle,
    jobDescription,
    recipientEmail,
    subject,
    generatedContent,
    isGenerating,
    isSending,
    status
  }
})
