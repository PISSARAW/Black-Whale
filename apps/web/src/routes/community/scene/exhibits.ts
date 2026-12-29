import { paint } from './art'
import type { Room } from '../rooms'
type Pen = CanvasRenderingContext2D
const brass = '#eac280'
function portrait(c: Pen, i: number) {
  c.save()
  c.translate((i % 3) * 233 + 147, Math.floor(i / 3) * 280 + 177)
  c.fillStyle = ['#773844', '#8a5843', '#284b54'][i % 3]
  c.fillRect(-94, -116, 188, 234)
  c.strokeStyle = brass
  c.lineWidth = 5
  c.strokeRect(-95, -117, 190, 236)
  c.lineWidth = 1.5
  c.strokeRect(-88, -110, 176, 222)
  c.beginPath()
  c.arc(0, -14, 64, 0, Math.PI * 2)
  c.fillStyle = '#ffdc95'
  c.fill()
  c.fillStyle = '#132230'
  c.beginPath()
  c.ellipse(0, -21, 31, 44, 0.12, 0, Math.PI * 2)
  c.fill()
  c.beginPath()
  c.ellipse(0, 51, 63, 40, 0, Math.PI, Math.PI * 2)
  c.fill()
  c.fillRect(-14, 0, 28, 37)
  if (i % 2) c.fillRect(-47, -51, 94, 10)
  if (i % 3) c.fillRect(-33, -68, 66, 21)
  c.fillStyle = brass
  c.fillRect(-41, 76, 82, 9)
  c.restore()
}
function messages(c: Pen) {
  for (let i = 0; i < 10; i++) {
    c.save()
    c.translate(100 + (i % 4) * 175, 150 + Math.floor(i / 4) * 176)
    c.rotate(Math.sin(i * 42) * 0.14)
    c.fillStyle = i % 3 ? '#eddbad' : '#9ecab9'
    c.shadowColor = '#080c11'
    c.shadowBlur = 14
    c.fillRect(-70, -74, 140, 146)
    c.shadowBlur = 0
    c.fillStyle = '#964643'
    c.fillRect(-7, -72, 14, 14)
    c.fillStyle = '#3e4543'
    c.fillRect(-46, -36, 62, 7)
    for (let j = 0; j < 4; j++) c.fillRect(-46, j * 15 - 9, 79 + Math.cos(i * j) * 21, 3)
    c.restore()
  }
}
function game(c: Pen) {
  c.translate(384, 324)
  c.strokeStyle = brass
  for (let r = 108; r < 389; r += 64) {
    c.beginPath()
    c.arc(0, 0, r, 0, Math.PI * 2)
    c.stroke()
  }
  for (let i = 0; i < 3; i++) {
    c.save()
    c.translate((i - 1) * 142, Math.abs(i - 1) * 50)
    c.rotate((i - 1) * 0.34)
    c.fillStyle = '#f6d69d'
    c.fillRect(-97, -164, 194, 328)
    c.fillStyle = ['#632e64', '#12374a', '#854057'][i]
    c.fillRect(-90, -157, 180, 314)
    c.strokeRect(-82, -149, 164, 298)
    c.fillStyle = '#f6d69d'
    c.font = '116px Georgia'
    c.textAlign = 'center'
    c.fillText(['♜', '♞', '♛'][i], 0, 36)
    c.restore()
  }
}
export function display(room: Room) {
  return paint(768, 672, (c) => {
    c.fillStyle = room === 'games' ? '#272140' : '#193538'
    c.fillRect(0, 0, 768, 672)
    if (room === 'creators') for (let i = 0; i < 6; i++) portrait(c, i)
    else if (room === 'forum') messages(c)
    else game(c)
  })
}
