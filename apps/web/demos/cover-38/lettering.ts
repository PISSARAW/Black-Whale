export function paintedText(
  context: CanvasRenderingContext2D,
  text: string,
  style: {
    x: number
    y: number
    size: number
    fill: string
    edge?: string
    width?: number
  },
) {
  context.save()
  context.font = `1000 ${style.size}px 'Arial Black', 'Arial', sans-serif`
  context.textAlign = 'center'
  context.textBaseline = 'alphabetic'
  context.translate(style.x, style.y)
  const scale = style.width ? style.width / context.measureText(text).width : 1
  context.scale(scale, 1)
  if (style.edge) {
    context.lineJoin = 'round'
    context.lineWidth = 12
    context.strokeStyle = style.edge
    context.strokeText(text, 0, 0)
    context.lineWidth = 5
    context.strokeStyle = '#fffdf1'
    context.strokeText(text, 0, 0)
  }
  context.fillStyle = style.fill
  context.fillText(text, 0, 0)
  context.restore()
}
