import type { Cut } from './shots'

const ivory = '#f5eee0'
const amber = '#eab786'
const black = '#111012'

function label(ctx: CanvasRenderingContext2D, line: string, [x, y]: [number, number]) {
  ctx.font = '600 18px Arial, sans-serif'
  ctx.fillStyle = amber
  ctx.letterSpacing = '3px'
  ctx.fillText(line.toUpperCase(), x, y)
  ctx.letterSpacing = '0px'
}

function heading(
  ctx: CanvasRenderingContext2D,
  text: string,
  { y, size }: { y: number; size: number },
) {
  ctx.font = `500 ${size}px Georgia, serif`
  ctx.fillStyle = ivory
  ctx.fillText(text, 76, y)
}

function titleCard(ctx: CanvasRenderingContext2D, cut: Cut) {
  const opening = cut.title === 'intro'
  if (opening) ctx.fillStyle = 'rgba(17,16,18,.48)'
  else ctx.fillStyle = black
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height)
  ctx.fillStyle = amber
  ctx.fillRect(77, opening ? 262 : 244, 54, 3)
  label(ctx, opening ? 'Black Whale / Jour 12' : 'Black Whale', [76, opening ? 243 : 225])
  heading(ctx, opening ? '14 h 15' : '14 h 15 — Loi martiale', {
    y: opening ? 410 : 375,
    size: opening ? 147 : 83,
  })
  if (opening) label(ctx, 'Loi martiale spéciale', [83, 464])
  else {
    ctx.fillStyle = '#d4c6b6'
    ctx.font = '23px Arial, sans-serif'
    ctx.fillText('Reconstitution libre des chapitres 413 à 417 de Hunter × Hunter.', 81, 429)
    ctx.fillText('Annonce adaptée pour le film.', 81, 468)
  }
}

function captions(ctx: CanvasRenderingContext2D, text: string) {
  const { width, height } = ctx.canvas
  ctx.font = '500 33px Arial, sans-serif'
  const lines: string[] = []
  let line = ''
  for (const word of text.split(' ')) {
    const next = line ? `${line} ${word}` : word
    if (ctx.measureText(next).width > width * 0.76) {
      lines.push(line)
      line = word
    } else line = next
  }
  lines.push(line)
  ctx.textAlign = 'center'
  lines.forEach((value, index) => {
    const y = height - 54 - (lines.length - index - 1) * 43
    const w = ctx.measureText(value).width + 40
    ctx.fillStyle = 'rgba(14,13,15,.85)'
    ctx.fillRect((width - w) / 2, y - 33, w, 43)
    ctx.fillStyle = ivory
    ctx.fillText(value, width / 2, y)
  })
  ctx.textAlign = 'left'
}

export function overlay(ctx: CanvasRenderingContext2D, cut: Cut, subtitle: boolean) {
  if (cut.title) {
    titleCard(ctx, cut)
    return
  }
  const { width, height } = ctx.canvas
  const shade = ctx.createLinearGradient(0, 0, 0, height)
  shade.addColorStop(0, 'rgba(10,9,11,.72)')
  shade.addColorStop(0.2, 'rgba(10,9,11,0)')
  shade.addColorStop(0.69, 'rgba(10,9,11,0)')
  shade.addColorStop(1, 'rgba(10,9,11,.53)')
  ctx.fillStyle = shade
  ctx.fillRect(0, 0, width, height)
  ctx.fillStyle = black
  ctx.fillRect(0, 0, width, 18)
  ctx.fillRect(0, height - 18, width, 18)
  if (cut.place) label(ctx, cut.place, [57, 60])
  if (cut.chapter) {
    ctx.textAlign = 'right'
    label(ctx, `CH. ${cut.chapter}`, [width - 58, 60])
    ctx.textAlign = 'left'
  }
  if (cut.headline) heading(ctx, cut.headline, { y: height - 170, size: 65 })
  if (subtitle && cut.line) captions(ctx, cut.line)
}
