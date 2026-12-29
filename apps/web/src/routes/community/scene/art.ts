import * as T from 'three'

type Ink = CanvasRenderingContext2D
export function paint(width: number, height: number, draw: (ctx: Ink) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  draw(canvas.getContext('2d')!)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}
function gradient(c: Ink, h: number, stops: [number, string][]) {
  const g = c.createLinearGradient(0, 0, 0, h)
  for (const [at, color] of stops) g.addColorStop(at, color)
  return g
}
function seed() {
  let x = 101
  return () => {
    x = (x * 16807) % 2147483647
    return x / 2147483647
  }
}
function circle(c: Ink, r: number) {
  c.beginPath()
  c.arc(0, 0, r, 0, Math.PI * 2)
}
export function horizon() {
  return paint(4096, 1024, (c) => {
    const rand = seed()
    c.fillStyle = gradient(c, 1024, [
      [0, '#1d3056'],
      [0.21, '#636895'],
      [0.36, '#cf8a85'],
      [0.47, '#ffd695'],
      [0.5, '#fff0c1'],
      [0.501, '#b17f73'],
      [0.57, '#375569'],
      [1, '#0e2939'],
    ])
    c.fillRect(0, 0, 4096, 1024)
    for (let i = 0; i < 220; i++) {
      c.fillStyle = 'rgba(255,235,214,' + rand() * 0.75 + ')'
      c.fillRect(rand() * 4096, rand() * 300, 1 + rand() * 2, 1.4)
    }
    for (let i = 0; i < 80; i++) {
      const x = rand() * 4096,
        y = rand() * 290 + 180
      c.fillStyle = 'rgba(100,77,106,' + rand() * 0.23 + ')'
      c.beginPath()
      c.ellipse(x, y, rand() * 180 + 30, rand() * 11, 0, 0, Math.PI * 2)
      c.fill()
    }
    for (let i = 0; i < 3400; i++) {
      c.fillStyle = 'rgba(255,226,194,' + rand() * 0.37 + ')'
      c.fillRect(rand() * 4096, 512 + rand() * 240, rand() * 55, rand() * 1.8)
    }
  })
}
function parquet(c: Ink) {
  const rand = seed()
  const oak = ['#9d6242', '#8c5137', '#94593e', '#a66945', '#935b43', '#ac6a43']
  for (let y = 0; y < 2050; y += 37) {
    for (let x = -Math.floor(rand() * 250); x < 2048; x += 256) {
      c.fillStyle = oak[Math.floor(rand() * oak.length)]
      c.fillRect(x, y, 256, 37)
      c.strokeStyle = '#45281ebb'
      c.lineWidth = 1.5
      c.strokeRect(x, y, 256, 37)
      for (let j = 0; j < 20; j++) {
        c.fillStyle = rand() < 0.4 ? '#efae741f' : '#3017081b'
        c.fillRect(x + rand() * 100, y + rand() * 36, rand() * 150, rand() * 1.6)
      }
    }
  }
}
function compassRadius(index: number) {
  return index % 2 ? 175 : index % 4 ? 285 : 405
}
export function compass() {
  return paint(2048, 2048, (c) => {
    parquet(c)
    c.translate(1024, 1024)
    const gold = '#eac78a'
    const ring = (r: number, w: number, color: string) => {
      circle(c, r)
      c.strokeStyle = color
      c.lineWidth = w
      c.stroke()
    }
    ring(767, 122, '#133b42')
    ring(767, 94, '#235056')
    for (const r of [693, 705, 722, 808, 828, 841, 936, 945]) ring(r, 3, gold)
    for (let i = 0; i < 120; i++) {
      c.rotate(Math.PI / 60)
      c.fillStyle = i % 5 ? gold : '#f0dab2'
      c.fillRect(-1.5, 730, 3, i % 5 ? 14 : 67)
    }
    circle(c, 460)
    c.fillStyle = '#153743'
    c.fill()
    for (const r of [134, 220, 325, 355, 432, 454, 465]) ring(r, 3, gold)
    for (let i = 0; i < 32; i++) {
      c.rotate(Math.PI / 16)
      const r = compassRadius(i)
      for (const side of [-1, 1]) {
        c.beginPath()
        c.moveTo(0, 32)
        c.lineTo(side * 40, 117)
        c.lineTo(0, r)
        c.closePath()
        c.fillStyle = side < 0 ? '#c7934b' : '#f3d9a1'
        c.fill()
        c.strokeStyle = '#7d552a'
        c.lineWidth = 1
        c.stroke()
      }
      c.fillStyle = gold
      c.fillRect(-2, 375, 4, 36)
    }
    circle(c, 79)
    c.fillStyle = '#234d51'
    c.fill()
    ring(70, 4, gold)
    c.font = 'bold 62px Georgia'
    c.fillStyle = gold
    c.textAlign = 'center'
    c.fillText('BW', 0, 20)
  })
}
function silhouette(c: Ink) {
  c.fillStyle = '#102331'
  c.beginPath()
  c.moveTo(-384, 4)
  c.bezierCurveTo(-360, -148, -198, -122, -92, -85)
  c.bezierCurveTo(134, -13, 163, 43, 261, -27)
  c.quadraticCurveTo(279, -137, 400, -128)
  c.quadraticCurveTo(384, -64, 315, -21)
  c.quadraticCurveTo(407, -16, 428, 42)
  c.quadraticCurveTo(350, 62, 272, 5)
  c.bezierCurveTo(163, 140, -290, 145, -384, 4)
  c.fill()
  c.fillStyle = '#254355'
  c.beginPath()
  c.moveTo(-110, 23)
  c.quadraticCurveTo(-48, 25, 20, 157)
  c.quadraticCurveTo(-88, 134, -110, 23)
  c.fill()
  c.fillStyle = '#ffe8aa'
  c.fillRect(-252, -9, 9, 7)
}
export function mural() {
  return paint(1024, 640, (c) => {
    c.fillStyle = gradient(c, 640, [
      [0, '#081730'],
      [0.3, '#28667d'],
      [0.62, '#ffc586'],
      [0.63, '#19405b'],
      [1, '#071424'],
    ])
    c.fillRect(0, 0, 1024, 640)
    c.translate(512, 250)
    const rand = seed()
    for (let i = 0; i < 130; i++) {
      c.fillStyle = '#ffe6bcaa'
      c.fillRect(rand() * 1024 - 512, rand() * 260 - 250, rand() * 4, 2)
    }
    for (let i = 0; i < 145; i++) {
      c.fillStyle = i % 4 ? '#5ea0ae99' : '#ffdba366'
      c.fillRect(rand() * 1040 - 540, 155 + rand() * 208, rand() * 200, rand() * 5)
    }
    circle(c, 168)
    c.fillStyle = '#ffe0a6'
    c.fill()
    for (const r of [182, 187, 209]) {
      circle(c, r)
      c.strokeStyle = '#fff0c988'
      c.lineWidth = 2
      c.stroke()
    }
    c.save()
    c.rotate(0.14)
    silhouette(c)
    c.restore()
    c.fillStyle = '#ffe7ab'
    c.font = '54px Georgia'
    c.textAlign = 'center'
    c.fillText('B L A C K   W H A L E', 0, 291)
    c.strokeStyle = '#e6c399'
    c.strokeRect(-494, -232, 988, 604)
  })
}

export function radial() {
  return paint(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 63)
    g.addColorStop(0, '#fff')
    g.addColorStop(0.24, '#ffffff70')
    g.addColorStop(1, '#ffffff00')
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
  })
}
