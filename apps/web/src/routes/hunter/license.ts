export const editions = ['Manga', '1999', '2011'] as const
export type Edition = (typeof editions)[number]
type Ink = CanvasRenderingContext2D
type Card = { edition: Edition; id: string; alias: string }
export function serial(id: string) {
  const hex = id.replaceAll('-', '').slice(0, 12)
  if (!/^[a-f0-9]{12}$/i.test(hex)) return '000000000000'
  return String(Number.parseInt(hex, 16) % 1e12).padStart(12, '0')
}
export function editionFor(value: string | null): Edition {
  return editions.find((e) => e === value) ?? '2011'
}
function shape(c: Ink, path: string, color: string) {
  c.fillStyle = color
  c.fill(new Path2D(path))
}
function line(c: Ink, path: string, width: number) {
  c.lineWidth = width
  c.stroke(new Path2D(path))
}
function classic(c: Ink, back: boolean, num: string) {
  c.fillStyle = '#ffea86'
  c.fillRect(0, 0, 450, 730)
  c.beginPath()
  c.roundRect(20, 20, 410, 690, 25)
  c.fillStyle = '#c34330'
  c.fill()
  c.lineWidth = 2
  c.stroke()
  if (back) {
    c.fillStyle = '#100d10'
    c.fillRect(72, 20, 52, 690)
    c.translate(405, 260)
    c.rotate(-Math.PI / 2)
    c.font = 'bold 30px monospace'
    c.fillText(num, 0, 0)
    return
  }
  const triangle = 'M40 114 H410 L225 685 Z'
  shape(c, triangle, '#fffefa')
  line(c, triangle, 2)
  const arrows = 'M161 70H289L228 110V445H365L405 384V512L365 451H85L45 512V384L85 445H222V110Z'
  shape(c, arrows, '#ffec89')
  line(c, arrows, 2)
  c.strokeStyle = '#09080b'
  for (const x of [65, 240]) {
    c.save()
    c.translate(x, 152)
    line(c, 'M0 0H52 M95 0H148 M0 198H52 M95 198H148 M20 0L128 198 M128 0L20 198', 13)
    c.restore()
  }
}

// Hand-drawn inscription and condensed marks, independent of installed fonts.
function inscription(c: Ink) {
  c.save()
  c.translate(74, 535)
  c.scale(1.47, 1.47)
  line(
    c,
    'M0 0H20M10 0V20M0 20H20 M29 20L40 0 M51 20H72 M61 20V0 M80 0L85 10H97L102 0M80 20L85 10M97 10L102 20 M109 20H127V0 M152 0L143 10H161L152 20Z M173 20L184 0 M190 0H200Q210 20 190 20 M200 0L209 20',
    1.9,
  )
  for (const x of [29, 137, 173]) {
    c.beginPath()
    c.arc(x, 5, 3.8, 0, Math.PI * 2)
    c.fill()
  }
  c.restore()
}
const glyphs = [
  'M0 0H9V10H0Z',
  'M0 10L5 0L10 10Z',
  'M0 0L10 10M10 0L0 10',
  'M0 0H10L0 10H10',
  'M0 5H10M5 0V10',
  'M0 10V0H10V5H0',
  'M0 0L10 5L0 10Z',
  'M0 0H10V10',
]
function microprint(c: Ink, manga: boolean) {
  for (let row = 0; row < 4; row++) {
    const count = [22, 19, 23, 16][row]
    for (let i = 0; i < count; i++) {
      c.save()
      c.translate(225 - count * 8 + i * 16, 604 + row * 23)
      if (manga) c.fillRect(0, 0, i % 5 === 0 ? 8 : 16, 2)
      else line(c, glyphs[(i * i + row * 3 + i * row) % glyphs.length], 1.7)
      c.restore()
    }
  }
}
function barcode(c: Ink, num: string, manga: boolean) {
  let x = 65
  for (const digit of num) {
    for (let i = 0; i < 8; i++) {
      const bit = (Number(digit) >> (i % 4)) & 1
      c.fillRect(x, 327, manga ? 1.65 : 1.35 + bit * 1.65, 76)
      x += 3.35
    }
  }
}
function face(c: Ink, manga: boolean, num: string) {
  const ink = manga ? '#211e1a' : '#0d0e15'
  c.fillStyle = ink
  c.strokeStyle = ink
  if (manga) {
    c.strokeRect(17, 18, 416, 694)
    c.strokeRect(23, 24, 404, 682)
  }
  c.lineWidth = manga ? 9 : 38
  c.strokeRect(40, 44, 370, 400)
  c.fillRect(39, 265, 372, manga ? 16 : 31)
  c.fillRect(39, 39, 372, 16)
  line(
    c,
    'M91 83H172 M181 83H269 M278 83H359 M91 235H359 M131 83L202 235H248L319 83',
    manga ? 5 : 3.5,
  )
  const core = 'M225 105L274 170L248 233H202L176 170Z'
  shape(c, core, manga ? ink : '#e62934')
  line(c, core, 3)
  const arch = 'M103 234L212 83H238L347 234H312L225 112L138 234Z'
  shape(c, arch, manga ? '#fffcf2' : ink)
  line(c, arch, 2)
  c.fillStyle = ink
  barcode(c, num, manga)
  c.fillStyle = manga ? '#fffdf5' : '#fff'
  c.fillRect(40, 520, 370, 61)
  c.lineWidth = 3
  c.strokeRect(40, 520, 370, 61)
  c.fillStyle = ink
  inscription(c)
  if (manga) line(c, 'M40 460H410V497H40Z M40 505H410 M40 591H410', 2)
  microprint(c, manga)
}
function reverse(c: Ink, num: string, alias: string) {
  c.translate(0, 730)
  c.rotate(-Math.PI / 2)
  c.fillStyle = '#16161a'
  c.fillRect(0, 49, 730, 108)
  c.fillStyle = '#fff'
  c.fillRect(50, 179, 630, 65)
  c.fillStyle = '#18191c'
  c.font = 'italic 36px serif'
  c.fillText(alias, 68, 224, 594)
  c.font = '44px monospace'
  c.fillText(num.replace(/(.{4})(?=.)/g, '$1  '), 55, 319)
  c.font = '16px monospace'
  c.fillText('EXPLORE BLACK WHALE   /   HUNTER ID', 55, 401)
}
export function drawLicense(canvas: HTMLCanvasElement, card: Card, back: boolean) {
  const c = canvas.getContext('2d')
  if (!c) return
  c.save()
  c.scale(canvas.width / 450, canvas.height / 730)
  c.beginPath()
  c.roundRect(0, 0, 450, 730, 32)
  c.clip()
  const num = serial(card.id)
  const manga = card.edition === 'Manga'
  const paper = c.createLinearGradient(0, 0, 260, 730)
  paper.addColorStop(0, manga ? '#fffdf6' : '#94bdd6')
  paper.addColorStop(1, manga ? '#ece7d9' : '#e0ece9')
  c.fillStyle = paper
  c.fillRect(0, 0, 450, 730)
  if (card.edition === '1999') classic(c, back, num)
  else if (back) reverse(c, num, card.alias)
  else face(c, manga, num)
  c.restore()
}
