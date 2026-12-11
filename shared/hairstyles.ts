import type {
  FaceShape,
  Finish,
  Length,
  Occasion,
  Parting,
  StyleTaste,
  Styling,
  Thickness,
} from './options.ts'

export type Hairstyle = {
  id: string
  name: string
  category: string
  categoryLabel: string
  description: string
  image: string
  lengths: Length[]
  thicknesses: Thickness[]
  colors: string[]
  installTime: string
  maintenance: string
  faceShapes: FaceShape[]
  partings: Parting[]
  finishes: Finish[]
  stylings: Styling[]
  occasions: Occasion[]
  tastes: StyleTaste[]
  tags: string[]
}

export type Category = {
  id: string
  name: string
  image: string
  blurb: string
}

export const CATEGORIES: Category[] = [
  {
    id: 'knotless',
    name: 'Knotless braids',
    image: '/images/knotless.jpg',
    blurb: 'Soft roots, no knots. The lightest feel of all braid styles.',
  },
  {
    id: 'box',
    name: 'Box braids',
    image: '/images/boxbraids.jpg',
    blurb: 'The classic square-parted braid, from micro to jumbo.',
  },
  {
    id: 'cornrows',
    name: 'Cornrows and stitch braids',
    image: '/images/cornrows.jpg',
    blurb: 'Braids close to the scalp, with clean partings and patterns.',
  },
  {
    id: 'boho',
    name: 'Bohemian and goddess',
    image: '/images/boho.jpg',
    blurb: 'Soft curls woven through braids for an undone finish.',
  },
  {
    id: 'twists',
    name: 'Twist styles',
    image: '/images/twists.jpg',
    blurb: 'Two-strand twists with a smooth, rope-like texture.',
  },
  {
    id: 'other',
    name: 'More braided styles',
    image: '/images/ponytail.jpg',
    blurb: 'Ponytails, buns, updos, micro braids and more.',
  },
]

const ALL_LONG: Length[] = ['shoulder', 'mid-back', 'waist', 'hip']
const ALL_LENGTHS: Length[] = ['above-shoulder', 'chin', 'neck', 'shoulder', 'mid-back', 'waist', 'hip', 'thigh']
const MED_LARGE: Thickness[] = ['small', 'medium', 'large']

const NATURAL_COLORS = ['1B', '1', '2', '4', '30']
const WARM_COLORS = ['1B', '2', '4', '27', '30', '33', '350']

type Opt = Partial<
  Pick<
    Hairstyle,
    | 'lengths'
    | 'thicknesses'
    | 'colors'
    | 'installTime'
    | 'maintenance'
    | 'faceShapes'
    | 'partings'
    | 'finishes'
    | 'stylings'
    | 'occasions'
    | 'tastes'
    | 'tags'
    | 'description'
  >
>

function h(
  id: string,
  name: string,
  category: string,
  categoryLabel: string,
  image: string,
  description: string,
  o: Opt = {},
): Hairstyle {
  return {
    id,
    name,
    category,
    categoryLabel,
    image,
    description: o.description ?? description,
    lengths: o.lengths ?? ALL_LONG,
    thicknesses: o.thicknesses ?? MED_LARGE,
    colors: o.colors ?? NATURAL_COLORS,
    installTime: o.installTime ?? '3–5 hours',
    maintenance: o.maintenance ?? 'Refresh the edges every 2–3 weeks. Keep braids moisturised at night.',
    faceShapes: o.faceShapes ?? ['oval', 'round', 'square', 'heart', 'diamond', 'oblong', 'rectangle'],
    partings: o.partings ?? ['middle', 'side', 'triangle', 'square', 'freestyle'],
    finishes: o.finishes ?? ['straight-ends', 'curly-ends', 'beads', 'cuffs'],
    stylings: o.stylings ?? ['down', 'high-ponytail', 'half-up', 'bun'],
    occasions: o.occasions ?? ['everyday', 'work'],
    tastes: o.tastes ?? ['natural', 'sleek'],
    tags: o.tags ?? [],
  }
}

export const HAIRSTYLES: Hairstyle[] = [
  // A. Knotless
  h('small-knotless', 'Small knotless braids', 'knotless', 'Knotless braids', '/images/knotless.jpg',
    'Fine knotless braids with a flat, soft root. A neat everyday look that moves easily.',
    { thicknesses: ['small'], lengths: ['chin', 'neck', 'shoulder', 'mid-back', 'waist'], installTime: '5–7 hours', tags: ['everyday', 'neat'] }),
  h('medium-knotless', 'Medium knotless braids', 'knotless', 'Knotless braids', '/images/knotless.jpg',
    'The most requested knotless size. Balanced volume, comfortable weight and a natural root.',
    { thicknesses: ['medium'], tags: ['everyday', 'most-loved'], faceShapes: ['oval', 'round', 'square', 'heart', 'diamond', 'oblong', 'rectangle'] }),
  h('jumbo-knotless', 'Jumbo knotless braids', 'knotless', 'Knotless braids', '/images/knotless.jpg',
    'Large, bold knotless braids with plenty of volume. Quick to install and easy to style.',
    { thicknesses: ['large', 'jumbo'], lengths: ['chin', 'neck', 'shoulder', 'mid-back'], installTime: '2–3 hours', tastes: ['bold', 'playful'], occasions: ['everyday', 'party'] }),
  h('bohemian-knotless', 'Bohemian knotless braids', 'knotless', 'Knotless braids', '/images/boho.jpg',
    'Knotless braids with curly strands left loose through the length for a soft, textured finish.',
    { finishes: ['loose-curls', 'curly-ends'], tastes: ['bohemian', 'elegant'], occasions: ['everyday', 'wedding', 'photoshoot'], tags: ['boho'] }),
  h('goddess-knotless', 'Goddess knotless braids', 'knotless', 'Knotless braids', '/images/boho.jpg',
    'Larger knotless braids with waves and curls woven in. Romantic and full.',
    { thicknesses: ['medium', 'large'], tastes: ['bohemian', 'elegant'], occasions: ['wedding', 'party', 'photoshoot'], tags: ['boho'] }),
  h('triangle-knotless', 'Triangle-part knotless braids', 'knotless', 'Knotless braids', '/images/knotless.jpg',
    'Braids set in triangle sections so each one falls fuller at the root.',
    { partings: ['triangle'], thicknesses: ['small', 'medium'], tags: ['parts'] }),
  h('waist-knotless', 'Waist-length knotless braids', 'knotless', 'Knotless braids', '/images/knotless.jpg',
    'Long knotless braids that reach the waist. Light enough to wear all day.',
    { lengths: ['waist', 'hip'], tastes: ['elegant', 'bold'], occasions: ['wedding', 'photoshoot', 'everyday'] }),
  h('bob-knotless', 'Bob knotless braids', 'knotless', 'Knotless braids', '/images/knotless.jpg',
    'A chin or neck-length knotless bob. Neat lines with a soft round shape.',
    { lengths: ['chin', 'neck'], thicknesses: ['small', 'medium'], installTime: '3–4 hours', tastes: ['sleek', 'natural'], tags: ['short'] }),
  h('layered-knotless', 'Layered knotless braids', 'knotless', 'Knotless braids', '/images/knotless.jpg',
    'Knotless braids cut in soft layers so the style has movement and shape.',
    { thicknesses: ['small', 'medium'], tastes: ['elegant'], occasions: ['wedding', 'photoshoot'] }),

  // B. Box braids
  h('classic-box', 'Classic box braids', 'box', 'Box braids', '/images/boxbraids.jpg',
    'The original protective braid, parted in squares with a soft knot at the root.',
    { thicknesses: ['small', 'medium'], lengths: ALL_LONG, tags: ['classic', 'protective'] }),
  h('small-box', 'Small box braids', 'box', 'Box braids', '/images/boxbraids.jpg',
    'Fine box braids with many neat sections. Long lasting and easy to put up.',
    { thicknesses: ['small'], installTime: '6–8 hours', lengths: ['shoulder', 'mid-back', 'waist'] }),
  h('medium-box', 'Medium box braids', 'box', 'Box braids', '/images/boxbraids.jpg',
    'Medium box braids: a good balance of volume, weight and install time.',
    { thicknesses: ['medium'] }),
  h('jumbo-box', 'Jumbo box braids', 'box', 'Box braids', '/images/boxbraids.jpg',
    'Large box braids with strong shape and quick install. A statement style.',
    { thicknesses: ['large', 'jumbo'], lengths: ['chin', 'neck', 'shoulder', 'mid-back'], installTime: '2–3 hours', tastes: ['bold'], occasions: ['party', 'everyday'] }),
  h('bob-box', 'Bob box braids', 'box', 'Box braids', '/images/boxbraids.jpg',
    'Box braids cut to a bob, falling between the chin and the shoulder.',
    { lengths: ['chin', 'neck'], thicknesses: ['small', 'medium'], tastes: ['sleek'], tags: ['short'] }),
  h('boho-box', 'Bohemian box braids', 'box', 'Box braids', '/images/boho.jpg',
    'Box braids with loose curls added for a softer, bohemian look.',
    { finishes: ['loose-curls', 'curly-ends'], tastes: ['bohemian'], occasions: ['everyday', 'wedding'], tags: ['boho'] }),
  h('coloured-box', 'Coloured box braids', 'box', 'Box braids', '/images/colour.jpg',
    'Box braids in honey, ginger, burgundy or a two-tone blend.',
    { colors: ['1B', '27', '30', '350', '99J', '613', 'T1B/27', 'T1B/30'], tastes: ['bold', 'playful'], occasions: ['party', 'festival', 'photoshoot'] }),
  h('waist-box', 'Waist-length box braids', 'box', 'Box braids', '/images/boxbraids.jpg',
    'Long box braids that reach the waist, with a neat square part.',
    { lengths: ['waist', 'hip'], thicknesses: ['small', 'medium'], tastes: ['elegant', 'bold'] }),

  // C. Cornrows
  h('straight-back', 'Straight-back cornrows', 'cornrows', 'Cornrows', '/images/cornrows.jpg',
    'Cornrows braided straight back from the hairline. Clean, simple and long lasting.',
    { lengths: ['shoulder', 'mid-back'], thicknesses: ['small', 'medium'], partings: ['middle', 'side'], stylings: ['down', 'low-ponytail', 'bun'], finishes: ['straight-ends', 'beads'], installTime: '2–3 hours', maintenance: 'Tie with a silk scarf at night. Refresh every 3–4 weeks.', tastes: ['sleek', 'natural'] }),
  h('stitch-braids', 'Stitch braids', 'cornrows', 'Cornrows', '/images/cornrows.jpg',
    'Cornrows with fine, stitched lines between each row. Very neat finish.',
    { lengths: ['shoulder', 'mid-back', 'waist'], partings: ['middle', 'side'], installTime: '2–4 hours', occasions: ['work', 'wedding'], tastes: ['sleek', 'elegant'] }),
  h('feed-in-cornrows', 'Feed-in cornrows', 'cornrows', 'Cornrows', '/images/cornrows.jpg',
    'Braids that start fine at the hairline and feed in more hair for a fuller length.',
    { lengths: ALL_LONG, thicknesses: ['small', 'medium'], partings: ['middle', 'side'], tags: ['feed-in'] }),
  h('lemonade', 'Lemonade braids', 'cornrows', 'Cornrows', '/images/cornrows.jpg',
    'Side-swept feed-in braids that curve across the head, often with a middle part.',
    { partings: ['side', 'middle'], stylings: ['side-swept', 'high-ponytail'], lengths: ['shoulder', 'mid-back', 'waist', 'hip'], occasions: ['party', 'wedding', 'photoshoot'], tastes: ['bold', 'elegant'] }),
  h('ghana-weaving', 'Ghana weaving', 'cornrows', 'Cornrows', '/images/cornrows.jpg',
    'Ghana weaving: close cornrows that end in short, straight or flared tips.',
    { lengths: ['neck', 'shoulder'], partings: ['middle', 'side', 'freestyle'], finishes: ['straight-ends', 'curly-ends'], installTime: '2–3 hours', tastes: ['sleek', 'bold'], occasions: ['everyday', 'work', 'wedding'] }),
  h('tribal-braids', 'Tribal braids', 'cornrows', 'Cornrows', '/images/cornrows.jpg',
    'Braids with mixed patterns and sections, often with a bold middle part.',
    { partings: ['middle', 'side', 'freestyle'], lengths: ['shoulder', 'mid-back', 'waist'], tastes: ['bold', 'playful'], occasions: ['festival', 'party', 'photoshoot'] }),
  h('fulani', 'Fulani braids', 'cornrows', 'Cornrows', '/images/cornrows.jpg',
    'Fulani braids: a centre cornrow with braids falling loose at the sides, finished with beads or cuffs.',
    { partings: ['middle', 'centre'], finishes: ['beads', 'cuffs', 'curly-ends'], lengths: ['shoulder', 'mid-back', 'waist'], tastes: ['elegant', 'natural'], occasions: ['wedding', 'everyday', 'photoshoot'] }),
  h('zigzag-cornrows', 'Zigzag cornrows', 'cornrows', 'Cornrows', '/images/cornrows.jpg',
    'Cornrows braided in a zigzag pattern across the scalp.',
    { lengths: ['shoulder', 'mid-back'], partings: ['freestyle'], tastes: ['bold', 'playful'], occasions: ['festival', 'party'] }),
  h('curved-cornrows', 'Curved-pattern cornrows', 'cornrows', 'Cornrows', '/images/cornrows.jpg',
    'Cornrows that follow curved lines over the head for a flowing pattern.',
    { lengths: ['shoulder', 'mid-back'], partings: ['freestyle', 'side'], tastes: ['elegant', 'playful'] }),
  h('geometric-cornrows', 'Geometric cornrows', 'cornrows', 'Cornrows', '/images/cornrows.jpg',
    'Cornrows in sharp geometric blocks and angles. A graphic, modern look.',
    { partings: ['freestyle'], tastes: ['bold'], occasions: ['photoshoot', 'festival', 'party'] }),
  h('feed-in-ponytail', 'Feed-in ponytail braids', 'cornrows', 'Cornrows', '/images/ponytail.jpg',
    'Cornrows that feed into one long, elegant braided ponytail.',
    { lengths: ['shoulder', 'mid-back', 'waist'], stylings: ['high-ponytail', 'low-ponytail'], partings: ['middle', 'side'], installTime: '2–3 hours', occasions: ['wedding', 'work', 'party'], tastes: ['sleek', 'elegant'] }),

  // D. Bohemian and goddess
  h('boho-knotless-dup', 'Boho knotless with curls', 'boho', 'Bohemian and goddess', '/images/boho.jpg',
    'Knotless braids with brushed-out curls left loose along the length.',
    { finishes: ['loose-curls', 'curly-ends'], lengths: ['shoulder', 'mid-back', 'waist'], tastes: ['bohemian'], occasions: ['wedding', 'everyday'] }),
  h('goddess-braids', 'Goddess braids', 'boho', 'Bohemian and goddess', '/images/boho.jpg',
    'Large, soft braids that sit close to the head with a regal shape.',
    { thicknesses: ['medium', 'large'], lengths: ['chin', 'neck', 'shoulder', 'mid-back'], stylings: ['bun', 'half-up', 'down'], finishes: ['curly-ends', 'loose-curls'], tastes: ['elegant'], occasions: ['wedding', 'party'] }),
  h('boho-braids', 'Boho box braids', 'boho', 'Bohemian and goddess', '/images/boho.jpg',
    'Box braids with wavy strands woven through for a relaxed, textured look.',
    { finishes: ['loose-curls'], lengths: ['shoulder', 'mid-back', 'waist'], tastes: ['bohemian', 'natural'] }),
  h('bohemian-twists', 'Bohemian twists', 'boho', 'Bohemian and goddess', '/images/boho.jpg',
    'Two-strand twists with loose curl ends and a soft, romantic finish.',
    { finishes: ['loose-curls', 'curly-ends'], lengths: ['shoulder', 'mid-back'], tastes: ['bohemian'], occasions: ['everyday', 'wedding'] }),
  h('curly-goddess', 'Curly goddess braids', 'boho', 'Bohemian and goddess', '/images/boho.jpg',
    'Goddess braids with full curls from root to tip.',
    { finishes: ['loose-curls', 'curly-ends'], thicknesses: ['medium', 'large'], lengths: ['shoulder', 'mid-back', 'waist'], occasions: ['wedding', 'photoshoot', 'party'], tastes: ['bold', 'bohemian'] }),
  h('boho-french-curl', 'Boho French curl braids', 'boho', 'Bohemian and goddess', '/images/boho.jpg',
    'Box braids finished with soft French curls at the ends, plus loose curls through the length.',
    { finishes: ['french-curl', 'loose-curls'], lengths: ['waist', 'hip', 'mid-back'], tastes: ['elegant', 'bohemian'], occasions: ['wedding', 'photoshoot', 'party'], tags: ['french-curl'] }),

  // E. Twists
  h('senegalese-twists', 'Senegalese twists', 'twists', 'Twist styles', '/images/twists.jpg',
    'Smooth, glossy two-strand twists with a rope-like finish.',
    { lengths: ['shoulder', 'mid-back', 'waist'], thicknesses: ['small', 'medium'], installTime: '4–6 hours', tastes: ['sleek', 'elegant'], occasions: ['work', 'wedding', 'everyday'] }),
  h('passion-twists', 'Passion twists', 'twists', 'Twist styles', '/images/twists.jpg',
    'Soft, curly twists with a light, bouncy texture.',
    { finishes: ['curly-ends', 'loose-curls'], lengths: ['shoulder', 'mid-back', 'waist'], thicknesses: ['small', 'medium'], tastes: ['bohemian', 'playful'], occasions: ['everyday', 'festival'] }),
  h('marley-twists', 'Marley twists', 'twists', 'Twist styles', '/images/twists.jpg',
    'Fuller twists with a textured, matte finish. A soft protective style.',
    { lengths: ['shoulder', 'mid-back'], thicknesses: ['medium', 'large'], tastes: ['natural'], occasions: ['everyday', 'work'] }),
  h('havana-twists', 'Havana twists', 'twists', 'Twist styles', '/images/twists.jpg',
    'Chunky two-strand twists with a smooth, neat finish.',
    { thicknesses: ['large', 'medium'], lengths: ['neck', 'shoulder', 'mid-back'], installTime: '3–4 hours', tastes: ['bold', 'natural'] }),
  h('spring-twists', 'Spring twists', 'twists', 'Twist styles', '/images/twists.jpg',
    'Springy, coiled twists with lots of movement and bounce.',
    { finishes: ['curly-ends'], lengths: ['neck', 'shoulder', 'mid-back'], thicknesses: ['small', 'medium'], tastes: ['playful'], occasions: ['festival', 'party', 'everyday'] }),
  h('nubian-twists', 'Nubian twists', 'twists', 'Twist styles', '/images/twists.jpg',
    'Textured twists with a coiled, rope texture that holds its shape.',
    { lengths: ['shoulder', 'mid-back'], thicknesses: ['small', 'medium'], tastes: ['natural'], occasions: ['work', 'everyday'] }),
  h('kinky-twists', 'Kinky twists', 'twists', 'Twist styles', '/images/twists.jpg',
    'Twists with a kinky, natural texture and tapered ends.',
    { lengths: ['neck', 'shoulder', 'mid-back'], thicknesses: ['small', 'medium'], finishes: ['straight-ends', 'curly-ends'], tastes: ['natural'], occasions: ['everyday', 'work'] }),

  // F. Other
  h('french-curl-braids', 'French curl braids', 'other', 'More braided styles', '/images/boho.jpg',
    'Braids finished with soft, wide French curls at the ends.',
    { finishes: ['french-curl'], lengths: ['shoulder', 'mid-back', 'waist', 'hip'], thicknesses: ['small', 'medium'], tastes: ['elegant', 'bohemian'], occasions: ['wedding', 'photoshoot', 'party'] }),
  h('butterfly-braids', 'Butterfly braids', 'other', 'More braided styles', '/images/boho.jpg',
    'Braids with curled ends that flare outward like wings, with loose curls through the length.',
    { finishes: ['curly-ends', 'loose-curls'], lengths: ['shoulder', 'mid-back', 'waist'], thicknesses: ['small', 'medium'], tastes: ['playful', 'bohemian'], occasions: ['party', 'festival', 'photoshoot'] }),
  h('micro-braids', 'Micro braids', 'other', 'More braided styles', '/images/boxbraids.jpg',
    'Very fine braids in many small sections. A long-wear protective style.',
    { thicknesses: ['micro'], lengths: ['shoulder', 'mid-back', 'waist'], installTime: '8–12 hours', maintenance: 'Wash gently with a spray bottle. Protect at night with a silk scarf.', tastes: ['natural', 'sleek'] }),
  h('tree-braids', 'Tree braids', 'other', 'More braided styles', '/images/knotless.jpg',
    'Cornrows at the root with loose hair left out between the braids.',
    { lengths: ['shoulder', 'mid-back'], thicknesses: ['small', 'medium'], finishes: ['straight-ends', 'curly-ends'], tastes: ['natural'], occasions: ['everyday', 'work'] }),
  h('crochet-braids', 'Crochet braids', 'other', 'More braided styles', '/images/twists.jpg',
    'Hair crocheted into cornrows for instant length and volume.',
    { thicknesses: ['small', 'medium'], lengths: ['neck', 'shoulder', 'mid-back'], installTime: '2–3 hours', tastes: ['natural', 'playful'] }),
  h('fulani-tribal', 'Fulani tribal braids', 'other', 'More braided styles', '/images/cornrows.jpg',
    'A centre row with side braids and decorative beads. Rooted in Fulani tradition.',
    { partings: ['middle', 'centre'], finishes: ['beads', 'cuffs'], lengths: ['shoulder', 'mid-back', 'waist'], tastes: ['elegant'], occasions: ['wedding', 'festival', 'photoshoot'] }),
  h('braided-ponytail', 'Braided ponytail', 'other', 'More braided styles', '/images/ponytail.jpg',
    'A sleek braided ponytail, high or low, with a smooth base.',
    { stylings: ['high-ponytail', 'low-ponytail'], lengths: ['shoulder', 'mid-back', 'waist'], partings: ['middle', 'side'], finishes: ['straight-ends', 'curly-ends', 'cuffs'], installTime: '2 hours', tastes: ['sleek', 'elegant'], occasions: ['work', 'wedding', 'party'] }),
  h('braided-bun', 'Braided bun', 'other', 'More braided styles', '/images/boho.jpg',
    'Braids gathered into a bun at the crown or nape.',
    { stylings: ['bun'], lengths: ['shoulder', 'mid-back'], partings: ['middle', 'side'], finishes: ['accessories', 'cuffs'], tastes: ['elegant'], occasions: ['wedding', 'work', 'photoshoot'] }),
  h('braided-updo', 'Braided updo', 'other', 'More braided styles', '/images/boho.jpg',
    'Braids pinned into a shaped updo, often with a few loose curls.',
    { stylings: ['bun', 'half-up'], lengths: ['shoulder', 'mid-back', 'waist'], finishes: ['accessories', 'loose-curls'], tastes: ['elegant'], occasions: ['wedding', 'party', 'photoshoot'] }),
  h('halo-braids', 'Halo braids', 'other', 'More braided styles', '/images/cornrows.jpg',
    'Braids wrapped around the head like a crown.',
    { stylings: ['side-swept', 'bun'], lengths: ['shoulder', 'mid-back'], partings: ['middle', 'side'], finishes: ['accessories'], tastes: ['elegant'], occasions: ['wedding', 'photoshoot'] }),
  h('feed-in-stitch-ponytail', 'Feed-in stitch ponytails', 'other', 'More braided styles', '/images/ponytail.jpg',
    'Fine stitch cornrows leading into a long feed-in ponytail.',
    { stylings: ['high-ponytail', 'low-ponytail'], lengths: ['mid-back', 'waist', 'hip'], partings: ['middle', 'side'], tastes: ['sleek', 'bold'], occasions: ['party', 'work', 'photoshoot'] }),
  h('braided-bob', 'Braided bob', 'other', 'More braided styles', '/images/boxbraids.jpg',
    'A short braided bob with a clean line and soft volume.',
    { lengths: ['chin', 'neck'], thicknesses: ['small', 'medium'], tastes: ['sleek', 'bold'], occasions: ['everyday', 'work', 'party'] }),
  h('knotless-updo', 'Knotless braided updo', 'other', 'More braided styles', '/images/boho.jpg',
    'Knotless braids styled up with a soft, romantic finish.',
    { stylings: ['bun', 'half-up'], lengths: ['shoulder', 'mid-back'], finishes: ['loose-curls', 'accessories'], tastes: ['elegant', 'bohemian'], occasions: ['wedding', 'party'] }),
]

export const HAIRSTYLE_MAP: Record<string, Hairstyle> = Object.fromEntries(
  HAIRSTYLES.map((s) => [s.id, s]),
)

export const DISCOVER_COLLECTIONS: { id: string; name: string; blurb: string; match: (s: Hairstyle) => boolean }[] = [
  { id: 'trending', name: 'Trending braids', blurb: 'What clients are asking for this season.', match: (s) => s.tags.includes('most-loved') || s.tags.includes('boho') || s.id.includes('butterfly') },
  { id: 'long', name: 'Long braids', blurb: 'Waist, hip and thigh length.', match: (s) => s.lengths.some((l) => ['waist', 'hip', 'thigh'].includes(l)) },
  { id: 'short', name: 'Short braids', blurb: 'Bobs, chin and neck length.', match: (s) => s.tags.includes('short') || s.lengths.includes('chin') },
  { id: 'coloured', name: 'Coloured braids', blurb: 'Honey, ginger, burgundy and ombre.', match: (s) => s.colors.some((c) => ['27', '613', '350', '99J'].includes(c)) },
  { id: 'natural', name: 'Natural-looking braids', blurb: 'Close to natural texture and shade.', match: (s) => s.tastes.includes('natural') },
  { id: 'bohemian', name: 'Bohemian hairstyles', blurb: 'Curls, texture and a soft finish.', match: (s) => s.tastes.includes('bohemian') },
  { id: 'protective', name: 'Protective styles', blurb: 'Low-tension styles that protect the ends.', match: (s) => s.tags.includes('protective') || s.tastes.includes('natural') || s.category === 'cornrows' },
  { id: 'elegant', name: 'Elegant hairstyles', blurb: 'Sleek lines for special days.', match: (s) => s.tastes.includes('elegant') },
  { id: 'everyday', name: 'Everyday hairstyles', blurb: 'Easy styles for the week.', match: (s) => s.occasions.includes('everyday') },
  { id: 'wedding', name: 'Wedding and occasion', blurb: 'For weddings, parties and photoshoots.', match: (s) => s.occasions.some((o) => ['wedding', 'party', 'photoshoot'].includes(o)) },
]
