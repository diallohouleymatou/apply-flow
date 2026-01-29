import nodemailer from 'nodemailer'
import { serverSupabaseClient } from '#supabase/server'
import { Buffer } from 'node:buffer'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const body = await readBody(event)
  const { to, subject, content, cvPath } = body

  if (!config.smtpHost || !config.smtpUser) {
    throw createError({
      statusCode: 500,
      statusMessage: 'SMTP not configured'
    })
  }

  // Fetch CV if provided
  let attachments = []
  if (cvPath) {
    const client = await serverSupabaseClient(event)
    const { data, error } = await client.storage.from('cv_documents').download(cvPath)
    
    if (error) {
      console.error('Error downloading CV:', error)
      // We proceed without attachment or throw? Let's warn but proceed or throw.
      // Throwing is safer so user knows.
      throw createError({ statusCode: 500, statusMessage: 'Failed to retrieve CV attachment' })
    }

    if (data) {
      const arrayBuffer = await data.arrayBuffer()
      const buffer = Buffer.from(arrayBuffer)
      attachments.push({
        filename: cvPath.split('/').pop() || 'cv.pdf',
        content: buffer
      })
    }
  }

  const transporter = nodemailer.createTransport({
    host: config.smtpHost,
    port: Number(config.smtpPort),
    secure: Number(config.smtpPort) === 465, // true for 465, false for other ports
    auth: {
      user: config.smtpUser,
      pass: config.smtpPass
    }
  })

  try {
    await transporter.sendMail({
      from: `"${config.smtpUser}" <${config.smtpUser}>`, // Should match auth user usually
      to,
      subject,
      text: content, // Plain text version
      html: content.replace(/\n/g, '<br>'), // Simple HTML version
      attachments
    })

    return { success: true }
  } catch (error) {
    console.error('SMTP Error:', error)
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to send email'
    })
  }
})
