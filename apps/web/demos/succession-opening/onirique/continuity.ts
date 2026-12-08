import { ease } from './sets'
import { pictureWidth as width, pictureHeight as height } from './pictureSize'
import { threadHeight } from '../trioCloseups'

export const titleStrikeFrame = 2616
export const crownReleaseFrame = 2761
export const lastReflectionFrame = 2788
export const surfaceContact = { x: 0.557, y: 0.137 }
export const silkSeamY = 0.72

function lensReflection(
  ctx: CanvasRenderingContext2D,
  options: {
    x: number
    y: number
    radius: number
    color: string
    strength: number
  },
) {
  const { x, y, radius, color, strength } = options
  const halo = ctx.createRadialGradient(x, y, 0, x, y, radius)
  halo.addColorStop(0, color)
  halo.addColorStop(1, 'transparent')
  ctx.save()
  ctx.globalAlpha = strength
  ctx.fillStyle = halo
  ctx.fillRect(x - radius, y - radius, 2 * radius, 2 * radius)
  ctx.restore()
}

function chainImpulse(ctx: CanvasRenderingContext2D, frame: number) {
  const start = 2237
  if (frame < start || frame > start + 11) return
  const x = width * (0.25 + (0.65 * (frame - start)) / 11)
  const y = height * threadHeight
  const shine = 1 - ease(frame, start + 4, start + 11)
  lensReflection(ctx, { x, y, radius: 19, color: '#f5e4c5', strength: 0.54 * shine })
  ctx.save()
  ctx.globalAlpha = 0.8 * shine
  ctx.strokeStyle = '#e9cda6'
  ctx.lineWidth = 1.35
  ctx.beginPath()
  ctx.ellipse(x, y, 12, 3.6, 0, 0, Math.PI * 2)
  ctx.stroke()
  ctx.restore()
}

function waterContact(ctx: CanvasRenderingContext2D, frame: number) {
  if (frame < titleStrikeFrame - 4 || frame > titleStrikeFrame + 14) return
  const { x: normalizedX, y: normalizedY } = surfaceContact
  const x = width * normalizedX
  const y = height * normalizedY
  const kick =
    ease(frame, titleStrikeFrame - 4, titleStrikeFrame) *
    (1 - ease(frame, titleStrikeFrame, titleStrikeFrame + 13))
  const expand = ease(frame, titleStrikeFrame - 2, titleStrikeFrame + 14)
  lensReflection(ctx, { x, y, radius: 30, color: '#f8d49a', strength: 0.56 * kick })
  ctx.save()
  ctx.globalAlpha = kick * 0.8
  ctx.strokeStyle = '#e9bd7d'
  ctx.lineWidth = 1.25
  ctx.beginPath()
  ctx.ellipse(x, y, 9 + 104 * expand, 2 + 11 * expand, -0.035, 0, Math.PI * 2)
  ctx.stroke()
  ctx.restore()
}

export function followContinuity(ctx: CanvasRenderingContext2D, frame: number, crown: number) {
  chainImpulse(ctx, frame)
  waterContact(ctx, frame)

  const flash = ease(frame, crown - 5, crown + 1) * (1 - ease(frame, crown + 2, crown + 12))
  if (flash <= 0) return
  const x = width * 0.555
  const y = height * 0.259
  lensReflection(ctx, { x, y, radius: 93, color: '#b3dae8', strength: 0.3 * flash })
  const beam = ctx.createLinearGradient(x - 21, 0, x + 20, 0)
  beam.addColorStop(0, 'transparent')
  beam.addColorStop(0.52, `rgba(183,218,233,${0.17 * flash})`)
  beam.addColorStop(1, 'transparent')
  ctx.save()
  ctx.fillStyle = beam
  ctx.beginPath()
  ctx.moveTo(x - 17, 0)
  ctx.lineTo(x + 13, 0)
  ctx.lineTo(x + 28, height * 0.69)
  ctx.lineTo(x - 22, height * 0.69)
  ctx.fill()
  ctx.restore()
}
