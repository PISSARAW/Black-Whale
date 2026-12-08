import * as T from 'three'
import { gonActor } from './actor'
import { paintedText } from './lettering'
import { animatedTitle } from './title'
import { PUNCH, ease, held } from './timing'

const canvas = document.querySelector<HTMLCanvasElement>('#cover')!
const context = canvas.getContext('2d', { alpha: false })!
const { width, height } = canvas
const renderer = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true })
renderer.setSize(width, height)
renderer.setClearColor(0, 0)
const scene = new T.Scene()
const camera = new T.PerspectiveCamera(49, width / height, 0.1, 25)
const key = new T.DirectionalLight(0xffefe3, 2.15)
key.position.set(-2, 4, 4)
const rim = new T.DirectionalLight(0xbdffd7, 0.9)
rim.position.set(1, 2, -3)
scene.add(key, rim, new T.HemisphereLight(0xf1fffa, 0x7b846e, 1.05))
scene.add(new T.AmbientLight(0xffeddd, 0.28))
const actor = gonActor(scene)

function coverType(darken: number) {
  context.fillStyle = '#ecda86'
  context.strokeStyle = '#23251c'
  context.lineWidth = 5
  context.beginPath()
  context.roundRect(905, 178, 113, 48, 9)
  context.fill()
  context.stroke()
  paintedText(context, 'TOUR', { x: 962, y: 212, size: 31, fill: '#24231b' })
  const editionColour = new T.Color(0x176a42).lerp(new T.Color(0xcaf4d6), darken)
  paintedText(context, 'ENGLISH EDITION', {
    x: 179,
    y: 206,
    size: 23,
    fill: editionColour.getStyle(),
  })

  context.fillStyle = '#ec8b53'
  context.beginPath()
  context.roundRect(284, 1549, 652, 128, 24)
  context.fill()
  context.lineWidth = 3
  context.strokeStyle = '#7d3b2b'
  context.stroke()
  paintedText(context, '38', { x: 233, y: 1687, size: 171, fill: '#fffaf0', edge: '#9e4034' })
  for (const [index, letter] of [...'TOUR'].entries()) {
    const x = 485 + index * 95
    context.fillStyle = '#a94b34'
    context.beginPath()
    context.arc(x, 1612, 29, 0, Math.PI * 2)
    context.fill()
    paintedText(context, letter, { x, y: 1625, size: 34, fill: '#fff7da' })
  }
}

function paperRipple(time: number) {
  const amount = held(time, [1.73, 2.62, 3.06, 4.36])
  if (amount === 0) return
  context.save()
  context.globalAlpha = amount * 0.64
  context.strokeStyle = '#b7eee2'
  context.lineWidth = 2.5
  for (const sign of [-1, 1]) {
    const edge = 540 + sign * 478
    context.beginPath()
    context.moveTo(edge, 152)
    for (let y = 152; y < 1774; y += 14) {
      const falloff = Math.sin(((y - 152) / 1622) * Math.PI)
      const ripple = 15 * falloff * Math.sin(y * 0.016 - time * 10)
      context.lineTo(edge + sign * ripple, y)
    }
    context.stroke()
  }
  context.restore()
}

function draw(time: number) {
  const motion = held(time, [1.7, 5.2, 24.7, 29.5])
  const punch = held(time, [PUNCH - 0.35, PUNCH, PUNCH + 0.04, PUNCH + 0.73])
  camera.position.set(-0.035, 1.362 + 0.035 * motion, 1.85 + 0.23 * motion - 0.055 * punch)
  camera.lookAt(-0.035, 1.31, 0)
  const hands = actor(time, camera)
  renderer.render(scene, camera)

  context.fillStyle = '#22242a'
  context.fillRect(0, 0, width, height)
  const paper = context.createLinearGradient(36, 144, 940, 1680)
  const darken = held(time, [1.7, 3.0, 25.0, 29.25])
  const base = [
    [0, 0xfffefa, 0x183a40],
    [0.68, 0xfdfdf6, 0x234849],
    [1, 0xf1f3e7, 0x123134],
  ] as const
  base.forEach(([at, light, dark]) => {
    paper.addColorStop(at, new T.Color(light).lerp(new T.Color(dark), darken).getStyle())
  })
  context.fillStyle = paper
  context.fillRect(36, 138, 1008, 1644)
  context.save()
  context.beginPath()
  context.rect(36, 138, 1008, 1644)
  context.clip()
  paperRipple(time)
  context.save()
  context.beginPath()
  context.rect(36, 138, 1008, 1305)
  context.clip()
  context.drawImage(renderer.domElement, 0, 0)
  context.restore()
  const project = (point: T.Vector3) => {
    const { x, y } = point.project(camera)
    return { x: (width * (1 + x)) / 2, y: (height * (1 - y)) / 2 }
  }
  animatedTitle(context, {
    time,
    blades: project(hands.blades),
    palm: project(hands.palm),
    fist: project(hands.fist),
  })
  coverType(darken)
  context.restore()
}

Object.assign(window, { renderCover38: draw })
draw(0)
if (!new URLSearchParams(location.search).has('render')) {
  const start = performance.now()
  const loop = (now: number) => {
    draw(((now - start) / 1000) % 30)
    requestAnimationFrame(loop)
  }
  requestAnimationFrame(loop)
}
