import { GoogleGenerativeAI } from '@google/generative-ai'

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY as string | undefined

let genAI: GoogleGenerativeAI | null = null

function getClient(): GoogleGenerativeAI {
  if (!API_KEY) throw new Error('VITE_GEMINI_API_KEY is not set in .env')
  if (!genAI) genAI = new GoogleGenerativeAI(API_KEY)
  return genAI
}

/**
 * "Explain with AI" — generates a plain-language explanation
 * of an insurance claim step for a non-technical user.
 */
export async function explainStep(stepTitle: string, stepData: Record<string, unknown>): Promise<string> {
  const client = getClient()
  const model = client.getGenerativeModel({ model: 'gemini-2.0-flash' })

  const prompt = `You are a helpful insurance assistant. A customer is viewing their insurance claim dashboard and wants to understand the following step.

Step: "${stepTitle}"
Step data: ${JSON.stringify(stepData, null, 2)}

Explain this step in 2–3 short, simple sentences that a non-technical person can understand. Use plain language, avoid jargon. If the step requires action from the user, mention it clearly. End with one sentence about what happens next. Do NOT use markdown formatting.`

  const result = await model.generateContent(prompt)
  const text = result.response.text()
  return text.trim() || 'Unable to generate explanation.'
}

/**
 * "AI Document Analyzer" — validates an uploaded file
 * by analyzing its name and optional image contents.
 */
export async function analyzeDocument(
  fileName: string,
  fileBase64?: string,
  fileMimeType?: string
): Promise<{ valid: boolean; message: string }> {
  const client = getClient()
  const model = client.getGenerativeModel({ model: 'gemini-2.0-flash' })

  const textPrompt = `You are an AI document validator for an insurance company. The customer needs to upload an "Occupational Certificate" (a document proving their employment status and professional category).

The customer uploaded a file named: "${fileName}"

${fileBase64 ? 'The file content is also provided as an image. Analyze both the file name and the actual document content.' : 'Only the file name is available for analysis.'}

Determine if this appears to be a valid occupational certificate. Consider:
1. Does the file name suggest it's a certificate or official document?
2. ${fileBase64 ? 'Does the document content look like a legitimate certificate?' : 'Based only on the file name, is it plausible?'}

Respond in exactly this JSON format (no markdown, no code blocks):
{"valid": true/false, "message": "Your assessment in 1-2 sentences"}`

  const parts: Array<{ text: string } | { inlineData: { data: string; mimeType: string } }> = [
    { text: textPrompt },
  ]

  // If we have file content (image), add it as inline data for multimodal analysis
  if (fileBase64 && fileMimeType && fileMimeType.startsWith('image/')) {
    parts.push({
      inlineData: {
        data: fileBase64,
        mimeType: fileMimeType,
      },
    })
  }

  const result = await model.generateContent(parts)
  const text = result.response.text().trim()

  try {
    const cleaned = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim()
    const parsed = JSON.parse(cleaned) as { valid: boolean; message: string }
    return { valid: !!parsed.valid, message: parsed.message || 'Analysis complete.' }
  } catch {
    // Fallback: treat any response as valid with the raw text
    return { valid: true, message: text || 'Document analyzed.' }
  }
}

/**
 * Check if the Gemini API key is configured.
 */
export function isGeminiConfigured(): boolean {
  return !!API_KEY
}
