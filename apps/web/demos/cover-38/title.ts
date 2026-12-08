import { paintedText } from './lettering'
import { CATCH, CUT, PAPER, PUNCH, SEAT, ease, held } from './timing'

type Point = { x: number; y: number }
type Moment = { time: number; blades: Point; palm: Point; fist: Point }

const center = { x: 540, y: 1371 }
const crossLook = { x: 0, y: 66, size: 221, fill: '#e66139', edge: '#873e29' }
const titleFont = "1000 225px 'Arial Black', 'Arial', sans-serif"
const rows = [
  { word: 'BLACK', y: 1301, fill: '#17895b', edge: '#126744', direction: -1 },
  { word: 'WHALE', y: 1507, fill: '#b3c638', edge: '#178756', direction: 1 },
]

function rowLetters(context: CanvasRenderingContext2D, row: (typeof rows)[number], time: number) {
  const { word, y, fill, edge, direction } = row
  const lift = held(time, [PAPER + 0.03, PAPER + 0.62, PUNCH - 0.28, PUNCH + 0.34])
  const recovery = ease(time, 25.98, 29.25)
  const face = ease(time, PUNCH, PUNCH + 0.48)
  const distance = (face + ease(time, PUNCH + 0.4, PUNCH + 2.5) * 0.14) * (1 - recovery)
  const position = 1 - distance * 0.13
  const stripX = 540 + 35 * lift * direction
  const stripY = y + direction * lift * 67
  drawLiftedPaper(context, { x: stripX, y: stripY }, { lift, direction })
  context.font = titleFont
  const widths = [...word].map((letter) => context.measureText(letter).width)
  const ratio = 901 / widths.reduce((a, b) => a + b)
  let x = 89.5
  for (const [index, letter] of [...word].entries()) {
    const letterWidth = widths[index] * ratio
    const base = x + letterWidth / 2
    const shake = Math.sin(index * 3.4 + distance * 3)
    const pitch = (index - 2) * direction
    context.save()
    context.translate(
      stripX + (base - 540) * (1 + 0.48 * distance),
      stripY + direction * (lift * (index - 2) * 5 + distance * (76 + 38 * shake)),
    )
    context.rotate(pitch * (lift * 0.029 + distance * 0.135) + distance * shake * 0.12)
    context.transform(
      position + distance * 0.56,
      0,
      lift * direction * (0.18 - index * 0.035),
      1 - lift * 0.08 + distance * 0.26,
      0,
      0,
    )
    context.shadowColor = '#101a1888'
    context.shadowBlur = 20 * (lift + distance)
    context.shadowOffsetY = 14 * (lift + distance)
    paintedText(context, letter, { x: 0, y: 0, size: 225, width: letterWidth, fill, edge })
    context.restore()
    x += letterWidth
  }
}

function drawLiftedPaper(
  context: CanvasRenderingContext2D,
  at: Point,
  { lift, direction }: { lift: number; direction: number },
) {
  if (lift === 0) return
  context.save()
  context.translate(at.x, at.y)
  context.rotate(direction * 0.023 * lift)
  context.globalAlpha = 0.68 * lift
  const page = context.createLinearGradient(0, -180, 0, 27)
  page.addColorStop(0, '#d6e8d8')
  page.addColorStop(0.1, '#3f6458')
  page.addColorStop(0.84, '#2b4943')
  page.addColorStop(1, '#cfdeba')
  context.fillStyle = page
  context.shadowColor = '#101c1ce0'
  context.shadowBlur = 24 * lift
  context.shadowOffsetY = 13 * lift
  context.beginPath()
  context.moveTo(-468, -162)
  context.quadraticCurveTo(-38, -192, 468, -152)
  context.lineTo(459, 11)
  context.quadraticCurveTo(-26, 34, -458, 12)
  context.closePath()
  context.fill()
  context.restore()
}

function crossChunks(context: CanvasRenderingContext2D, { time, palm }: Moment) {
  const separation = ease(time, CUT, CUT + 0.44)
  const flight = held(time, [PAPER, PAPER + 0.9, PUNCH, PUNCH + 0.65])
  const scatter = held(time, [PUNCH, PUNCH + 0.53, 26.05, CATCH + 0.05])
  const catchApproach = ease(time, 25.85, CATCH)
  const replacement = ease(time, CATCH + 0.18, SEAT)
  const float = Math.sin(time * 4.7) * separation * (1 - replacement)
  for (const sign of [-1, 1]) {
    const x = center.x + sign * (34 * separation + 110 * flight + 238 * scatter)
    const y = center.y + sign * (36 * separation + 44 * flight - 108 * scatter) + float * 8
    const angle = sign * (0.15 * separation + 0.32 * flight + 0.69 * scatter)
    const heldX = sign === 1 ? x + (palm.x - 19 - x) * catchApproach : x
    const heldY = sign === 1 ? y + (palm.y - 36 - y) * catchApproach : y
    context.save()
    context.translate(
      heldX + (center.x - heldX) * replacement,
      heldY + (center.y - heldY) * replacement,
    )
    context.rotate(angle * (1 - replacement))
    context.scale(1 + scatter * 0.41, 1 + scatter * 0.41)
    context.beginPath()
    context.moveTo(-162, 162)
    context.lineTo(162, -162)
    context.lineTo(sign * 162, sign * 162)
    context.closePath()
    context.clip()
    paintedText(context, '×', crossLook)
    context.restore()
  }
}

function scissorsLight(context: CanvasRenderingContext2D, { time, blades }: Moment) {
  const sweep = held(time, [CUT - 0.26, CUT - 0.04, CUT + 0.13, CUT + 0.58])
  if (sweep === 0) return
  const cut = ease(time, CUT - 0.14, CUT + 0.2)
  context.save()
  context.globalAlpha = sweep
  context.strokeStyle = '#ecfff4'
  context.lineCap = 'round'
  context.shadowColor = '#42bdfb'
  context.shadowBlur = 30
  context.lineWidth = 6 + sweep * 9
  context.beginPath()
  context.moveTo(blades.x, blades.y)
  context.quadraticCurveTo(
    center.x - 234,
    center.y - 373,
    center.x - 124 + cut * 254,
    center.y + 104 - cut * 211,
  )
  context.stroke()
  context.restore()
}

function paperWave(context: CanvasRenderingContext2D, { time, palm }: Moment) {
  const main = ease(time, PAPER, PAPER + 0.74)
  if (main === 0 || main === 1) return
  const life = Math.sin(Math.PI * main)
  const x = palm.x * (1 - main) + center.x * main
  const y = palm.y * (1 - main) + (center.y - 40) * main
  const radius = 36 + 450 * main
  context.save()
  context.globalAlpha = 0.87 * life
  context.lineWidth = 9 - 5 * main
  context.shadowColor = '#7ce9ff'
  context.shadowBlur = 34
  context.strokeStyle = '#ddfbff'
  context.beginPath()
  context.ellipse(x, y, radius, radius * 0.64, -0.22, 0, 2 * Math.PI)
  context.stroke()
  context.globalAlpha = 0.51 * life
  context.beginPath()
  context.ellipse(x, y, radius * 0.78, radius * 0.5, -0.22, 0, 2 * Math.PI)
  context.stroke()
  context.restore()
}

function typeLight(context: CanvasRenderingContext2D, { time, fist }: Moment) {
  const power = held(time, [5.4, 6.8, 9.7, 10.1])
  if (power === 0) return
  const beam = context.createRadialGradient(fist.x, fist.y, 13, fist.x, fist.y, 355)
  beam.addColorStop(0, `rgba(132,209,255,${power * 0.68})`)
  beam.addColorStop(1, 'rgba(116,204,255,0)')
  context.save()
  context.fillStyle = beam
  context.globalCompositeOperation = 'screen'
  context.fillRect(50, 1050, 980, 465)
  context.restore()
}

export function animatedTitle(context: CanvasRenderingContext2D, moment: Moment) {
  const { time } = moment
  const behind = time >= PAPER + 0.26 && time < PUNCH + 0.15
  if (behind) crossChunks(context, moment)
  rows.forEach((row) => rowLetters(context, row, time))
  if (!behind) crossChunks(context, moment)
  typeLight(context, moment)
  scissorsLight(context, moment)
  paperWave(context, moment)
}
