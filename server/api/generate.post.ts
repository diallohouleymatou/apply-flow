import { GoogleGenerativeAI } from '@google/generative-ai'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const body = await readBody(event)
  const { jobDescription, jobTitle, profile } = body

  if (!config.geminiApiKey) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Gemini API Key not configured'
    })
  }

  const genAI = new GoogleGenerativeAI(config.geminiApiKey)
  // Using gemini-2.5-flash as confirmed by ListModels
  const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' })

  const prompt = `
    Role: You are a professional career coach assisting a candidate.
    Task: Write a concise, professional cover letter / email body (in Markdown) for a job application.
    Tone: Professional, direct, Swiss-style minimalism. Avoid clichés like "I am writing to", "passionate about", etc. Be value-driven.
    Language: French.

    Candidate Profile:
    Name: ${profile.full_name}
    Title: ${profile.title}
    Bio: ${profile.bio}
    GitHub: ${profile.github_url}
    Portfolio: ${profile.portfolio_url}

    Job Description:
    ${jobTitle ? `Position: ${jobTitle}` : ''}
    ${jobDescription}

    Instructions:
    - Start with a strong hook relevant to the company's needs found in the JD.
    - Highlight specific matching skills from the Bio.
    - Mention the portfolio/github if relevant.
    - Keep it under 250 words.
    - Format as a clean email body.
  `

  try {
    const result = await model.generateContent(prompt)
    const response = await result.response
    const text = response.text()
    
    return {
      content: text
    }
  } catch (error) {
    console.error('Gemini API Error:', error)
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to generate content'
    })
  }
})
