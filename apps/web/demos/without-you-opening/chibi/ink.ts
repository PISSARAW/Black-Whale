export type Pen = CanvasRenderingContext2D
export type Point = readonly [number, number]
export const ink = '#392e48'
export const cream = '#fff0d9'
export const rose = '#f3d9e7'
export const mint = '#d6eadf'

export function smooth(start: number, stop: number, time: number) {
  const t = Math.min(1, Math.max(0, (time - start) / (stop - start)))
  return t * t * (3 - 2 * t)
}

export function path(
  pen: Pen,
  line: string,
  {
    fill,
    stroke = ink,
    width = 2.15,
  }: {
    fill?: string
    stroke?: string
    width?: number
  } = {},
) {
  const shape = new Path2D(line)
  if (fill) {
    pen.fillStyle = fill
    pen.fill(shape)
  }
  if (width > 0) {
    pen.strokeStyle = stroke
    pen.lineWidth = width
    pen.stroke(shape)
  }
}

export function oval(
  pen: Pen,
  at: Point,
  spec: { rx: number; ry: number; fill: string; outlined?: boolean },
) {
  const { rx, ry, fill, outlined } = spec
  pen.beginPath()
  pen.ellipse(...at, rx, ry, 0, 0, 2 * Math.PI)
  pen.fillStyle = fill
  pen.fill()
  if (outlined) {
    pen.strokeStyle = ink
    pen.lineWidth = 2.15
    pen.stroke()
  }
}

export function spark(pen: Pen, at: Point, style: { size: number; fill: string }) {
  pen.save()
  pen.translate(...at)
  pen.scale(style.size, style.size)
  path(pen, 'M0-1Q.19-.19 1 0Q.19.19 0 1Q-.19.19-1 0Q-.19-.19 0-1Z', { fill: style.fill, width: 0 })
  pen.restore()
}
