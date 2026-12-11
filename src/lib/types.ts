import type { BraidColor, FaceShape, Finish, Length, Occasion, Parting, StyleTaste, Styling, Thickness } from '@shared/options.ts'
import type { Hairstyle } from '@shared/hairstyles.ts'

export type { Hairstyle, BraidColor }

export type Analysis = {
  id: string
  faceShape: FaceShape
  confidence: number | null
  summary: string | null
  observations: string[]
  source: 'ai' | 'manual'
  hasPhoto: boolean
  photoUrl: string | null
  createdAt: string
}

export type SavedItem = { hairstyle_id: string; hairstyle: Hairstyle; created_at: string }

export type Board = { id: string; name: string; hairstyles: Hairstyle[] }

export type Preview = {
  id: string
  analysisId: string | null
  hairstyleId: string
  hairstyle: Hairstyle | null
  colors: string[]
  length: Length
  thickness: Thickness
  photoUrl: string | null
  createdAt: string
}

export type Preferences = {
  faceShape: FaceShape | null
  lengths: Length[]
  thicknesses: Thickness[]
  colors: string[]
  occasions: Occasion[]
  tastes: StyleTaste[]
  parting: Parting | null
  finish: Finish | null
  styling: Styling | null
}

export type MeResponse = {
  user: { id: string; email: string } | null
  profile?: { display_name: string; consent_at: string | null }
  preferences?: Preferences | null
  counts?: { saved: number; analyses: number; previews: number }
}

export type AiStatus = {
  configured: boolean
  visionModel: string
  imageModel: string
  baseUrlHost: string
}

export type CustomLook = {
  hairstyleId: string
  colors: string[]
  length: Length
  thickness: Thickness
  parting: Parting
  finish: Finish
  styling: Styling
}

export type ApiError = Error & { code?: string; status?: number }
