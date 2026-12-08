import { theShip } from '../../src/lib/tour/blueprint'

export function drawMangaSection(pen: CanvasRenderingContext2D, chapter: string) {
  const { width, height } = pen.canvas
  const w = width / 1000
  const h = height / 580
  pen.save()
  pen.scale(w, h)
  pen.fillStyle = '#ecebea'
  pen.fillRect(0, 0, 1000, 580)
  pen.fillStyle = '#a4a4a4'
  pen.fillRect(0, 348, 1000, 232)
  pen.strokeStyle = '#555'
  pen.lineWidth = 2
  pen.beginPath()
  pen.moveTo(0, 348)
  pen.lineTo(1000, 348)
  pen.stroke()

  const shell = new Path2D(
    'M86 374 C80 302 149 224 256 174 Q339 125 452 119 L594 119 Q700 136 775 188 Q897 270 914 455 L754 455 L723 498 L311 498 L273 450 L136 450 Q84 425 86 374Z',
  )
  pen.fillStyle = '#e2e0d9'
  pen.fill(shell)
  pen.save()
  pen.clip(shell)
  for (let y = 136; y < 500; y += 12) {
    pen.strokeStyle = '#878683'
    pen.lineWidth = 1.1
    pen.beginPath()
    pen.moveTo(95, y)
    pen.lineTo(903, y)
    pen.stroke()
  }
  if (chapter !== '378') sectionSpaces(pen)
  for (const [y, n] of [
    [120, 1],
    [190, 2],
    [259, 3],
    [331, 4],
    [452, 5],
  ]) {
    pen.fillStyle = '#242424'
    pen.fillRect(80, y, 840, 7)
    if (n === 1) continue
    pen.font = '700 36px system-ui'
    pen.textAlign = 'center'
    pen.strokeStyle = '#f0efea'
    pen.lineWidth = 8
    pen.strokeText(String(n), 495, y - 8)
    pen.fillText(String(n), 495, y - 8)
  }
  pen.restore()
  pen.strokeStyle = '#131313'
  pen.lineWidth = 9
  pen.stroke(shell)

  pen.fillStyle = '#e2e0d9'
  pen.beginPath()
  pen.moveTo(393, 118)
  pen.lineTo(375, 89)
  pen.lineTo(451, 89)
  pen.lineTo(469, 67)
  pen.lineTo(541, 67)
  pen.lineTo(565, 93)
  pen.lineTo(608, 93)
  pen.lineTo(598, 118)
  pen.closePath()
  pen.fill()
  pen.lineWidth = 4
  pen.stroke()
  pen.fillStyle = '#232323'
  pen.font = '700 28px system-ui'
  pen.fillText('1', 490, 103)
  pen.restore()
}

function sectionSpaces(pen: CanvasRenderingContext2D) {
  const ship = theShip()
  let placed = 0
  for (const room of ship.spaces.values()) {
    if (placed > 280) break
    const tier = ship.tiers.find((deck) => deck.id === room.tierId)
    if (!tier || room.footprint.length < 3) continue
    const points = room.footprint.map(([x]) => x)
    const x = 496 + Math.min(...points) * 2.65
    const width = Math.max(2, (Math.max(...points) - Math.min(...points)) * 2.65)
    const y = 476 - tier.elevation * 2.35 - (placed % 4) * 12
    pen.fillStyle = placed % 3 === 0 ? '#444' : '#96938a'
    pen.fillRect(x, y, width, 8)
    placed++
  }
}
