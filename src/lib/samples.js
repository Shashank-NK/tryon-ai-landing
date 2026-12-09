// Real sample sets: the same person before, the garment on its own, and the try-on result.
// Files live in public/samples (web-sized JPGs); the originals are in sample-originals/ (not published).
// `pos` is the CSS object-position used when a square or landscape photo is cropped to a 3:4 frame.
const url = (f) => `${import.meta.env.BASE_URL}samples/${f}`

const raw = [
  ['shirt', 'Striped oxford shirt', 'Shirts', '50% 30%'],
  ['suit', 'Three-piece suit', 'Tailoring', '50% 25%'],
  ['knit', 'Cable-knit jumper', 'Knitwear', '50% 30%'],
  ['tropical', 'Tropical shirt set', 'Co-ords', '50% 30%'],
  ['navy', 'Navy suit', 'Tailoring', '45% 30%'],
  ['waistcoat', 'Waistcoat and trousers', 'Co-ords', '50% 25%'],
  ['gown', 'Ombré slip gown', 'Dresses', '50% 25%'],
  ['saree', 'Black sheer saree', 'Ethnic wear', '50% 30%'],
  ['hoodie', 'Graphic hoodie', 'Casual', '55% 35%'],
]

export const sets = raw.map(([key, name, category, pos]) => ({
  key, name, category, pos,
  before: url(`${key}-before.jpg`),
  garment: url(`${key}-garment.jpg`),
  after: url(`${key}-after.jpg`),
}))

export const set = Object.fromEntries(sets.map((s) => [s.key, s]))

// One garment, many models: each garment worn by the same three AI models.
export const modelSets = [
  ['slip', 'Rust slip dress'],
  ['trench', 'Camel trench'],
  ['knit', 'Sage knit cardigan'],
].map(([key, name], i) => ({
  key, name,
  garment: url(`models-${i + 1}-garment.jpg`),
  models: [1, 2, 3].map((k) => url(`models-${i + 1}-${k}.jpg`)),
}))
