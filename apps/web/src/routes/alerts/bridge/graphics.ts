import * as T from 'three'
import { paint } from '../../community/scene/art'
import type { Stats, Station } from '../watch'
type Ink = CanvasRenderingContext2D
const tau = Math.PI * 2
function seed() {
  let v = 72
  return () => (v = (v * 16807) % 2147483647) / 2147483647
}
function stripes(c: Ink, size: number, step: number) {
  c.lineWidth = 1
  for (let i = 0; i < size; i += step) {
    c.beginPath()
    c.moveTo(i, 0)
    c.lineTo(i, size)
    c.moveTo(0, i)
    c.lineTo(size, i)
    c.stroke()
  }
}
function orb(c: Ink, r: number) {
  c.beginPath()
  c.arc(0, 0, r, 0, tau)
}
function atmosphere(c: Ink) {
  const sky = c.createLinearGradient(0, 0, 0, 1280)
  for (const [at, color] of [
    [0, '#132943'],
    [0.27, '#385780'],
    [0.39, '#987794'],
    [0.466, '#fc9571'],
    [0.51, '#ffd895'],
    [0.511, '#956674'],
    [0.58, '#325575'],
    [0.77, '#0e354d'],
    [1, '#0b2835'],
  ] as const)
    sky.addColorStop(at, color)
  c.fillStyle = sky
  c.fillRect(0, 0, 4096, 1280)
  const r = seed()
  for (let n = 0; n < 185; n++) {
    const x = r() * 4096,
      y = 255 + r() * 388,
      w = 20 + r() * 294,
      h = 4 + r() * 50
    c.fillStyle = n % 4 === 0 ? '#ffd4a328' : '#3e3a6529'
    c.beginPath()
    c.moveTo(x, y)
    for (let i = 0; i <= 30; i++)
      c.lineTo(
        x + (i * w) / 30,
        y - h * Math.sin((Math.PI * i) / 30) * (0.4 + r() * 0.13 + Math.sin(i * 0.47) * 0.17),
      )
    c.closePath()
    c.fill()
  }
  const sun = c.createRadialGradient(2715, 478, 5, 2715, 478, 460)
  sun.addColorStop(0, '#ffffea')
  sun.addColorStop(0.12, '#ffdea4ce')
  sun.addColorStop(0.4, '#ff9b555d')
  sun.addColorStop(1, '#ff8b4700')
  c.fillStyle = sun
  c.fillRect(0, 0, 4096, 655)
  c.fillStyle = '#fffee4'
  c.beginPath()
  c.arc(2715, 478, 44, 0, tau)
  c.fill()
  coastline(c, r)
}
function coastline(c: Ink, r: () => number) {
  for (let k = 0; k < 4; k++) {
    const start = [0, 1160, 3060, 3550][k],
      w = [1230, 600, 710, 580][k]
    c.fillStyle = k % 2 ? '#69496286' : '#423955ac'
    c.beginPath()
    c.moveTo(start, 655)
    let v = 0
    for (let i = 0; i <= w; i += 5) {
      v = 0.9 * v + (r() - 0.5) * 8
      c.lineTo(
        start + i,
        655 - Math.sin((i / w) * Math.PI) * (35 + v + 19 * Math.sin(i / 64) + 6 * Math.cos(i / 25)),
      )
    }
    c.closePath()
    c.fill()
  }
  for (let i = 0; i < 20000; i++) {
    const y = r() ** 2 * 625,
      x = r() * 4096
    const glint = Math.abs(x - 2715) < r() * (56 + y * 0.55)
    c.fillStyle = glint ? '#ffcd8fb8' : r() > 0.42 ? '#ffc9a031' : '#061c3830'
    c.fillRect(x, 655 + y, 2 + r() * (17 + y * 0.28), 0.5 + r() * (2 + y * 0.01))
  }
  for (let i = 0; i < 12; i++) {
    const x = 1050 + 1100 * r(),
      y = 420 + r() * 155
    c.strokeStyle = '#403346'
    c.lineWidth = 2
    c.beginPath()
    c.moveTo(x - 12, y)
    c.quadraticCurveTo(x - 4, y, x, y + 5)
    c.quadraticCurveTo(x + 4, y - 2, x + 10, y - 2)
    c.stroke()
  }
}
export function sunset() {
  const material = new T.MeshBasicMaterial({
    map: paint(4096, 1280, atmosphere),
    side: T.DoubleSide,
  })
  const sky = new T.Mesh(new T.PlaneGeometry(128, 40), material)
  sky.position.set(0, 3, -48)
  return sky
}
export function steel() {
  const tex = paint(1024, 1024, (c) => {
    const r = seed()
    c.fillStyle = '#0d1924'
    c.fillRect(0, 0, 1024, 1024)
    for (let i = 0; i < 4; i++) {
      const x = (i % 2) * 512,
        y = Math.floor(i / 2) * 512
      c.save()
      c.translate(x, y)
      const g = c.createLinearGradient(0, 0, 512, 512)
      g.addColorStop(0, '#48606c')
      g.addColorStop(1, '#1c3443')
      c.fillStyle = g
      c.beginPath()
      c.roundRect(4, 4, 504, 504, 20)
      c.fill()
      c.strokeStyle = '#a5d7e84a'
      c.lineWidth = 3
      c.stroke()
      c.fillStyle = '#081720'
      for (const a of [24, 488])
        for (const b of [24, 488]) {
          c.beginPath()
          c.arc(a, b, 5, 0, tau)
          c.fill()
        }
      if (i === 2) for (let k = 0; k < 16; k++) c.fillRect(140 + 15 * k, 423, 7, 48)
      c.restore()
    }
    c.globalAlpha = 0.05
    c.fillStyle = '#c2dfdf'
    for (let i = 0; i < 18000; i++) c.fillRect(r() * 1024, r() * 1024, 1 + r() * 48, r() * 2)
  })
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  tex.repeat.set(5, 5)
  return tex
}
export function dial() {
  return paint(1024, 1024, (c) => {
    c.fillStyle = '#061d2a'
    c.fillRect(0, 0, 1024, 1024)
    c.strokeStyle = '#216471'
    stripes(c, 1024, 32)
    c.translate(512, 512)
    for (const n of [60, 120, 180, 240, 300, 360, 420, 439, 480, 500]) {
      c.strokeStyle = n > 420 ? '#79f8de' : '#3fabb7'
      c.lineWidth = n > 420 ? 3 : 2
      orb(c, n)
      c.stroke()
    }
    c.fillStyle = '#9fffee'
    c.textAlign = 'center'
    c.font = 'bold 20px monospace'
    for (let i = 0; i < 180; i++) {
      c.fillRect(-1, -493, 2, i % 5 ? 10 : 21)
      if (i % 15 === 0) c.fillText(String(i * 2).padStart(3, '0'), 0, -448)
      c.rotate(tau / 180)
    }
  })
}
export function sweep() {
  return paint(512, 512, (c) => {
    const g = c.createConicGradient(0, 256, 256)
    g.addColorStop(0, '#61ffe100')
    g.addColorStop(0.78, '#61ffe100')
    g.addColorStop(0.997, '#56ffee99')
    g.addColorStop(1, '#ddffef')
    c.fillStyle = g
    c.fillRect(0, 0, 512, 512)
  })
}
function scope(c: Ink, tint: string, n: number) {
  c.save()
  c.translate(527, 240)
  c.lineWidth = 2
  for (let i = 0; i < 5; i++) {
    orb(c, 26 * (i + 1))
    c.stroke()
  }
  for (let i = 0; i < 12; i++) {
    c.rotate(tau / 12)
    c.beginPath()
    c.moveTo(0, 0)
    c.lineTo(0, -132)
    c.stroke()
  }
  c.fillStyle = tint
  c.globalAlpha = 0.25
  c.beginPath()
  c.moveTo(0, 0)
  c.arc(0, 0, 129, -1.7, -0.7)
  c.closePath()
  c.fill()
  c.globalAlpha = 1
  for (let i = 0; i < Math.min(n, 20); i++) {
    c.beginPath()
    c.arc(Math.cos(i * 25) * (34 + i * 4), Math.sin(i * 4.4) * (34 + i * 4), 5, 0, tau)
    c.fill()
  }
  c.restore()
}
function waves(c: Ink, tint: string) {
  c.save()
  c.translate(390, 218)
  c.strokeStyle = tint
  c.lineWidth = 3
  for (let i = 0; i < 2; i++) {
    c.beginPath()
    for (let j = 0; j < 258; j++) {
      const x = (j + i * 35) * 0.1
      c.lineTo(
        j,
        58 * i +
          Math.sin(x * 1.3) * Math.cos(0.34 * x) * 43 +
          Math.cos(3 * x) * Math.sin(1.7 * x) * 24,
      )
    }
    c.stroke()
  }
  c.restore()
}
function screenLabels(fr: boolean, left: boolean) {
  return left
    ? { title: '01   /   ' + (fr ? 'JOURNAL' : 'INBOX'), subtitle: fr ? 'NON LUS' : 'UNREAD' }
    : {
        title: '02   /   ' + (fr ? 'MES ALERTES' : 'MY ALERTS'),
        subtitle: fr ? 'EN VEILLE' : 'ACTIVE',
      }
}
export function screen(c: Ink, station: Station, data: Stats) {
  const left = station === 'journal',
    fr = data.fr
  const labels = screenLabels(fr, left)
  const n = left ? data.unread : data.active
  const tint = left ? '#7bffed' : '#ffce87'
  const bg = c.createLinearGradient(0, 0, 720, 420)
  bg.addColorStop(0, left ? '#104951' : '#522f27')
  bg.addColorStop(1, '#051c2d')
  c.fillStyle = bg
  c.fillRect(0, 0, 720, 420)
  c.strokeStyle = '#afdfe016'
  stripes(c, 720, 24)
  c.strokeStyle = tint + '66'
  c.strokeRect(16, 16, 688, 388)
  c.fillStyle = tint
  c.font = 'bold 30px monospace'
  c.fillText(labels.title, 44, 67)
  c.fillRect(40, 90, 640, 2)
  c.font = 'bold 144px monospace'
  c.fillText(String(n).padStart(2, '0'), 37, 260)
  c.font = 'bold 26px monospace'
  c.fillText(labels.subtitle, 44, 307)
  c.fillRect(40, 346, 640, 1.5)
  c.font = '500 23px monospace'
  c.fillText(
    data.offline
      ? fr
        ? 'SIGNAL PARTIEL'
        : 'PARTIAL FEED'
      : 'BLACK WHALE   /   CH. ' + (data.chapter ?? '—'),
    44,
    385,
  )
  c.fillText('↗', 642, 385)
  if (left) scope(c, tint, n)
  else waves(c, tint)
  phosphor(c)
}
function phosphor(c: Ink) {
  const vignette = c.createRadialGradient(345, 205, 127, 345, 205, 438)
  vignette.addColorStop(0, '#00000000')
  vignette.addColorStop(0.8, '#02080c20')
  vignette.addColorStop(1, '#05091399')
  c.fillStyle = vignette
  c.fillRect(0, 0, 720, 420)
  c.fillStyle = '#06110c36'
  for (let i = 0; i < 420; i += 4) c.fillRect(0, i, 720, 1)
  const reflection = c.createLinearGradient(0, 0, 200, 350)
  reflection.addColorStop(0, '#fff2cb32')
  reflection.addColorStop(0.52, '#fff2cb03')
  reflection.addColorStop(0.53, '#fff2cb00')
  c.fillStyle = reflection
  c.fillRect(0, 0, 720, 420)
}
export function plate(text: string) {
  return paint(512, 110, (c) => {
    c.fillStyle = '#0e1e2a'
    c.fillRect(0, 0, 512, 110)
    c.textAlign = 'center'
    c.fillStyle = '#ffe2ad'
    c.font = 'bold 50px monospace'
    c.fillText(text, 256, 72)
    c.strokeStyle = '#e3c18c'
    c.lineWidth = 3
    c.strokeRect(4, 4, 504, 102)
  })
}
