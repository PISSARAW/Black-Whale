import { ease } from './cast'
import { reunionHandoff } from './escapeWithdrawal'
import { captions, title } from './withoutYouScore.json'

export function withoutYouCaptions(image: CanvasRenderingContext2D, t: number, border: number) {
  const line = captions.find(({ show }) => t >= show[0]! && t < show[1]!)
  const showsTitle = t >= title.at
  if (!line && !showsTitle) return
  const { width, height } = image.canvas
  const alpha = line
    ? ease(line.show[0]!, line.show[0]! + 0.2, t) *
      (1 - ease(line.show[1]! - 0.18, line.show[1]!, t))
    : ease(title.at, title.at + 0.38, t) * (1 - ease(20.06, 20.78, t))
  image.save()
  image.globalAlpha = alpha
  image.font = `${Math.round(height * (showsTitle ? 0.039 : 0.028))}px Georgia, serif`
  image.fillStyle = '#eee4d3'
  image.textAlign = 'center'
  image.textBaseline = 'middle'
  const rows = (line?.caption ?? title.caption).split('\n')
  const dy = height * 0.032
  rows.forEach((row, index) => {
    image.fillText(
      row,
      width / 2,
      height - border * 0.48 + (index - (rows.length - 1) / 2) * dy,
      width * 0.91,
    )
  })
  image.restore()
}

export function justiceCaptions(image: CanvasRenderingContext2D, t: number, border: number) {
  if (t < 0.88) {
    withoutYouCaptions(image, reunionHandoff + t, border)
    return
  }
  if (t >= 3.82) return
  location(image, border, {
    alpha: ease(0.97, 1.31, t) * (1 - ease(3.44, 3.81, t)),
    text: 'Day 9 · Tier 2 · Justice Bureau',
  })
}

export function dayTenCaption(image: CanvasRenderingContext2D, t: number, border: number) {
  if (t < 2.06 || t >= 5.18) return
  location(image, border, {
    alpha: ease(2.06, 2.37, t) * (1 - ease(4.78, 5.18, t)),
    text: 'Day 10 · Justice Bureau · Room 1010',
  })
}

export function finaleCaptions(image: CanvasRenderingContext2D, t: number, border: number) {
  for (const [start, text] of [
    [83, 'Day 11 · 06:00 · Justice Bureau'],
    [232, 'Day 12 · 08:00 · Witness Protection'],
  ] as const) {
    const elapsed = t - start
    if (elapsed < 0 || elapsed >= 4.2) continue
    location(image, border, {
      text,
      alpha: ease(0, 0.34, elapsed) * (1 - ease(3.72, 4.2, elapsed)),
    })
  }
}

function location(
  image: CanvasRenderingContext2D,
  border: number,
  card: { alpha: number; text: string },
) {
  const { height, width } = image.canvas
  image.save()
  image.globalAlpha = card.alpha
  image.font = `${Math.round(height * 0.026)}px Georgia, serif`
  image.textAlign = 'center'
  image.textBaseline = 'middle'
  image.fillStyle = '#eee4d3'
  image.fillText(card.text, width / 2, border * 0.55, width * 0.9)
  image.restore()
}
