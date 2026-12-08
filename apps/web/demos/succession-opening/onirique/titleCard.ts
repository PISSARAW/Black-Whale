import { ease } from './sets'
import { pictureWidth as width, pictureHeight as height } from './pictureSize'
import { lastReflectionFrame, surfaceContact, titleStrikeFrame } from './continuity'

export const titleStart = titleStrikeFrame
export const earlyRingClose = 2689
export const accentRingClose = 2761
const fadeStart = 2804
export const endFrame = 2875

export function drawTitle(
  context: CanvasRenderingContext2D,
  frame: number,
  ringClose = earlyRingClose,
) {
  const x = width / 2
  const y = height / 2
  if (frame >= titleStart) {
    const strike = 1 - ease(frame, titleStart, titleStart + 10)
    const reveal = ease(frame, titleStart, ringClose)
    const tip = -Math.PI / 2 + 2 * Math.PI * reveal
    context.save()
    context.globalAlpha = 1
    context.translate(x, y)
    context.scale(1, 0.24)
    const band = context.createRadialGradient(0, 0, 65, 0, 0, 490)
    band.addColorStop(0, 'rgba(5,8,14,.91)')
    band.addColorStop(0.65, 'rgba(5,8,14,.79)')
    band.addColorStop(1, 'transparent')
    context.fillStyle = band
    context.fillRect(-490, -490, 980, 980)
    context.restore()

    const carry = ease(frame, titleStart - 1, titleStart + 4)
    if (frame < titleStart + 13) {
      const sourceX = width * surfaceContact.x
      const sourceY = height * surfaceContact.y
      const targetY = y - 53
      const beam = context.createLinearGradient(0, sourceY, 0, targetY)
      const end = sourceY + (targetY - sourceY) * carry
      const remaining = 1 - ease(frame, titleStart + 4, titleStart + 13)
      beam.addColorStop(0, 'transparent')
      beam.addColorStop(0.56, 'rgba(248,201,133,0.34)')
      beam.addColorStop(1, 'rgba(255,235,181,0.65)')
      context.save()
      context.globalAlpha = remaining
      context.strokeStyle = beam
      context.lineWidth = 1.35
      context.beginPath()
      context.moveTo(sourceX, sourceY + 9)
      context.lineTo(sourceX - 6 * carry, end)
      context.stroke()
      context.restore()
    }

    context.save()
    context.font = 'bold 104px Georgia, serif'
    context.textAlign = 'center'
    context.textBaseline = 'middle'
    context.globalAlpha = 1 - 0.21 * ease(frame, 2804, 2840)
    const light = context.createRadialGradient(
      (surfaceContact.x - 0.5) * width,
      -78,
      3,
      (surfaceContact.x - 0.5) * width,
      -78,
      126 + 140 * (1 - strike),
    )
    light.addColorStop(0, strike > 0.04 ? '#fff1cb' : '#f1dfbf')
    light.addColorStop(1, '#f1dfbf')
    context.fillStyle = light
    context.shadowColor = '#f4c078'
    context.shadowBlur = 22 * strike
    context.translate(x, y)
    context.scale(1 + 0.039 * strike, 1 + 0.039 * strike)
    context.fillText('BLACK WHALE', 0, 7, 796)
    context.restore()
    context.save()
    context.globalAlpha = ease(frame, titleStart - 1, titleStart + 7)
    const reflection =
      ease(frame, lastReflectionFrame - 5, lastReflectionFrame) *
      (1 - ease(frame, lastReflectionFrame + 1, lastReflectionFrame + 15))
    context.strokeStyle = reflection > 0.37 ? '#edbd76' : '#d4a25a'
    context.lineWidth = 2.6
    context.shadowColor = '#e2a04e'
    context.shadowBlur = 12 + 9 * (1 - ease(Math.abs(frame - ringClose), 0, 7)) + 15 * reflection
    context.beginPath()
    context.ellipse(x, y, 447, 114, -0.035, -Math.PI / 2, tip)
    context.stroke()
    const seal = ease(frame, ringClose - 3, ringClose) * (1 - ease(frame, ringClose, ringClose + 7))
    if (seal > 0) {
      const spark = context.createRadialGradient(x, y - 114, 0, x, y - 114, 23)
      spark.addColorStop(0, `rgba(255,221,152,${0.54 * seal})`)
      spark.addColorStop(1, 'transparent')
      context.fillStyle = spark
      context.fillRect(x - 23, y - 137, 46, 46)
    }
    if (reflection > 0.001) {
      const spark = context.createRadialGradient(x, y + 108, 0, x, y + 108, 39)
      spark.addColorStop(0, `rgba(246,192,109,${0.46 * reflection})`)
      spark.addColorStop(1, 'transparent')
      context.fillStyle = spark
      context.fillRect(x - 39, y + 69, 78, 78)
    }
    context.restore()
  }

  if (frame >= fadeStart) {
    const fade = ease(frame, fadeStart, endFrame - 1)
    context.fillStyle = `rgba(0,0,0,${fade})`
    context.fillRect(0, 0, width, height)
  }
}
