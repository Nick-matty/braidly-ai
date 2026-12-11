import { FACE_SHAPES, type FaceShape } from '../shared/options.ts'

const BASE_URL = (process.env.AI_BASE_URL || 'https://api.openai.com/v1').replace(/\/$/, '')
const API_KEY = process.env.AI_API_KEY || process.env.OPENAI_API_KEY || ''
const VISION_MODEL = process.env.AI_VISION_MODEL || 'gpt-4o'
const IMAGE_MODEL = process.env.AI_IMAGE_MODEL || 'gpt-image-1'

export const SETUP_MESSAGE =
  'The AI service is not connected yet. Add AI_API_KEY (and optionally AI_BASE_URL, AI_VISION_MODEL, AI_IMAGE_MODEL) in Project settings → Secrets, then restart the app.'

export function aiStatus() {
  return {
    configured: Boolean(API_KEY),
    visionModel: VISION_MODEL,
    imageModel: IMAGE_MODEL,
    baseUrlHost: (() => {
      try {
        return new URL(BASE_URL).host
      } catch {
        return 'unknown'
      }
    })(),
  }
}

export class AiUnavailable extends Error {
  code: 'not_configured' | 'upstream'
  constructor(code: 'not_configured' | 'upstream', message: string) {
    super(message)
    this.code = code
  }
}

export type FaceAnalysisResult = {
  faceShape: FaceShape
  confidence: number
  summary: string
  observations: string[]
}

function normaliseShape(raw: string): FaceShape | null {
  const value = raw.toLowerCase().trim()
  if (value.includes('oblong') || value.includes('long')) return 'oblong'
  if (value.includes('rectangle') || value.includes('rectangular')) return 'rectangle'
  const direct = FACE_SHAPES.find((s) => s.id === value)
  return direct ? direct.id : null
}

function parseJson(text: string): any {
  const trimmed = text.trim().replace(/^```(?:json)?/i, '').replace(/```$/, '')
  try {
    return JSON.parse(trimmed)
  } catch {
    const start = trimmed.indexOf('{')
    const end = trimmed.lastIndexOf('}')
    if (start >= 0 && end > start) return JSON.parse(trimmed.slice(start, end + 1))
    throw new AiUnavailable('upstream', 'The AI reply could not be read. Try a clearer photograph.')
  }
}

async function callOpenAi(path: string, init: RequestInit) {
  if (!API_KEY) throw new AiUnavailable('not_configured', SETUP_MESSAGE)
  const res = await fetch(`${BASE_URL}${path}`, {
    ...init,
    headers: {
      ...(init.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      Authorization: `Bearer ${API_KEY}`,
      ...(init.headers as Record<string, string> | undefined),
    },
  })
  if (!res.ok) {
    const detail = await res.text().catch(() => '')
    throw new AiUnavailable(
      'upstream',
      `The AI service refused the request (${res.status}). ${detail.slice(0, 240)}`,
    )
  }
  return res
}

const ANALYSIS_PROMPT = `You estimate face shape from a single photo for a hairstyle recommendation tool.

Look at the visible proportions only: face length to width, forehead width, cheekbone width, jaw width and chin shape.
Do not comment on beauty, attractiveness, skin, age, ethnicity, health or identity. Do not identify the person.
Use neutral, kind, descriptive language. Face shape is an estimate, never a measurement.

Return only JSON in this exact shape:
{"faceShape":"oval|round|square|heart|diamond|oblong|rectangle","confidence":0.0-1.0,"summary":"two sentences, neutral and helpful","observations":["short observation 1","short observation 2","short observation 3"]}

Choose a single best match from the seven options. If the face is not clearly visible, set confidence below 0.35 and still give your best estimate.`

export async function analyseFace(dataUrl: string): Promise<FaceAnalysisResult> {
  const res = await callOpenAi('/chat/completions', {
    method: 'POST',
    body: JSON.stringify({
      model: VISION_MODEL,
      temperature: 0.2,
      max_tokens: 500,
      messages: [
        { role: 'system', content: 'You are a careful, respectful face-shape estimator for a hairstyle app.' },
        {
          role: 'user',
          content: [
            { type: 'text', text: ANALYSIS_PROMPT },
            { type: 'image_url', image_url: { url: dataUrl, detail: 'low' } },
          ],
        },
      ],
    }),
  })

  const payload: any = await res.json()
  const text = payload?.choices?.[0]?.message?.content
  if (!text || typeof text !== 'string') {
    throw new AiUnavailable('upstream', 'The AI service returned no analysis. Try again.')
  }
  const parsed = parseJson(text)
  const shape = normaliseShape(String(parsed.faceShape ?? ''))
  if (!shape) {
    throw new AiUnavailable('upstream', 'The AI reply did not include a face shape. Try another photo.')
  }
  const confidence = Number(parsed.confidence)
  const observations = Array.isArray(parsed.observations)
    ? parsed.observations.filter((o: unknown) => typeof o === 'string').slice(0, 4)
    : []
  return {
    faceShape: shape,
    confidence: Number.isFinite(confidence) ? Math.min(1, Math.max(0, confidence)) : 0.5,
    summary:
      typeof parsed.summary === 'string'
        ? parsed.summary
        : 'This is an estimate from the visible proportions in your photo. You can change it if it does not feel right.',
    observations,
  }
}

export type PreviewRequest = {
  dataUrl: string
  hairstylePrompt: string
  colorDescription: string
}

function toBase64(dataUrl: string): { base64: string; mime: string } {
  const match = /^data:(image\/[a-zA-Z+]+);base64,(.+)$/.exec(dataUrl)
  if (!match) throw new AiUnavailable('upstream', 'The photo must be a JPEG or PNG image.')
  return { mime: match[1], base64: match[2] }
}

export async function generatePreview(req: PreviewRequest): Promise<string> {
  const { base64, mime } = toBase64(req.dataUrl)
  const form = new FormData()
  form.append('model', IMAGE_MODEL)
  form.append('prompt', `Edit this portrait so the person wears ${req.hairstylePrompt}. Braid colour: ${req.colorDescription}. Replace only the hair. Keep the face, facial features, skin tone, expression, pose, body and background exactly as they are. Photorealistic salon photograph, soft natural light. Do not change or beautify the face.`)
  form.append('size', '1024x1024')
  form.append('n', '1')
  form.append('image', new Blob([Buffer.from(base64, 'base64')], { type: mime }), 'portrait.png')

  const res = await callOpenAi('/images/edits', { method: 'POST', body: form })
  const payload: any = await res.json()
  const item = payload?.data?.[0]
  if (item?.b64_json) return `data:image/png;base64,${item.b64_json}`
  if (item?.url) {
    const file = await fetch(item.url)
    if (!file.ok) throw new AiUnavailable('upstream', 'The preview image could not be downloaded.')
    const buffer = Buffer.from(await file.arrayBuffer())
    return `data:image/png;base64,${buffer.toString('base64')}`
  }
  throw new AiUnavailable('upstream', 'The AI service returned no preview image. Try again.')
}
