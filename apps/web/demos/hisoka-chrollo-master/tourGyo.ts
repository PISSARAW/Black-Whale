import { MathUtils } from 'three'
import type { BroadcastFrame } from './tourBroadcast'

type Point = readonly [number, number]
type Track = readonly [frame:number, ...backs:Point[]]

// These tracks follow the same three backs through the original 354 camera move.
const backs: readonly Track[] = [
  [9,  [.596,.531], [.679,.557], [.804,.586]],
  [17, [.576,.503], [.651,.539], [.776,.555]],
  [27, [.562,.469], [.612,.505], [.739,.505]],
  [37, [.546,.437], [.611,.446], [.716,.454]],
  [47, [.566,.416], [.594,.402], [.705,.392]],
  [51, [.564,.407], [.589,.390], [.695,.378]],
]

function trackedBacks(frame: number): Point[] {
  const next = backs.findIndex(([when]) => frame <= when)
  const [start, ...from] = backs[Math.max(0, next - 1)]
  const [end, ...to] = backs[next < 0 ? backs.length-1 : next]
  const t = start === end ? 0 : (frame-start)/(end-start)
  return from.map(([x,y], i) => [MathUtils.lerp(x, to[i][0], t), MathUtils.lerp(y, to[i][1], t)])
}

function gum(
  ctx: CanvasRenderingContext2D,
  at: Point,
  toward: Point,
  options: { opacity: number; bend: number; anchor: boolean },
) {
  const { width, height } = ctx.canvas
  const { opacity, bend, anchor } = options
  const ax = at[0]*width, ay = at[1]*height
  const bx = toward[0]*width, by = toward[1]*height
  const scale = width/1920
  const line = ctx.createLinearGradient(ax, ay, bx, by)
  line.addColorStop(0, 'rgba(230,144,210,.62)')
  line.addColorStop(.24, 'rgba(237,159,216,.7)')
  line.addColorStop(1, '#ffe0ef')
  ctx.globalAlpha = opacity
  ctx.beginPath()
  ctx.moveTo(ax,ay)
  ctx.quadraticCurveTo(ax+(bx-ax)*.53,(ay+by)*.5+bend*height,bx,by)
  ctx.lineWidth = 2.45*scale
  ctx.lineCap = 'round'
  ctx.shadowColor = '#e680cb'
  ctx.shadowBlur = 11*scale
  ctx.strokeStyle = line
  ctx.stroke()
  ctx.shadowBlur = 0
  const x = anchor ? bx : ax
  const y = anchor ? by : ay
  const glow = ctx.createRadialGradient(x,y,1,x,y,13*scale)
  glow.addColorStop(0, '#fff1f7')
  glow.addColorStop(.25, '#ffc4e5')
  glow.addColorStop(1, 'rgba(224,109,186,0)')
  ctx.fillStyle = glow
  ctx.beginPath()
  ctx.ellipse(x,y,13*scale,(anchor ? 9 : 5)*scale,-.34,0,Math.PI*2)
  ctx.fill()
}

function reveal(ctx: CanvasRenderingContext2D, frame: number, last: number) {
  ctx.save()
  if (frame >= 9) {
    const strength = 1 - .9*MathUtils.smoothstep(frame, last-8, last)
    const pull = MathUtils.smoothstep(frame, 9, 45)
    const floor: Point = [MathUtils.lerp(.847,.900,pull), MathUtils.lerp(.825,.829,pull)]
    trackedBacks(frame).forEach((anchor, i) => {
      const base: Point = [floor[0]+i*.010,floor[1]-i*.005]
      gum(ctx, base, anchor, { opacity: strength*(1-i*.11), bend: .019*(1-pull)+i*.003, anchor:true })
    })
  } else if (frame >= 1) {
    const settle = MathUtils.smoothstep(frame,1,7)
    const floor: Point = [MathUtils.lerp(.13,.026,settle),MathUtils.lerp(.75,.853,settle)]
    const offscreen: Point = [MathUtils.lerp(.80,.72,settle),.049]
    gum(ctx, floor, offscreen, { opacity:.74*settle, bend:.017, anchor:false })
  }
  ctx.restore()
}

export function makeGyoPlate() {
  let pictures: HTMLImageElement[] = []
  let introFrames = 0
  let frames = 0

  async function load(plate: { introFrames:number; frames:number; pictures:BroadcastFrame[] }) {
    if (plate.introFrames+plate.pictures.length !== plate.frames) throw new Error('Invalid Gyo frame count')
    introFrames = plate.introFrames
    frames = plate.frames
    pictures = await Promise.all(plate.pictures.map(async ({ picture }) => {
      const img = new Image()
      img.src = picture
      await img.decode()
      return img
    }))
  }

  return {
    load,
    clear() { pictures = []; introFrames = 0; frames = 0 },
    introProgress(t: number) {
      return frames ? Math.min(1, t*(frames-1)/(introFrames-1)) : t
    },
    render(ctx: CanvasRenderingContext2D, t: number) {
      const frame = Math.round(t*(frames-1))-introFrames
      const picture = pictures[frame]
      if (!picture) return false
      const { width, height } = ctx.canvas
      ctx.drawImage(picture,0,0,width,height)
      const vision = ctx.createRadialGradient(width*.61,height*.53,width*.16,width*.54,height*.50,width*.62)
      vision.addColorStop(0,'transparent')
      vision.addColorStop(1,'rgba(9,8,11,.40)')
      ctx.fillStyle = vision
      ctx.fillRect(0,0,width,height)
      reveal(ctx,frame,pictures.length-1)
      return true
    },
  }
}
