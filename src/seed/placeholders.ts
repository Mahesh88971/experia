import sharp from 'sharp'

/**
 * Generates clearly-labelled placeholder artwork in the Experia palette.
 * These stand in for real photography during development and are flagged
 * `isPlaceholder` in the Media library so they can be found and replaced.
 */
const PALETTES = [
  { bg: '#852B46', a: '#F4B942', b: '#F46D5B', c: '#18AFA5', ink: '#FFF8ED' },
  { bg: '#18AFA5', a: '#852B46', b: '#F4B942', c: '#FFF8ED', ink: '#28232A' },
  { bg: '#F46D5B', a: '#FFF8ED', b: '#852B46', c: '#F4B942', ink: '#28232A' },
  { bg: '#F4B942', a: '#852B46', b: '#18AFA5', c: '#F46D5B', ink: '#28232A' },
  { bg: '#A64D64', a: '#F9D5DF', b: '#F4B942', c: '#18AFA5', ink: '#FFF8ED' },
  { bg: '#28232A', a: '#F4B942', b: '#F46D5B', c: '#18AFA5', ink: '#FFF8ED' },
]

const esc = (s: string) => s.replace(/[<>&'"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' })[c]!)

type Motif = 'weave' | 'orbits' | 'arches' | 'waves' | 'dots'

export async function placeholderImage(label: string, seed: number, motif: Motif, w = 1600, h = 1200): Promise<Buffer> {
  const p = PALETTES[seed % PALETTES.length]
  let art = ''
  switch (motif) {
    case 'weave':
      for (let i = 0; i < 24; i++) {
        const x = i * (w / 24)
        const col = [p.a, p.b, p.c][i % 3]
        art += `<rect x="${x}" y="0" width="${(w / 24) * (i % 2 ? 0.25 : 0.12)}" height="${h}" fill="${col}" opacity="0.55"/>`
      }
      art += `<circle cx="${w * 0.68}" cy="${h * 0.42}" r="${h * 0.28}" fill="${p.a}"/>`
      art += `<circle cx="${w * 0.68}" cy="${h * 0.42}" r="${h * 0.16}" fill="${p.bg}"/>`
      break
    case 'orbits':
      art += `<circle cx="${w * 0.3}" cy="${h * 0.45}" r="${h * 0.38}" fill="none" stroke="${p.a}" stroke-width="40"/>`
      art += `<circle cx="${w * 0.62}" cy="${h * 0.55}" r="${h * 0.3}" fill="${p.b}" opacity="0.9"/>`
      art += `<circle cx="${w * 0.82}" cy="${h * 0.25}" r="${h * 0.09}" fill="${p.c}"/>`
      break
    case 'arches':
      for (let i = 0; i < 5; i++) {
        const cx = w * (0.15 + i * 0.18)
        const col = [p.a, p.b, p.c, p.a, p.b][i]
        art += `<path d="M ${cx - 110} ${h} L ${cx - 110} ${h * 0.45} A 110 110 0 0 1 ${cx + 110} ${h * 0.45} L ${cx + 110} ${h} Z" fill="${col}" opacity="${0.6 + (i % 2) * 0.3}"/>`
      }
      break
    case 'waves':
      for (let i = 0; i < 7; i++) {
        const y = h * (0.35 + i * 0.09)
        const col = [p.a, p.b, p.c][i % 3]
        art += `<path d="M0 ${y} C ${w * 0.25} ${y - 80}, ${w * 0.5} ${y + 80}, ${w * 0.75} ${y} S ${w} ${y - 60}, ${w} ${y}" stroke="${col}" stroke-width="26" fill="none" stroke-linecap="round" opacity="0.85"/>`
      }
      art += `<circle cx="${w * 0.78}" cy="${h * 0.2}" r="${h * 0.1}" fill="${p.a}"/>`
      break
    case 'dots':
      for (let r = 0; r < 8; r++)
        for (let c = 0; c < 12; c++) {
          const col = [p.a, p.b, p.c][(r + c) % 3]
          art += `<circle cx="${(c + 0.5) * (w / 12)}" cy="${(r + 0.5) * (h / 8)}" r="${10 + ((r * c) % 4) * 8}" fill="${col}" opacity="0.8"/>`
        }
      break
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <rect width="${w}" height="${h}" fill="${p.bg}"/>
  ${art}
  <rect x="48" y="${h - 190}" width="${Math.min(w - 96, 70 + label.length * 26)}" height="142" rx="28" fill="${p.bg}" opacity="0.92"/>
  <text x="84" y="${h - 128}" font-family="Arial, Helvetica, sans-serif" font-size="30" font-weight="700" letter-spacing="6" fill="${p.ink}" opacity="0.75">PLACEHOLDER IMAGE</text>
  <text x="84" y="${h - 76}" font-family="Arial, Helvetica, sans-serif" font-size="44" font-weight="700" fill="${p.ink}">${esc(label)}</text>
</svg>`
  return sharp(Buffer.from(svg)).jpeg({ quality: 82 }).toBuffer()
}
