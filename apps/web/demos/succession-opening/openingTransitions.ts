type Context = CanvasRenderingContext2D
type Point = readonly [number, number]
type Pair = readonly [CanvasImageSource, CanvasImageSource]
type Contour = readonly Point[]
type Color = readonly [number, number, number]

const cut = 120
const lead = 6
const tail = 7

export function transitionAt(frame: number) {
  return frame > cut - lead && frame < cut + tail ? { outgoing: 0, incoming: 1 } : null
}

function midpoint(a: Point, b: Point): Point {
  return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
}

function basis(rim: Contour) {
  const center = midpoint(midpoint(rim[0], rim[2]), midpoint(rim[1], rim[3]))
  return new DOMMatrix([
    (rim[0][0] - rim[2][0]) / 2,
    (rim[0][1] - rim[2][1]) / 2,
    (rim[1][0] - rim[3][0]) / 2,
    (rim[1][1] - rim[3][1]) / 2,
    center[0],
    center[1],
  ])
}

function mixColor(from: Color, to: Color, amount: number) {
  return `rgb(${from.map((value, i) => Math.round(value + (to[i] - value) * amount)).join(' ')})`
}

function drawRim(context: Context, target: DOMMatrix, phase: number) {
  context.save()
  context.transform(target.a, target.b, target.c, target.d, target.e, target.f)
  const halfWidth = 0.17 - 0.108 * phase
  const halfHeight = 0.136 - 0.068 * phase

  // The hole and the painted metal share the same moving perimeter.
  context.beginPath()
  context.ellipse(0, 0, 1 + halfWidth, 1 + halfHeight, 0, 0, 2 * Math.PI)
  context.fillStyle = mixColor([7, 15, 25], [7, 4, 3], phase)
  context.fill()

  const shade = context.createLinearGradient(-0.88, 0, 0.87, 0)
  shade.addColorStop(0, mixColor([173, 195, 220], [149, 83, 37], phase))
  shade.addColorStop(0.52, mixColor([153, 175, 202], [201, 127, 62], phase))
  shade.addColorStop(1, mixColor([141, 163, 188], [225, 148, 77], phase))
  context.ellipse(0, 0, 1 - halfWidth, 1 - halfHeight, 0, 0, 2 * Math.PI)
  context.fillStyle = shade
  context.fill('evenodd')
  context.restore()
}

export function morphRims(
  context: Context,
  plates: Pair,
  options: { contours: [Contour, Contour]; frame: number; width: number; height: number },
) {
  const raw = (options.frame - cut + lead) / (lead + tail)
  const phase = raw * raw * (3 - 2 * raw)
  const [outside, inside] = options.contours
  const blended = outside.map(([x, y], i): Point => [
    x + (inside[i][0] - x) * phase,
    y + (inside[i][1] - y) * phase,
  ])
  context.drawImage(plates[options.frame < cut ? 0 : 1], 0, 0, options.width, options.height)
  drawRim(context, basis(blended), phase)
}
