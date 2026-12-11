export type FaceShape = 'oval' | 'round' | 'square' | 'heart' | 'diamond' | 'oblong' | 'rectangle'

export const FACE_SHAPES: { id: FaceShape; label: string; note: string }[] = [
  { id: 'oval', label: 'Oval', note: 'Length is a little more than the width, with a softly curved jaw.' },
  { id: 'round', label: 'Round', note: 'Length and width are close, with soft curves and a rounded jaw.' },
  { id: 'square', label: 'Square', note: 'Forehead, cheekbones and jaw are close in width, with a defined jaw.' },
  { id: 'heart', label: 'Heart', note: 'The forehead is the widest part, and the chin is narrower.' },
  { id: 'diamond', label: 'Diamond', note: 'Cheekbones are the widest point, with a narrower forehead and chin.' },
  { id: 'oblong', label: 'Oblong', note: 'The face is clearly longer than it is wide.' },
  { id: 'rectangle', label: 'Rectangle', note: 'The face is long, with forehead and jaw close in width.' },
]

export type Length = 'above-shoulder' | 'chin' | 'neck' | 'shoulder' | 'mid-back' | 'waist' | 'hip' | 'thigh'
export type Thickness = 'micro' | 'small' | 'medium' | 'large' | 'jumbo'
export type Parting = 'middle' | 'centre' | 'side' | 'triangle' | 'square' | 'freestyle'
export type Finish = 'curly-ends' | 'straight-ends' | 'french-curl' | 'loose-curls' | 'beads' | 'cuffs' | 'rings' | 'accessories'
export type Styling = 'down' | 'high-ponytail' | 'low-ponytail' | 'half-up' | 'bun' | 'side-swept'
export type Occasion = 'everyday' | 'work' | 'wedding' | 'party' | 'festival' | 'photoshoot'
export type StyleTaste = 'natural' | 'bohemian' | 'sleek' | 'bold' | 'elegant' | 'playful'

export type Option<T extends string = string> = { id: T; label: string; note?: string }

export const LENGTHS: Option<Length>[] = [
  { id: 'above-shoulder', label: 'Above shoulder' },
  { id: 'chin', label: 'Chin length' },
  { id: 'neck', label: 'Neck length' },
  { id: 'shoulder', label: 'Shoulder length' },
  { id: 'mid-back', label: 'Mid-back' },
  { id: 'waist', label: 'Waist length' },
  { id: 'hip', label: 'Hip length' },
  { id: 'thigh', label: 'Thigh length' },
]

export const THICKNESSES: Option<Thickness>[] = [
  { id: 'micro', label: 'Micro', note: 'Very fine, many small braids' },
  { id: 'small', label: 'Small' },
  { id: 'medium', label: 'Medium' },
  { id: 'large', label: 'Large' },
  { id: 'jumbo', label: 'Jumbo', note: 'Few, big braids' },
]

export const PARTINGS: Option<Parting>[] = [
  { id: 'middle', label: 'Middle part' },
  { id: 'centre', label: 'Centre part' },
  { id: 'side', label: 'Side part' },
  { id: 'triangle', label: 'Triangle parts' },
  { id: 'square', label: 'Square parts' },
  { id: 'freestyle', label: 'Freestyle parts' },
]

export const FINISHES: Option<Finish>[] = [
  { id: 'straight-ends', label: 'Straight ends' },
  { id: 'curly-ends', label: 'Curly ends' },
  { id: 'french-curl', label: 'French curl ends' },
  { id: 'loose-curls', label: 'Loose curls throughout' },
  { id: 'beads', label: 'Beads' },
  { id: 'cuffs', label: 'Cuffs' },
  { id: 'rings', label: 'Rings' },
  { id: 'accessories', label: 'Decorative accessories' },
]

export const STYLINGS: Option<Styling>[] = [
  { id: 'down', label: 'Worn down' },
  { id: 'high-ponytail', label: 'High ponytail' },
  { id: 'low-ponytail', label: 'Low ponytail' },
  { id: 'half-up', label: 'Half-up, half-down' },
  { id: 'bun', label: 'Braided bun' },
  { id: 'side-swept', label: 'Side-swept' },
]

export const OCCASIONS: Option<Occasion>[] = [
  { id: 'everyday', label: 'Everyday' },
  { id: 'work', label: 'Work' },
  { id: 'wedding', label: 'Wedding' },
  { id: 'party', label: 'Party' },
  { id: 'festival', label: 'Festival' },
  { id: 'photoshoot', label: 'Photoshoot' },
]

export const STYLE_TASTES: Option<StyleTaste>[] = [
  { id: 'natural', label: 'Natural looking' },
  { id: 'bohemian', label: 'Bohemian' },
  { id: 'sleek', label: 'Sleek and neat' },
  { id: 'bold', label: 'Bold' },
  { id: 'elegant', label: 'Elegant' },
  { id: 'playful', label: 'Playful' },
]

export type BraidColor = {
  code: string
  name: string
  hex: string
  family: 'natural' | 'warm' | 'bright' | 'vivid'
}

export const BRAID_COLORS: BraidColor[] = [
  { code: '1B', name: 'Natural black', hex: '#1d1815', family: 'natural' },
  { code: '1', name: 'Jet black', hex: '#0d0b0a', family: 'natural' },
  { code: '2', name: 'Dark brown', hex: '#2f2119', family: 'natural' },
  { code: '4', name: 'Medium brown', hex: '#4a3024', family: 'natural' },
  { code: '6', name: 'Chestnut brown', hex: '#5c3a28', family: 'natural' },
  { code: '8', name: 'Light chestnut', hex: '#68452f', family: 'natural' },
  { code: '30', name: 'Auburn brown', hex: '#6d3a24', family: 'warm' },
  { code: '33', name: 'Dark auburn', hex: '#7a3a2b', family: 'warm' },
  { code: '350', name: 'Ginger', hex: '#a1521f', family: 'warm' },
  { code: '35', name: 'Rich copper', hex: '#95431f', family: 'warm' },
  { code: '27', name: 'Honey blonde', hex: '#c08a3e', family: 'bright' },
  { code: '613', name: 'Light blonde', hex: '#e4cda1', family: 'bright' },
  { code: '900', name: 'Platinum blonde', hex: '#eedfc4', family: 'bright' },
  { code: '22', name: 'Golden blonde', hex: '#d3a75c', family: 'bright' },
  { code: '99J', name: 'Burgundy', hex: '#5a1a25', family: 'vivid' },
  { code: '530', name: 'Deep burgundy', hex: '#45101a', family: 'vivid' },
  { code: 'BURG', name: 'Bright burgundy', hex: '#7a1c2c', family: 'vivid' },
  { code: 'RED', name: 'Cherry red', hex: '#8f1f24', family: 'vivid' },
  { code: 'T1B/27', name: 'Black to honey ombre', hex: '#8d6329', family: 'bright' },
  { code: 'T1B/30', name: 'Black to auburn ombre', hex: '#4c2a1c', family: 'warm' },
  { code: 'T1B/99J', name: 'Black to burgundy ombre', hex: '#3d1520', family: 'vivid' },
  { code: 'T4/27', name: 'Brown to honey ombre', hex: '#8a6031', family: 'bright' },
  { code: 'T1B/613', name: 'Black to blonde ombre', hex: '#7c6a4f', family: 'bright' },
  { code: 'T30/27', name: 'Auburn to honey blend', hex: '#9a6229', family: 'warm' },
  { code: 'P1B/99J', name: 'Black with burgundy highlights', hex: '#3a1b22', family: 'vivid' },
  { code: 'SMOKE', name: 'Smokey grey', hex: '#575150', family: 'vivid' },
  { code: 'ASH', name: 'Ash brown', hex: '#6a5b4f', family: 'natural' },
  { code: 'SAND', name: 'Sandy blonde', hex: '#cbb28a', family: 'bright' },
  { code: 'COPPER', name: 'Bright copper', hex: '#b25a25', family: 'warm' },
  { code: 'PLUM', name: 'Plum', hex: '#4b2033', family: 'vivid' },
]

export type ColorMode = 'single' | 'ombre' | 'highlights' | 'blend' | 'two-tone' | 'three-tone'

export const COLOR_MODES: Option<ColorMode>[] = [
  { id: 'single', label: 'Full colour' },
  { id: 'ombre', label: 'Ombre' },
  { id: 'highlights', label: 'Highlights' },
  { id: 'blend', label: 'Colour blending' },
  { id: 'two-tone', label: 'Two-tone braids' },
  { id: 'three-tone', label: 'Three-tone braids' },
]

export type ColorCombo = { id: string; name: string; codes: string[]; mode: ColorMode }

export const COLOR_COMBOS: ColorCombo[] = [
  { id: 'black-burgundy', name: 'Black and burgundy', codes: ['1B', '99J'], mode: 'two-tone' },
  { id: 'black-honey', name: 'Black and honey blonde', codes: ['1B', '27'], mode: 'two-tone' },
  { id: 'black-ginger', name: 'Black and ginger', codes: ['1B', '350'], mode: 'two-tone' },
  { id: 'brown-blonde', name: 'Brown and blonde', codes: ['4', '27'], mode: 'blend' },
  { id: 'burgundy-ombre', name: 'Burgundy and black ombre', codes: ['1B', '99J'], mode: 'ombre' },
  { id: 'ginger-auburn', name: 'Ginger and auburn', codes: ['350', '33'], mode: 'three-tone' },
  { id: 'multi', name: 'Multiple-colour braids', codes: ['1B', '27', '99J'], mode: 'three-tone' },
  { id: 'natural-blend', name: 'Natural black and brown', codes: ['1B', '4'], mode: 'blend' },
  { id: 'blonde-ombre', name: 'Black and blonde ombre', codes: ['1B', '613'], mode: 'ombre' },
  { id: 'red-violet', name: 'Burgundy with highlights', codes: ['1B', '530'], mode: 'highlights' },
]
