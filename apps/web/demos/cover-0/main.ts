import { paintedText } from '../cover-38/lettering'
import { drawPortraitCover } from './portraitCover'

function title(c: CanvasRenderingContext2D, move: number) {
  c.save()
  c.translate(540, 1370 + move * 85)
  c.scale(1 - 0.38 * move, 1 - 0.38 * move)
  c.translate(-540, -1370)
  paintedText(c, 'BLACK', {
    x: 540,
    y: 1290,
    size: 220,
    width: 932,
    fill: '#fff8ed',
    edge: '#ed7026',
  })
  paintedText(c, 'WHALE', {
    x: 540,
    y: 1465,
    size: 220,
    width: 932,
    fill: '#255795',
    edge: '#ed9026',
  })
  paintedText(c, '×', { x: 540, y: 1380, size: 213, width: 148, fill: '#ad3447', edge: '#48192d' })
  c.restore()
  c.globalAlpha = 1 - move
  c.fillStyle = '#15377a'
  c.beginPath()
  c.ellipse(907, 1040, 98, 57, 0, 0, 7)
  c.fill()
  paintedText(c, 'NO. 0', { x: 907, y: 1058, size: 49, width: 139, fill: 'white' })
  c.globalAlpha = 1
}

drawPortraitCover(title)
