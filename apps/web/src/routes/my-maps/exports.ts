import { labelVisibility } from '$lib/components/map/planLabels'
import { deckName, type Plan, type Deck } from './atlas'
import { toCSV } from './csv'

export function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}
function canvasBlob(canvas: HTMLCanvasElement, mime: string) {
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(Error('image'))), mime, 0.95),
  )
}

// One landscape page with the same pixels as the PNG, using the browser's
// JPEG encoder. Byte offsets must include the binary stream, not string lengths.
export async function landscapePDF(canvas: HTMLCanvasElement) {
  const jpeg = await canvasBlob(canvas, 'image/jpeg')
  const parts: Blob[] = []
  const offsets: number[] = []
  let size = 0
  function append(data: string | Blob) {
    const b = new Blob([data])
    parts.push(b)
    size += b.size
  }
  function object(body: string) {
    offsets.push(size)
    append(offsets.length + ' 0 obj\n' + body)
  }
  const w = 842,
    h = Math.round((w * canvas.height) / canvas.width)
  append('%PDF-1.4\n')
  object('<< /Type /Catalog /Pages 2 0 R >>\nendobj\n')
  object('<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n')
  object(
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' +
      w +
      ' ' +
      h +
      '] /Resources << /XObject << /Map 4 0 R >> >> /Contents 5 0 R >>\nendobj\n',
  )
  object(
    '<< /Type /XObject /Subtype /Image /Width ' +
      canvas.width +
      ' /Height ' +
      canvas.height +
      ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' +
      jpeg.size +
      ' >>\nstream\n',
  )
  append(jpeg)
  append('\nendstream\nendobj\n')
  const commands = 'q ' + w + ' 0 0 ' + h + ' 0 0 cm /Map Do Q\n'
  object('<< /Length ' + commands.length + ' >>\nstream\n' + commands + 'endstream\nendobj\n')
  const xref = size
  append('xref\n0 6\n0000000000 65535 f \n')
  for (const offset of offsets) append(String(offset).padStart(10, '0') + ' 00000 n \n')
  append('trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF')
  return new Blob(parts, { type: 'application/pdf' })
}
// html-to-image deep-clones SVG nodes without inlining their descendants'
// computed styles. Preserve the studio palette and remove protected text
// from the clone itself, even if the user's CSS is unavailable at raster time.
function prepareDeck(copy: HTMLElement) {
  const underlay = copy.querySelector('.underlay')!
  const svg = underlay.querySelector('svg')!
  if (underlay.hasAttribute('data-protected')) {
    svg.querySelectorAll('text').forEach((text) => text.remove())
  } else {
    underlay.classList.remove('masked')
    labelVisibility(svg, 1)
  }
  const properties = [
    'fill',
    'stroke',
    'stroke-width',
    'stroke-opacity',
    'stroke-dasharray',
    'stroke-linejoin',
    'paint-order',
    'font-family',
    'font-weight',
    'letter-spacing',
  ]
  for (const el of svg.querySelectorAll<SVGElement>('.hull, .zone, text')) {
    const css = getComputedStyle(el)
    for (const key of properties) el.style.setProperty(key, css.getPropertyValue(key))
  }
}
async function capture(paper: HTMLElement) {
  const copy = paper.cloneNode(true) as HTMLElement
  copy.inert = true
  copy
    .querySelectorAll('.surface,.vertex,.tip,.landmark,.hit,.travel circle')
    .forEach((n) => n.remove())
  copy.querySelectorAll('.pin').forEach((n) => n.removeAttribute('aria-pressed'))
  // Render in the authored coordinate frame. Zoom, panning, the mobile
  // drawer and logical CSS insets must not change the exported crop.
  Object.assign(copy.style, {
    width: '1000px',
    inset: '0 auto auto 0',
    transform: 'translateX(-200%)',
  })
  paper.after(copy)
  try {
    prepareDeck(copy)
    const { toCanvas } = await import('html-to-image')
    return await toCanvas(copy, {
      skipFonts: true,
      pixelRatio: 2,
      backgroundColor: getComputedStyle(copy).getPropertyValue('--sea').trim() || '#0a1b24',
      style: { transform: 'none', position: 'relative' },
    })
  } finally {
    copy.remove()
  }
}
async function render(plan: Plan, deck: Deck, fr: boolean) {
  const paper = document.querySelector<HTMLElement>('.map-studio .paper')
  if (!paper?.offsetWidth) throw Error('chart')
  const map = await capture(paper)
  const canvas = document.createElement('canvas')
  canvas.width = 2080
  canvas.height = 1380
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#0a1b24'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(map, 40, 130, 2000, 1200)
  ctx.fillStyle = '#f9f4e3'
  ctx.font = '600 44px sans-serif'
  ctx.fillText(plan.name || (fr ? 'Carte sans titre' : 'Untitled map'), 65, 84, 1250)
  ctx.fillStyle = '#f3d183'
  ctx.font = '32px sans-serif'
  ctx.textAlign = 'right'
  ctx.fillText(
    'Hunter My Maps  ·  ' + (fr ? 'Pont ' : 'Deck ') + deckName(deck) + '  ·  Ch. ' + plan.chapter,
    2015,
    84,
  )
  return canvas
}
export async function exportMap(
  format: 'png' | 'pdf' | 'csv' | 'json',
  plan: Plan,
  options: { deck: Deck; fr: boolean },
) {
  const name = plan.name.trim() || 'hunter-my-maps'
  if (format === 'json')
    return download(new Blob([JSON.stringify(plan)], { type: 'application/json' }), name + '.json')
  if (format === 'csv')
    return download(new Blob([toCSV(plan)], { type: 'text/csv;charset=utf-8' }), name + '.csv')
  const canvas = await render(plan, options.deck, options.fr)
  const image =
    format === 'png' ? await canvasBlob(canvas, 'image/png') : await landscapePDF(canvas)
  download(image, name + '-' + deckName(options.deck) + '.' + format)
}
