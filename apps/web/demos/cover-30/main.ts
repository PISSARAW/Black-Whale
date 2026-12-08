import * as T from 'three'
import { paintedText } from '../cover-38/lettering'
import { beyondPortrait, zodiacCast } from './cast'

const canvas = document.querySelector<HTMLCanvasElement>('#cover')!
const target = canvas.getContext('2d', { alpha: false })!
const page = document.createElement('canvas')
page.width = canvas.width
page.height = canvas.height
const context = page.getContext('2d')!
const PAPER = { x: 36, y: 138, w: 1008, h: 1644 }
const ART = { x: 46, y: 184, w: 988, h: 1137 }
const aspect = ART.w / ART.h
const renderer = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true })
renderer.setSize(ART.w, ART.h)
renderer.setClearColor(0, 0)
const zodiac = new T.Scene()
const beyond = new T.Scene()

function light(
  scene: T.Scene,
  setting: { key: number; fill: number; edge: number; contrast: number },
) {
  const key = new T.DirectionalLight(setting.key, 1.94)
  key.position.set(-2.2, 4, 5)
  const rim = new T.DirectionalLight(setting.edge, setting.contrast)
  rim.position.set(1.7, 2.7, -3.1)
  scene.add(key, rim, new T.HemisphereLight(setting.fill, 0x726073, 1.2))
}

light(zodiac, { key: 0xfff0dc, fill: 0xf1fffe, edge: 0xd4eafa, contrast: 0.82 })
light(beyond, { key: 0xffe6c6, fill: 0xb5c9e6, edge: 0x55aad8, contrast: 1.97 })
const turn = zodiacCast(zodiac)
const portrait = beyondPortrait(beyond)
const zoom = T.MathUtils.smoothstep
const groupCam = new T.OrthographicCamera(-1.78, 1.78, 1.78 / aspect, -1.78 / aspect, 0.1, 30)
const portraitCam = new T.OrthographicCamera(-1.02, 1.02, 1.02 / aspect, -1.02 / aspect, 0.1, 30)

function background(isBeyond: boolean, time: number) {
  const gradient = context.createRadialGradient(525, 681, 112, 540, 826, 1030)
  gradient.addColorStop(0, isBeyond ? '#5d8a99' : '#fffdf8')
  gradient.addColorStop(0.55, isBeyond ? '#2b4d60' : '#f8faf2')
  gradient.addColorStop(1, isBeyond ? '#101d2e' : '#e5f0e9')
  context.fillStyle = gradient
  context.fillRect(PAPER.x, PAPER.y, PAPER.w, PAPER.h)
  context.save()
  context.beginPath()
  context.rect(PAPER.x, PAPER.y, PAPER.w, PAPER.h)
  context.clip()
  context.lineWidth = isBeyond ? 15 : 2
  context.strokeStyle = isBeyond ? '#12263766' : '#5a7f7722'
  for (let i = 0; i < 10; i++) {
    const x = 81 + i * 104
    context.beginPath()
    context.moveTo(x + (isBeyond ? (time - 20) * (i - 4.5) * 0.7 : 0), 180)
    context.lineTo(x, 1298)
    context.stroke()
  }
  context.restore()
}

function typography(isBeyond: boolean) {
  const label = isBeyond ? '#d5efec' : '#1f6479'
  const main = isBeyond ? ['#f4e3ba', '#9cbdce'] : ['#7bd8e8', '#388bad']
  const edge = isBeyond ? '#254e63' : '#2c718d'
  paintedText(context, 'ENGLISH EDITION', { x: 540, y: 220, size: 31, fill: label })
  context.beginPath()
  context.roundRect(74, 173, 130, 59, 10)
  context.fillStyle = '#ead78b'
  context.fill()
  context.strokeStyle = '#272727'
  context.lineWidth = 5
  context.stroke()
  paintedText(context, 'TOUR', { x: 139, y: 216, size: 37, fill: '#242522' })
  paintedText(context, 'BLACK', { x: 539, y: 1404, size: 216, width: 871, fill: main[0], edge })
  paintedText(context, 'WHALE', { x: 539, y: 1590, size: 216, width: 871, fill: main[1], edge })
  paintedText(context, '×', { x: 540, y: 1523, size: 221, fill: '#9e447b', edge: '#532640' })
  context.fillStyle = isBeyond ? '#ce995f' : '#8b347c'
  context.beginPath()
  context.ellipse(916, 1238, 88, 52, 0, 0, Math.PI * 2)
  context.fill()
  paintedText(context, 'NO. 30', {
    x: 916,
    y: 1254,
    size: 37,
    fill: isBeyond ? '#17242b' : '#fff7ed',
  })
  if (isBeyond) {
    paintedText(context, 'BEYOND NETERO', {
      x: 540,
      y: 1697,
      size: 69,
      width: 674,
      fill: '#f5e1bc',
    })
    return
  }
  for (const [i, letter] of [...'TOUR'].entries()) {
    const x = 380 + i * 105
    context.beginPath()
    context.arc(x, 1689, 37, 0, Math.PI * 2)
    context.fillStyle = '#317d97'
    context.fill()
    paintedText(context, letter, { x, y: 1705, size: 43, fill: '#f7f5e8' })
  }
}

function paintCover(isBeyond: boolean, time: number) {
  context.clearRect(0, 0, page.width, page.height)
  background(isBeyond, time)
  if (isBeyond) {
    portrait(time)
    const advance = zoom(time, 20.7, 28.3)
    portraitCam.position.set(0, 1.8, 4.65)
    portraitCam.lookAt(0, 0.8, 0.22)
    portraitCam.zoom = 1.15 + 0.055 * advance
    portraitCam.updateProjectionMatrix()
    renderer.render(beyond, portraitCam)
  } else {
    turn(time)
    groupCam.position.set(0, 1.77, 7)
    groupCam.lookAt(0, 1.77, 0)
    renderer.render(zodiac, groupCam)
  }
  context.drawImage(renderer.domElement, ART.x, ART.y, ART.w, ART.h)
  typography(isBeyond)
}

function leaf(time: number) {
  const fold = zoom(time, 17.6, 21.05)
  const right = PAPER.x + PAPER.w
  const bottom = PAPER.y + PAPER.h
  const edge = right - fold * (PAPER.w + 135)
  if (edge < PAPER.x - 100 || fold <= 0) return
  target.save()
  target.beginPath()
  target.rect(PAPER.x, PAPER.y, PAPER.w, PAPER.h)
  target.clip()
  target.beginPath()
  target.moveTo(PAPER.x, PAPER.y)
  target.lineTo(edge - 48 * Math.sin(fold * Math.PI), PAPER.y)
  target.quadraticCurveTo(edge + 60, 922, edge - 27, bottom)
  target.lineTo(PAPER.x, bottom)
  target.closePath()
  target.clip()
  paintCover(false, time)
  target.drawImage(page, 0, 0)
  target.restore()

  target.save()
  target.beginPath()
  target.rect(PAPER.x, PAPER.y, PAPER.w, PAPER.h)
  target.clip()
  const sheen = target.createLinearGradient(edge - 105, 0, edge + 100, 0)
  sheen.addColorStop(0, '#d6e8df00')
  sheen.addColorStop(0.42, '#cfe6ddcc')
  sheen.addColorStop(0.54, '#faf7e9')
  sheen.addColorStop(0.76, '#6d839280')
  sheen.addColorStop(1, '#101f2a00')
  target.fillStyle = sheen
  target.beginPath()
  target.moveTo(edge - 104, PAPER.y)
  target.lineTo(edge - 28, PAPER.y)
  target.quadraticCurveTo(edge + 145, 916, edge + 58, bottom)
  target.lineTo(edge - 73, bottom)
  target.quadraticCurveTo(edge + 20, 916, edge - 104, PAPER.y)
  target.fill()
  target.restore()
}

function draw(time: number) {
  target.fillStyle = '#22242a'
  target.fillRect(0, 0, canvas.width, canvas.height)
  paintCover(time > 17.6, time)
  target.drawImage(page, 0, 0)
  leaf(time)
}

Object.assign(window, { renderCover30: draw })
draw(0)
if (!new URLSearchParams(location.search).has('render')) {
  const start = performance.now()
  const loop = (now: number) => {
    draw(((now - start) / 1000) % 30)
    requestAnimationFrame(loop)
  }
  requestAnimationFrame(loop)
}
