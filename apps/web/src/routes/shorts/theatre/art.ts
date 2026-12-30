import * as T from 'three'
import { paint } from '../../community/scene/art'
import { numberLabel, type Show } from '../programme'

type Ink = CanvasRenderingContext2D
const tau = Math.PI * 2
function rand() {
  let n = 571
  return () => {
    n = (n * 16807) % 2147483647
    return n / 2147483647
  }
}
function line(ctx: Ink, points: number[][]) {
  ctx.beginPath()
  for (const [x, y] of points) ctx.lineTo(x, y)
  ctx.stroke()
}
function orbit(c: Ink, r: number, width: number) {
  c.lineWidth = width
  c.beginPath()
  c.arc(0, 0, r, 0, tau)
  c.stroke()
}
export function carpet() {
  return paint(1536, 1536, (c) => {
    const random = rand()
    c.translate(768, 768)
    const dye = c.createRadialGradient(0, 0, 50, 0, 0, 770)
    dye.addColorStop(0, '#1c1826')
    dye.addColorStop(0.68, '#421128')
    dye.addColorStop(0.9, '#841932')
    dye.addColorStop(0.99, '#321022')
    c.fillStyle = dye
    c.fillRect(-770, -770, 1540, 1540)
    c.strokeStyle = '#e2a04b'
    for (const r of [197, 202, 210, 664, 668, 714, 720, 736, 749, 755])
      orbit(c, r, r % 2 ? 5 : 1.75)
    for (let i = 0; i < 60; i++) {
      c.rotate(tau / 60)
      c.lineWidth = 1.6
      c.strokeStyle = '#efb45e'
      line(c, [
        [0, 674],
        [25, 691],
        [0, 708],
        [-25, 691],
        [0, 674],
        [0, 708],
      ])
      line(c, [
        [-25, 691],
        [25, 691],
      ])
      c.strokeStyle = '#d57b4e57'
      line(c, [
        [0, 217],
        [-17, 490],
        [0, 653],
        [17, 490],
        [0, 217],
      ])
      if (i % 3 === 0)
        line(c, [
          [0, 49],
          [-16, 88],
          [0, 190],
          [16, 88],
          [0, 49],
        ])
    }
    for (let i = 0; i < 60000; i++) {
      c.fillStyle = random() > 0.5 ? '#fcc59024' : '#09061629'
      c.fillRect(random() * 1536 - 768, random() * 1536 - 768, 2, 2)
    }
  })
}
export function ceiling() {
  return paint(1024, 1024, (c) => {
    const random = rand()
    c.translate(512, 512)
    const sky = c.createRadialGradient(0, 0, 20, 0, 0, 520)
    sky.addColorStop(0, '#336079')
    sky.addColorStop(0.72, '#17243e')
    sky.addColorStop(1, '#0a0c1a')
    c.fillStyle = sky
    c.fillRect(-512, -512, 1024, 1024)
    for (let i = 0; i < 1850; i++) {
      const s = random() * 1.8
      c.fillStyle = 'rgba(228,222,193,' + random() + ')'
      c.fillRect(random() * 1024 - 512, random() * 1024 - 512, s, s)
    }
    c.strokeStyle = '#d9b46992'
    for (let i = 0; i < 40; i++) {
      c.rotate(tau / 40)
      line(c, [
        [0, 55],
        [-23, 292],
        [0, 421],
        [23, 292],
        [0, 55],
      ])
    }
    for (const r of [65, 170, 290, 295, 426, 436]) orbit(c, r, 1.4)
  })
}
export function plaque(index: number) {
  return paint(384, 134, (c) => {
    c.fillStyle = '#160f17'
    c.fillRect(0, 0, 384, 134)
    c.strokeStyle = '#eab678'
    c.lineWidth = 4
    c.strokeRect(4, 4, 376, 126)
    c.fillStyle = '#ffe2a1'
    c.font = 'bold 92px Georgia, serif'
    c.textAlign = 'center'
    c.fillText(numberLabel(index), 192, 99)
    for (const x of [66, 318]) {
      c.save()
      c.translate(x, 67)
      c.rotate(Math.PI / 4)
      c.fillRect(-9, -9, 18, 18)
      c.restore()
    }
  })
}
function title(c: Ink, show: Show) {
  const shade = c.createLinearGradient(0, 0, 0, 960)
  shade.addColorStop(0, '#07091764')
  shade.addColorStop(0.34, '#08051404')
  shade.addColorStop(0.58, '#10041400')
  shade.addColorStop(0.92, '#080510d9')
  shade.addColorStop(1, '#06040cff')
  c.fillStyle = shade
  c.fillRect(0, 0, 540, 960)
  c.textAlign = 'center'
  c.fillStyle = '#ffe6b8'
  c.font = '600 22px "Barlow Condensed", sans-serif'
  c.letterSpacing = '5px'
  c.fillText(show.category.toUpperCase(), 270, 65, 472)
  c.letterSpacing = '0px'
  const [main, sub] = show.title.split(' · ')
  c.fillStyle = '#fff9ea'
  c.font = 'bold 60px "Barlow Condensed",sans-serif'
  const text = main.toUpperCase()
  if (c.measureText(text).width > 630 && !sub) {
    const split = text.indexOf(' ', Math.floor(text.length * 0.39))
    c.fillText(text.slice(0, split), 270, 791, 485)
    c.fillText(text.slice(split + 1), 270, 851, 485)
  } else c.fillText(text, 270, sub ? 814 : 850, 488)
  c.font = 'italic 31px Georgia,serif'
  if (sub) c.fillText(sub, 270, 865, 470)
  c.strokeStyle = '#ffdc8c'
  c.lineWidth = 2
  line(c, [
    [190, 908],
    [350, 908],
  ])
}
export function poster(show?: Show) {
  const map = paint(540, 960, (c) => {
    c.fillStyle = '#101727'
    c.fillRect(0, 0, 540, 960)
    c.translate(270, 480)
    c.strokeStyle = '#d39653'
    c.lineWidth = 3
    for (let i = 0; i < 12; i++) {
      c.rotate(tau / 12)
      line(c, [
        [0, 46],
        [42, 94],
        [0, 214],
        [-42, 94],
        [0, 46],
      ])
    }
    orbit(c, 225, 2)
    orbit(c, 237, 1)
    c.resetTransform()
    if (show) title(c, show)
  })
  let disposed = false
  const image = new Image()
  if (show) {
    image.onload = async () => {
      await document.fonts.ready
      if (disposed) return
      const c = (map.image as HTMLCanvasElement).getContext('2d')!
      c.drawImage(image, 0, 0, 540, 960)
      title(c, show)
      map.needsUpdate = true
    }
    image.src = show.poster
  }
  map.addEventListener('dispose', () => {
    disposed = true
    image.onload = null
  })
  return map
}
export function dust(scene: T.Scene) {
  const random = rand()
  const data = Array.from({ length: 460 }, () => {
    const r = 4 + random() * 5,
      a = random() * tau
    return new T.Vector3(r * Math.sin(a), random() * 7, r * Math.cos(a))
  })
  const geometry = new T.BufferGeometry().setFromPoints(data)
  const material = new T.PointsMaterial({
    color: 0xffe6b3,
    size: 0.016,
    opacity: 0.58,
    transparent: true,
    depthWrite: false,
  })
  const motes = new T.Points(geometry, material)
  scene.add(motes)
  return {
    move(time: number) {
      motes.rotation.y = time * 0.012
      motes.position.y = Math.sin(time * 0.49) * 0.13
    },
    dispose() {
      geometry.dispose()
      material.dispose()
    },
  }
}
