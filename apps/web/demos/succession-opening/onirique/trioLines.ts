import * as T from 'three'
import { threadHeight } from '../trioCloseups'
import { pictureWidth as width, pictureHeight as height } from './pictureSize'
import { silkSeamY } from './continuity'

export function drawChain(
  ctx: CanvasRenderingContext2D,
  hand: T.Object3D | undefined,
  view: { camera: T.Camera; progress: number },
) {
  const { camera, progress } = view
  const inkRow = height * threadHeight
  ctx.save()
  ctx.lineWidth = 2.8
  const point = hand?.getWorldPosition(new T.Vector3()).project(camera)
  const chainStart = point ? ((point.x + 1) * width) / 2 : width * 0.58
  const handRow = point ? ((1 - point.y) * height) / 2 : inkRow
  const peak = chainStart + (width - chainStart) * progress
  for (let x = chainStart; x <= width + 12; x += 18) {
    const gleam = Math.abs(x - peak) < 52
    ctx.strokeStyle = gleam ? '#d9cbd8' : Math.round(x / 18) % 2 ? '#9ea7b0' : '#6e7885'
    ctx.beginPath()
    const alignment = T.MathUtils.smoothstep(x, chainStart, Math.min(width, chainStart + 220))
    const row = T.MathUtils.lerp(handRow, inkRow, alignment)
    ctx.ellipse(x, row, 13, Math.round(x / 18) % 2 ? 5.3 : 2.7, 0, 0, Math.PI * 2)
    ctx.stroke()
  }
  ctx.restore()
}

export interface MusicFrame {
  pressure: number
  ringing: number
}
export function drawGum(
  ctx: CanvasRenderingContext2D,
  time: number,
  options: { music?: MusicFrame; progress: number },
) {
  const inkRow = height * threadHeight
  const { progress, music } = options
  const { pressure, ringing } = music ?? { pressure: 0, ringing: 0 }
  ctx.save()
  ctx.shadowBlur = 8 + 5 * ringing
  ctx.shadowColor = '#e44ca7'
  ctx.lineWidth = 1.75
  const head = T.MathUtils.smoothstep(progress, 0, 0.92)
  const glow = ctx.createLinearGradient(0, inkRow, width, inkRow)
  glow.addColorStop(0, '#d783b5')
  glow.addColorStop(Math.max(0, head - 0.17), '#dc99c2')
  glow.addColorStop(head, '#ffd2ec')
  glow.addColorStop(Math.min(1, head + 0.16), '#cb84ae')
  glow.addColorStop(1, '#e28cbe')
  ctx.strokeStyle = glow
  ctx.beginPath()
  ctx.moveTo(0, inkRow)
  const tension = 7 * Math.sin(progress * Math.PI) ** 2
  for (let x = 6; x <= width + 6; x += 6) {
    const span = Math.min(1, x / width)
    const wave = Math.sin(x * 0.025 - time * 11) * (1.4 + 4.7 * pressure)
    const ripple = Math.sin(x * 0.079 - time * 44.8) * (1.2 + 15.6 * ringing)
    const harmonics = Math.sin(x * 0.132 + time * 23.9) * (2.4 * ringing)
    ctx.lineTo(x, inkRow + (wave + ripple + harmonics + tension) * Math.sin(Math.PI * span))
  }
  ctx.stroke()
  ctx.restore()
}

// Chrollo's grasp sends a pulse along the taut strand into the next shot.
export function drawSilkHandoff(
  context: CanvasRenderingContext2D,
  frame: number,
  { cut, hand, camera }: { cut: number; hand?: T.Object3D; camera?: T.Camera },
) {
  const close = T.MathUtils.smoothstep(frame, cut - 14, cut - 3)
  const after = 1 - T.MathUtils.smoothstep(frame, cut + 1, cut + 9)
  if (close * after <= 0) return
  const at = hand && camera ? hand.getWorldPosition(new T.Vector3()).project(camera) : null
  const flatten = T.MathUtils.smoothstep(frame, cut - 4, cut - 1)
  const x = at ? (at.x + 1) * width * 0.5 : width * 0.67
  const seam = height * silkSeamY
  const y = at ? T.MathUtils.lerp((1 - at.y) * height * 0.5, seam, 0.45 * flatten) : seam
  const signal = 1 - T.MathUtils.smoothstep(frame, cut - 11, cut + 2)
  const glow = context.createLinearGradient(0, seam, x, y)
  glow.addColorStop(0, '#d294b7')
  glow.addColorStop(Math.max(0, signal - 0.1), '#cf9fbf')
  glow.addColorStop(signal, '#fce7d1')
  glow.addColorStop(Math.min(1, signal + 0.09), '#b56d9c')
  glow.addColorStop(1, at ? '#eec0d1' : 'rgba(238,192,209,.16)')
  context.save()
  context.globalAlpha = 0.78 * close * after
  context.strokeStyle = glow
  context.shadowColor = '#db789e'
  context.shadowBlur = 7
  context.lineWidth = 1.65 + 1.05 * close
  context.beginPath()
  context.moveTo(0, seam)
  context.quadraticCurveTo(x * 0.6, (y + seam) * 0.5 - 16 * (1 - close), x, y)
  context.stroke()
  context.restore()
}
