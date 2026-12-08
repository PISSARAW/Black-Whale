import { MathUtils } from 'three'
import type { BroadcastFrame } from './tourBroadcast'

type Point = readonly [number, number]
type Track = readonly [frame: number, ...backs: Point[]]

// These tracks follow the same three backs through the original 354 camera move.
const backs: readonly Track[] = [
  [9, [0.596, 0.531], [0.679, 0.557], [0.804, 0.586]],
  [17, [0.576, 0.503], [0.651, 0.539], [0.776, 0.555]],
  [27, [0.562, 0.469], [0.612, 0.505], [0.739, 0.505]],
  [37, [0.546, 0.437], [0.611, 0.446], [0.716, 0.454]],
  [47, [0.566, 0.416], [0.594, 0.402], [0.705, 0.392]],
  [51, [0.564, 0.407], [0.589, 0.39], [0.695, 0.378]],
]

function trackedBacks(frame: number): Point[] {
  const next = backs.findIndex(([when]) => frame <= when)
  const [start, ...from] = backs[Math.max(0, next - 1)]
  const [end, ...to] = backs[next < 0 ? backs.length - 1 : next]
  const t = start === end ? 0 : (frame - start) / (end - start)
  return from.map(([x, y], i) => [MathUtils.lerp(x, to[i][0], t), MathUtils.lerp(y, to[i][1], t)])
}

function gum(
  ctx: CanvasRenderingContext2D,
  at: Point,
  {
    toward,
    options,
  }: { toward: Point; options: { opacity: number; bend: number; anchor: boolean } },
) {
  const { width, height } = ctx.canvas
  const { opacity, bend, anchor } = options
  const ax = at[0] * width,
    ay = at[1] * height
  const bx = toward[0] * width,
    by = toward[1] * height
  const scale = width / 1920
  const line = ctx.createLinearGradient(ax, ay, bx, by)
  line.addColorStop(0, 'rgba(230,144,210,.62)')
  line.addColorStop(0.24, 'rgba(237,159,216,.7)')
  line.addColorStop(1, '#ffe0ef')
  ctx.globalAlpha = opacity
  ctx.beginPath()
  ctx.moveTo(ax, ay)
  ctx.quadraticCurveTo(ax + (bx - ax) * 0.53, (ay + by) * 0.5 + bend * height, bx, by)
  ctx.lineWidth = 2.45 * scale
  ctx.lineCap = 'round'
  ctx.shadowColor = '#e680cb'
  ctx.shadowBlur = 11 * scale
  ctx.strokeStyle = line
  ctx.stroke()
  ctx.shadowBlur = 0
  const x = anchor ? bx : ax
  const y = anchor ? by : ay
  const glow = ctx.createRadialGradient(x, y, 1, x, y, 13 * scale)
  glow.addColorStop(0, '#fff1f7')
  glow.addColorStop(0.25, '#ffc4e5')
  glow.addColorStop(1, 'rgba(224,109,186,0)')
  ctx.fillStyle = glow
  ctx.beginPath()
  ctx.ellipse(x, y, 13 * scale, (anchor ? 9 : 5) * scale, -0.34, 0, Math.PI * 2)
  ctx.fill()
}

function reveal(ctx: CanvasRenderingContext2D, frame: number, last: number) {
  ctx.save()
  if (frame >= 9) {
    const strength = 1 - 0.9 * MathUtils.smoothstep(frame, last - 8, last)
    const pull = MathUtils.smoothstep(frame, 9, 45)
    const floor: Point = [MathUtils.lerp(0.847, 0.9, pull), MathUtils.lerp(0.825, 0.829, pull)]
    trackedBacks(frame).forEach((anchor, i) => {
      const base: Point = [floor[0] + i * 0.01, floor[1] - i * 0.005]
      gum(ctx, base, {
        toward: anchor,
        options: {
          opacity: strength * (1 - i * 0.11),
          bend: 0.019 * (1 - pull) + i * 0.003,
          anchor: true,
        },
      })
    })
  } else if (frame >= 1) {
    const settle = MathUtils.smoothstep(frame, 1, 7)
    const floor: Point = [MathUtils.lerp(0.13, 0.026, settle), MathUtils.lerp(0.75, 0.853, settle)]
    const offscreen: Point = [MathUtils.lerp(0.8, 0.72, settle), 0.049]
    gum(ctx, floor, {
      toward: offscreen,
      options: { opacity: 0.74 * settle, bend: 0.017, anchor: false },
    })
  }
  ctx.restore()
}

export function makeGyoPlate() {
  let pictures: HTMLImageElement[] = []
  let introFrames = 0
  let frames = 0

  async function load(plate: { introFrames: number; frames: number; pictures: BroadcastFrame[] }) {
    if (plate.introFrames + plate.pictures.length !== plate.frames)
      throw new Error('Invalid Gyo frame count')
    introFrames = plate.introFrames
    frames = plate.frames
    pictures = await Promise.all(
      plate.pictures.map(async ({ picture }) => {
        const img = new Image()
        img.src = picture
        await img.decode()
        return img
      }),
    )
  }

  return {
    load,
    clear() {
      pictures = []
      introFrames = 0
      frames = 0
    },
    introProgress(t: number) {
      return frames ? Math.min(1, (t * (frames - 1)) / (introFrames - 1)) : t
    },
    render(ctx: CanvasRenderingContext2D, t: number) {
      const frame = Math.round(t * (frames - 1)) - introFrames
      const picture = pictures[frame]
      if (!picture) return false
      const { width, height } = ctx.canvas
      ctx.drawImage(picture, 0, 0, width, height)
      const vision = ctx.createRadialGradient(
        width * 0.61,
        height * 0.53,
        width * 0.16,
        width * 0.54,
        height * 0.5,
        width * 0.62,
      )
      vision.addColorStop(0, 'transparent')
      vision.addColorStop(1, 'rgba(9,8,11,.40)')
      ctx.fillStyle = vision
      ctx.fillRect(0, 0, width, height)
      reveal(ctx, frame, pictures.length - 1)
      return true
    },
  }
}
