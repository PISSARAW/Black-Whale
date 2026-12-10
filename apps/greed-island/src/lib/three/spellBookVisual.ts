import * as THREE from 'three'
import { cardBook } from './cardModels'

function texture(width: number, height: number, paint: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (ctx) paint(ctx)
  const map = new THREE.CanvasTexture(canvas)
  map.colorSpace = THREE.SRGBColorSpace
  return map
}

function paper(ctx: CanvasRenderingContext2D, [width, height]: [number, number], ink: string) {
  ctx.fillStyle = '#f2e4bb'
  ctx.fillRect(0, 0, width, height)
  ctx.strokeStyle = ink
  ctx.lineWidth = 3
  ctx.strokeRect(7, 7, width - 14, height - 14)
  ctx.fillStyle = ink
}

function face(width: number, height: number, map: THREE.CanvasTexture) {
  return new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshBasicMaterial({ map, side: THREE.DoubleSide }),
  )
}

export function spellCard(id: string, tint = '#254a41') {
  const map = texture(192, 256, (ctx) => {
    paper(ctx, [192, 256], tint)
    ctx.font = 'bold 43px Georgia'
    ctx.textAlign = 'center'
    ctx.fillText(id, 96, 142)
    ctx.lineWidth = 3
    ctx.strokeRect(46, 73, 100, 103)
  })
  return face(0.61, 0.84, map)
}

function wrap(ctx: CanvasRenderingContext2D, contents: string[]) {
  const lines: string[] = []
  for (const paragraph of contents) {
    let line = ''
    for (const word of paragraph.split(/\s+/)) {
      const proposed = line ? `${line} ${word}` : word
      if (line && ctx.measureText(proposed).width > 289) {
        lines.push(line)
        line = word
      } else line = proposed
    }
    if (line) lines.push(line)
  }
  return lines
}

export function spellBook(title: string, lines: string[], tone = '#2c5146') {
  const model = new THREE.Group()
  cardBook(model, false)
  const map = texture(640, 384, (ctx) => {
    paper(ctx, [640, 384], tone)
    ctx.font = 'bold 26px Georgia'
    ctx.fillText(title.slice(0, 40), 17, 47)
    ctx.beginPath()
    ctx.moveTo(320, 66)
    ctx.lineTo(320, 365)
    ctx.stroke()
    ctx.font = '21px Georgia'
    const entries = wrap(ctx, lines)
    entries.slice(0, 20).forEach((line, index) => {
      ctx.fillText(line, 17 + Math.floor(index / 10) * 317, 87 + (index % 10) * 26)
    })
    if (entries.length > 20) ctx.fillText('…', 607, 365)
  })
  const spread = face(1.23, 0.82, map)
  spread.position.z = 0.101
  model.add(spread)
  return model
}
