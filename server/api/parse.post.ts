import { GoogleGenerativeAI } from '@google/generative-ai'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const body = await readBody(event)
  const { text, type } = body

  if (!config.geminiApiKey) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Gemini API Key not configured'
    })
  }

  const genAI = new GoogleGenerativeAI(config.geminiApiKey)
  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' })

  let prompt = ''
  if (type === 'job_title') {
    prompt = `
      Task: Extract the exact Job Title or Role from the text below.
      Text: "${text.substring(0, 2000)}"
      Output: Return ONLY the job title. If none found, return nothing. Do not add markdown or quotes.
    `
  } else if (type === 'skills') {
    prompt = `
      Task: Extract a list of technical skills (languages, frameworks, tools) from the bio below.
      Bio: "${text.substring(0, 1000)}"
      Output: Return a comma-separated list. Return ONLY the list. If none found, return nothing. Do not add markdown or quotes.
    `
  } else {
     return { extracted: null }
  }

  try {
    const result = await model.generateContent(prompt)
    const response = await result.response
    const extracted = response.text().trim()

    return {
      extracted: extracted || null
    }
  } catch (error) {
    console.error('Gemini Parse Error:', error)
    // Return null so frontend handles fallback
    return { extracted: null }
  }
})
