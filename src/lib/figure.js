// Illustrated stand-ins for try-on results.
// They are replaced by real generated images once the FASHN integration is live.
// Each function returns an SVG string built only from our own constants.

// a "model" changes who wears the clothes: skin tone, hair colour and hair style
export const models = [
  { skin: '#c99a7a', hair: '#2a1d17', style: 'long' },
  { skin: '#8d5a3b', hair: '#140d09', style: 'short' },
  { skin: '#efc9a8', hair: '#a8743f', style: 'bun' },
  { skin: '#5c3a25', hair: '#0d0806', style: 'bun' },
  { skin: '#e0b089', hair: '#3b2416', style: 'short' },
  { skin: '#b07a55', hair: '#5a3a24', style: 'long' },
]
const DEFAULT = models[0]

function hairBack(style, HAIR) {
  if (style !== 'long') return ''
  return `<path d="M116 86 Q112 132 124 154 L136 150 Q126 120 128 90 Z" fill="${HAIR}"/><path d="M184 86 Q188 132 176 154 L164 150 Q174 120 172 90 Z" fill="${HAIR}"/>`
}
function hairTop(style, HAIR) {
  if (style === 'short') return `<path d="M120 90 Q116 54 150 54 Q186 54 180 90 Q176 70 150 66 Q126 68 120 90 Z" fill="${HAIR}"/>`
  const top = `<path d="M118 94 Q114 52 150 52 Q188 52 182 96 Q178 70 150 68 Q126 70 118 94 Z" fill="${HAIR}"/>`
  return style === 'bun' ? `<circle cx="150" cy="48" r="15" fill="${HAIR}"/>` + top : top
}

export const garments = {
  trench: ['coat', '#c4976a', '#7a5532'],
  charcoal: ['coat', '#2f2f33', '#0c0c0e'],
  blazer: ['blazer', '#3a3f4a', '#14161b'],
  black: ['blazer', '#1d1d1f', '#000'],
  knit: ['knit', '#7d8f6a', '#3f4a33'],
  oat: ['knit', '#d9c7a7', '#8f7a57'],
  slip: ['dress', '#8e3b2f', '#4d1d16'],
  column: ['dress', '#1d1d1f', '#000'],
}

function garmentShape(k, c, d) {
  const hem = { coat: 404, blazer: 326, knit: 304, dress: 392 }[k]
  const dress = k === 'dress'
  let s = `<path d="M98 150 Q150 134 202 150 L${dress ? 206 : 220} ${dress ? 200 : 236} L206 240 L${k === 'coat' ? 212 : 204} ${hem} L${k === 'coat' ? 88 : 96} ${hem} L94 240 L${dress ? 94 : 80} ${dress ? 200 : 236} Z" fill="${c}"/>`
  s += `<path d="M150 150 L150 ${hem}" stroke="${d}" stroke-width="1.5" opacity=".5"/>`
  if (!dress) {
    s += `<path d="M100 152 Q80 200 82 322 L104 324 Q104 250 112 196 Z" fill="${c}"/><path d="M200 152 Q220 200 218 322 L196 324 Q196 250 188 196 Z" fill="${c}"/>`
    s += `<path d="M104 324 Q104 250 112 196 M196 324 Q196 250 188 196" stroke="${d}" stroke-width="2" fill="none" opacity=".55"/>`
  }
  if (k === 'coat' || k === 'blazer') s += `<path d="M132 148 L150 222 L168 148 L178 152 L156 238 L144 238 L122 152 Z" fill="${d}" opacity=".35"/>`
  if (k === 'coat') s += `<rect x="92" y="272" width="116" height="12" fill="${d}" opacity=".45"/><rect x="142" y="270" width="16" height="16" rx="2" fill="none" stroke="${d}" stroke-width="2"/>`
  if (k === 'blazer') s += `<circle cx="156" cy="262" r="3" fill="${d}"/><circle cx="156" cy="290" r="3" fill="${d}"/>`
  if (k === 'knit') {
    for (let y = 172; y < 300; y += 10) s += `<path d="M100 ${y} H200" stroke="${d}" opacity=".22"/>`
    s += `<rect x="94" y="292" width="112" height="12" fill="${d}" opacity=".3"/>`
  }
  if (dress) s += `<path d="M132 150 Q150 176 168 150" stroke="${d}" stroke-width="2" fill="none"/>`
  return s
}

export function figure(g, bg = '#e9e4dc', model = DEFAULT) {
  const { skin: SKIN, hair: HAIR, style } = model
  const garment = g ? garmentShape(...g) : ''
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400" preserveAspectRatio="xMidYMax slice" width="100%" height="100%" aria-hidden="true">
<rect width="300" height="400" fill="${bg}"/><ellipse cx="150" cy="396" rx="120" ry="10" fill="#000" opacity=".08"/>
<path d="M114 300 L110 400 L146 400 L150 322 L154 400 L190 400 L186 300 Z" fill="#46597a"/><path d="M150 322 L150 400" stroke="#33445f" stroke-width="2"/>
<path d="M100 150 Q150 136 200 150 L214 230 L196 236 L192 312 L108 312 L104 236 L86 230 Z" fill="#f1efea"/>
<path d="M88 228 Q80 280 92 330 L106 328 Q100 280 104 236 Z" fill="${SKIN}"/><path d="M212 228 Q220 280 208 330 L194 328 Q200 280 196 236 Z" fill="${SKIN}"/>
<rect x="138" y="112" width="24" height="36" rx="8" fill="${SKIN}"/>
${hairBack(style, HAIR)}
<ellipse cx="150" cy="92" rx="30" ry="36" fill="${SKIN}"/>
${hairTop(style, HAIR)}
<path d="M136 90 h9 M156 90 h9" stroke="${HAIR}" stroke-width="2" stroke-linecap="round" opacity=".7"/><path d="M144 110 Q150 114 156 110" stroke="#8a5a45" stroke-width="2" fill="none" stroke-linecap="round"/>
${garment}
<circle cx="97" cy="332" r="8" fill="${SKIN}"/><circle cx="203" cy="332" r="8" fill="${SKIN}"/></svg>`
}

export function flatlay(g, bg = '#f4f1ec') {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="100%" height="100%" aria-hidden="true"><rect width="120" height="120" fill="${bg}"/><g transform="translate(-30 -18) scale(.6)">${garmentShape(...g)}</g></svg>`
}

export const svgUrl = (svg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
