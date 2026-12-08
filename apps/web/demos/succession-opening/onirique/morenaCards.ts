import * as T from 'three'
import { ANSWER_CARD_STOCK, CARD_STOCK, cardFaceSvg } from '$lib/tour/cardArt'
import type { CardFace } from '$lib/tour/morena'

const labels = {
  yes: 'YES',
  no: 'NO',
  joker: 'JOKER',
  back: 'R',
  x: 'X',
  goal: 'AIM',
  power: 'POWER',
  contract: 'DEAL',
} satisfies Partial<Record<CardFace, string>>
type Face = keyof typeof labels

function stock(color: string) {
  const canvas = document.createElement('canvas')
  canvas.width = 240
  canvas.height = 344
  const ink = canvas.getContext('2d')!
  ink.fillStyle = color
  ink.fillRect(0, 0, canvas.width, canvas.height)
  ink.strokeStyle = '#e6d0b1'
  ink.lineWidth = 5
  ink.strokeRect(9, 9, 222, 326)
  const texture = new T.CanvasTexture(canvas)
  texture.colorSpace = T.SRGBColorSpace
  return { canvas, ink, texture }
}

const reverse = stock('#543340')
reverse.ink.strokeStyle = '#c6a889'
for (const size of [37, 58]) {
  const { ink } = reverse
  ink.beginPath()
  ink.moveTo(120, 171 - 1.36 * size)
  ink.lineTo(120 + size, 171)
  ink.lineTo(120, 171 + 1.36 * size)
  ink.lineTo(120 - size, 171)
  ink.closePath()
  ink.stroke()
}

const faces = new Map<Face, T.CanvasTexture>()
export const morenaCardsReady = Promise.all(
  (Object.keys(labels) as Face[]).map(async (face) => {
    const { ink, texture } = stock(ANSWER_CARD_STOCK[face] ?? CARD_STOCK)
    const drawing = new Image()
    drawing.src = cardFaceSvg(face, '#261824')
    await drawing.decode()
    ink.drawImage(drawing, 24, 27, 192, 265)
    ink.fillStyle = '#2c1d28'
    ink.fillRect(21, 278, 198, 42)
    ink.fillStyle = '#f2e3ca'
    ink.textAlign = 'center'
    ink.font = 'bold 26px Georgia'
    ink.fillText(labels[face], 120, 307)
    texture.needsUpdate = true
    faces.set(face, texture)
  }),
)

const geometry = new T.PlaneGeometry(0.089, 0.124)
export function morenaCard(face: Face, faceUp = true) {
  const card = new T.Group()
  const front = new T.Mesh(geometry, new T.MeshBasicMaterial({ map: faces.get(face) }))
  const back = new T.Mesh(geometry, new T.MeshBasicMaterial({ map: reverse.texture }))
  front.position.z = 0.002
  back.position.z = -0.002
  back.rotation.y = Math.PI
  card.add(front, back)
  if (!faceUp) card.rotation.x = Math.PI / 2
  return card
}
