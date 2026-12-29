import { bounds, type Drawing, type Piece } from './document'
import { download, landscapePDF } from '../../my-maps/exports'
export async function attachment(file: File): Promise<Partial<Piece>> {
  if (['application/pdf', 'text/plain'].includes(file.type)) {
    if (file.size > 300000) throw Error('size')
    const media = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result as string)
      reader.onerror = () => reject(reader.error)
      reader.readAsDataURL(file)
    })
    return { kind: 'file', text: file.name, media, w: 224, h: 86, color: 0 }
  }
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 15000000)
    throw Error()
  const bitmap = await createImageBitmap(file)
  const ratio = Math.min(1, 850 / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, bitmap.width * ratio)
  canvas.height = Math.max(1, bitmap.height * ratio)
  const context = canvas.getContext('2d')!
  context.fillStyle = 'white'
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  const w = Math.min(340, canvas.width),
    h = (w * canvas.height) / canvas.width
  return { kind: 'image', media: canvas.toDataURL('image/jpeg', 0.78), w, h, text: file.name }
}
export async function downloadFile(i: Piece) {
  if (!i.media) return
  const [header, data] = i.media.split(',')
  const type = header.includes('pdf') ? 'application/pdf' : 'text/plain'
  const bytes = Uint8Array.from(atob(data), (c) => c.charCodeAt(0))
  const ext = type === 'application/pdf' ? '.pdf' : '.txt'
  const name = i.text.replace(/[\\/]/g, '-')
  download(new Blob([bytes], { type }), name.toLowerCase().endsWith(ext) ? name : name + ext)
}
export async function render(svg: SVGSVGElement, doc: Drawing, pdf: boolean) {
  const b = bounds(doc.items)
  const copy = svg.cloneNode(true) as SVGSVGElement
  copy.querySelectorAll('[data-handle]').forEach((n) => n.remove())
  copy.querySelector('[data-plane]')?.removeAttribute('transform')
  const width = b.w + 100,
    height = b.h + 100
  copy.setAttribute('viewBox', [b.x - 50, b.y - 50, width, height].join(' '))
  copy.setAttribute('width', String(width))
  copy.setAttribute('height', String(height))
  const raw = new XMLSerializer().serializeToString(copy)
  const image = new Image()
  const url = URL.createObjectURL(new Blob([raw], { type: 'image/svg+xml;charset=utf-8' }))
  image.src = url
  try {
    await image.decode()
    const canvas = document.createElement('canvas')
    const scale = Math.min(2, 4600 / Math.max(width, height))
    canvas.width = Math.ceil(width * scale)
    canvas.height = Math.ceil(height * scale)
    const ctx = canvas.getContext('2d')!
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
    if (pdf) download(await landscapePDF(canvas), doc.name + '.pdf')
    else
      canvas.toBlob((b) => {
        if (b) download(b, doc.name + '.png')
      })
  } finally {
    URL.revokeObjectURL(url)
  }
}
