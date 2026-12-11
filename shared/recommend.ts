import { HAIRSTYLES, type Hairstyle } from './hairstyles.ts'
import {
  FACE_SHAPES,
  LENGTHS,
  THICKNESSES,
  type FaceShape,
  type Finish,
  type Length,
  type Occasion,
  type Parting,
  type StyleTaste,
  type Styling,
  type Thickness,
} from './options.ts'

export type Prefs = {
  faceShape?: FaceShape | null
  lengths?: Length[]
  thicknesses?: Thickness[]
  colors?: string[]
  occasions?: Occasion[]
  tastes?: StyleTaste[]
}

export type Recommendation = {
  hairstyle: Hairstyle
  score: number
  color: string
  length: Length
  thickness: Thickness
  parting: Parting
  finish: Finish
  styling: Styling
  reasons: string[]
  alternatives: string[]
}

const SHAPE_GUIDE: Record<FaceShape, { quality: string; framing: string; feature: string; thin: number; full: number }> = {
  oval: {
    quality: 'Balanced proportions',
    framing: 'Most lengths and partings sit well, so you can follow your taste.',
    feature: 'Soft, even curves',
    thin: 0,
    full: 0,
  },
  round: {
    quality: 'Soft rounded lines',
    framing: 'Length past the jaw and a side part can add a little vertical line.',
    feature: 'Full cheeks and a soft jaw',
    thin: 1,
    full: -1,
  },
  square: {
    quality: 'A defined jaw line',
    framing: 'Soft curves, layers and a side part can soften the stronger angles.',
    feature: 'A clear jaw and even width',
    thin: 0,
    full: 1,
  },
  heart: {
    quality: 'A gently tapered chin',
    framing: 'Chin-to-shoulder lengths and a side part balance a wider forehead.',
    feature: 'A wider forehead with a narrow chin',
    thin: 0,
    full: 1,
  },
  diamond: {
    quality: 'Defined cheekbones',
    framing: 'Volume near the chin and a side part can balance the cheekbones.',
    feature: 'Wider cheekbones with a finer forehead',
    thin: 0,
    full: 1,
  },
  oblong: {
    quality: 'Long, elegant lines',
    framing: 'Width helps here: triangle parts, medium-to-large braids and chin-to-shoulder lengths.',
    feature: 'A longer face with soft edges',
    thin: -1,
    full: 1,
  },
  rectangle: {
    quality: 'Strong, straight lines',
    framing: 'Soft curls, layers and mid-lengths add width and softness.',
    feature: 'A longer face with an even jaw',
    thin: -1,
    full: 1,
  },
}

const NEIGHBOURS: Record<FaceShape, FaceShape[]> = {
  oval: [],
  round: ['heart', 'square'],
  square: ['rectangle', 'round'],
  heart: ['diamond', 'oval'],
  diamond: ['heart', 'oblong'],
  oblong: ['rectangle', 'oval'],
  rectangle: ['oblong', 'square'],
}

const LENGTH_ORDER: Length[] = LENGTHS.map((l) => l.id)
const THICKNESS_ORDER: Thickness[] = THICKNESSES.map((t) => t.id)

function closest<T>(order: T[], wanted: T[], available: T[], fallback: T): T {
  const ranked = wanted
    .filter((w) => available.includes(w))
    .sort((a, b) => order.indexOf(a) - order.indexOf(b))
  if (ranked.length) return ranked[0]
  const mid = available[Math.floor(available.length / 2)]
  return mid ?? fallback
}

function distance<T>(order: T[], a: T, b: T): number {
  return Math.abs(order.indexOf(a) - order.indexOf(b))
}

export function faceShapeGuidance(shape: FaceShape) {
  const guide = SHAPE_GUIDE[shape]
  const label = FACE_SHAPES.find((s) => s.id === shape)?.label ?? shape
  return { label, ...guide }
}

export function recommendBraids(prefs: Prefs, limit = 8): Recommendation[] {
  const face = prefs.faceShape ?? null
  const wantedLengths = prefs.lengths?.length ? prefs.lengths : []
  const wantedThickness = prefs.thicknesses?.length ? prefs.thicknesses : []
  const wantedColors = prefs.colors?.length ? prefs.colors : []
  const wantedOccasions = prefs.occasions ?? []
  const wantedTastes = prefs.tastes ?? []

  const scored = HAIRSTYLES.map((style) => {
    let score = 1
    const reasons: string[] = []

    // Face shape fit
    if (face) {
      const guide = SHAPE_GUIDE[face]
      if (style.faceShapes.includes(face)) {
        score += 4
        reasons.push(`${guide.quality} suits this shape and line.`)
      } else if (style.faceShapes.some((s) => NEIGHBOURS[face].includes(s))) {
        score += 1.5
        reasons.push('A related face shape often works well with this style too.')
      } else {
        score -= 0.5
      }
      if (face === 'round' || face === 'oblong' || face === 'rectangle') {
        if (style.lengths.some((l) => ['shoulder', 'mid-back', 'waist', 'hip'].includes(l))) score += 1
      }
      if (face === 'square' || face === 'diamond') {
        if (style.finishes.some((f) => ['loose-curls', 'curly-ends', 'french-curl'].includes(f))) score += 1
      }
      if (face === 'heart') {
        if (style.lengths.some((l) => ['chin', 'neck', 'shoulder'].includes(l))) score += 1
      }
    }

    // Length fit
    let length = closest(LENGTH_ORDER, wantedLengths, style.lengths, style.lengths[0])
    if (wantedLengths.length) {
      if (wantedLengths.includes(length)) {
        score += 3
      } else {
        const nearest = Math.min(...wantedLengths.map((w) => distance(LENGTH_ORDER, w, length)))
        score += Math.max(0, 2 - nearest)
      }
    }

    // Thickness fit
    const thickness = closest(THICKNESS_ORDER, wantedThickness, style.thicknesses, style.thicknesses[0])
    if (wantedThickness.length) {
      if (wantedThickness.includes(thickness)) score += 2.5
      else {
        const nearest = Math.min(...wantedThickness.map((w) => distance(THICKNESS_ORDER, w, thickness)))
        score += Math.max(0, 1.5 - nearest * 0.5)
      }
    }
    if (face) {
      const bias = SHAPE_GUIDE[face].full
      const idx = THICKNESS_ORDER.indexOf(thickness)
      if (bias > 0 && idx >= 2) score += 0.5
      if (bias < 0 && idx >= 2) score -= 0.3
    }

    // Taste fit
    const tasteHits = wantedTastes.filter((t) => style.tastes.includes(t)).length
    score += Math.min(3, tasteHits * 1.5)

    // Occasion fit
    const occasionHits = wantedOccasions.filter((o) => style.occasions.includes(o)).length
    score += Math.min(2, occasionHits)

    // Colour support
    const colorPool = wantedColors.filter((c) => style.colors.includes(c))
    const color = colorPool[0] ?? style.colors[0]
    if (wantedColors.length && colorPool.length) score += 1.5
    if (wantedColors.length && !colorPool.length) score -= 0.5

    if (style.tags.includes('most-loved')) score += 0.5

    return { style, score, length, thickness, color, reasons }
  })

  scored.sort((a, b) => b.score - a.score)

  return scored.slice(0, limit).map((entry) => {
    const { style } = entry
    const reasons = [...entry.reasons]

    const lengthLabel = LENGTHS.find((l) => l.id === entry.length)?.label ?? entry.length
    reasons.push(`A ${lengthLabel.toLowerCase()} length keeps the style easy to manage.`)

    if (entry.thickness === 'micro' || entry.thickness === 'small') {
      reasons.push('Fine braids give a neat, detailed finish.')
    } else if (entry.thickness === 'jumbo' || entry.thickness === 'large') {
      reasons.push('Larger sections bring softness and volume.')
    }

    const styleTaste = wantedTastes.find((t) => style.tastes.includes(t))
    if (styleTaste) reasons.push(`It matches your ${styleTaste} preference.`)
    if (wantedOccasions.length && style.occasions.some((o) => wantedOccasions.includes(o))) {
      reasons.push(`It works for ${wantedOccasions.filter((o) => style.occasions.includes(o)).join(' and ')}.`)
    }
    if (face) reasons.push(SHAPE_GUIDE[face].framing)

    return {
      hairstyle: style,
      score: Math.round(entry.score * 10) / 10,
      color: entry.color,
      length: entry.length,
      thickness: entry.thickness,
      parting: style.partings.includes('middle') ? 'middle' : style.partings[0],
      finish: style.finishes[0],
      styling: style.stylings[0],
      reasons: reasons.slice(0, 4),
      alternatives: style.stylings.filter((s) => s !== style.stylings[0]).slice(0, 2),
    }
  })
}
