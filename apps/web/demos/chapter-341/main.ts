import * as T from 'three'
import { paintedText } from '../cover-38/lettering'
import { approach, beyondActor, ease, feint, hold, LUNGE, pull, TIP } from './actor'

const canvas = document.querySelector<HTMLCanvasElement>('#cover')!
const context = canvas.getContext('2d', { alpha: false })!
const page = { x: 36, y: 138, w: 1008, h: 1644 }
const { width, height } = canvas
const renderer = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true })
renderer.setSize(width, height)
renderer.setClearColor(0, 0)
const scene = new T.Scene()
const camera = new T.PerspectiveCamera(47, width / height, 0.032, 12)
const actor = beyondActor(scene)
const upper = new T.DirectionalLight(0xa6c0d7, 0.65)
upper.position.set(3.2, 2.4, 1.75)
const rim = new T.DirectionalLight(0x687d97, 0.52)
rim.position.set(-1.7, 1.8, -2.05)
const under = new T.PointLight(0xd37654, 1, 3, 2)
const fill = new T.HemisphereLight(0x78838c, 0x170c12, 0.24)
const grabLight = new T.DirectionalLight(0xd4b9a2, 0)
grabLight.position.set(1.7, 0.6, 3)
scene.add(upper, rim, under, fill, grabLight)

function paper(time: number) {
  const light = ease(time, 0.5, 6.7)
  const gradient = context.createRadialGradient(627, 645, 68, 640, 800, 900)
  gradient.addColorStop(0, `rgba(32,34,41,${0.48 + light * 0.46})`)
  gradient.addColorStop(0.46, '#19151a')
  gradient.addColorStop(1, '#08080a')
  context.fillStyle = '#09090c'
  context.fillRect(page.x, page.y, page.w, page.h)
  context.fillStyle = gradient
  context.fillRect(page.x, page.y, page.w, page.h)

  context.save()
  context.globalAlpha = 0.17
  for (let i = 0; i < 9; i++) {
    const x = 70 + i * 139 + Math.sin(time * 0.24 + i) * 31
    const light = context.createLinearGradient(x - 100, 0, x + 120, 0)
    light.addColorStop(0, '#1e181900')
    light.addColorStop(0.48, i % 2 ? '#6d493e80' : '#88776165')
    light.addColorStop(1, '#382b2600')
    context.fillStyle = light
    context.beginPath()
    context.moveTo(x - 110, page.y)
    context.bezierCurveTo(x + 115, 632, x - 115, 1240, x - 150, 1782)
    context.lineTo(x + 121, 1782)
    context.bezierCurveTo(x - 62, 1261, x + 177, 530, x + 124, page.y)
    context.closePath()
    context.fill()
  }
  context.restore()
}

type Palm = { x: number; y: number; scale: number; aura: number; lunge: number }

function palmGlow(palm: Palm, time: number) {
  const { x, y, scale, aura, lunge } = palm
  if (aura <= 0) return
  const radius = scale * (1.43 + 0.22 * Math.sin(time * 4.65))
  const glow = context.createRadialGradient(x, y, 0, x, y, radius)
  glow.addColorStop(0, `rgba(255,217,129,${aura * (0.45 + lunge * 0.19)})`)
  glow.addColorStop(0.47, `rgba(226,147,72,${aura * 0.28})`)
  glow.addColorStop(1, 'rgba(255,160,50,0)')
  context.save()
  context.globalCompositeOperation = 'screen'
  context.fillStyle = glow
  context.fillRect(x - radius, y - radius, radius * 2, radius * 2)
  context.restore()

  context.save()
  context.lineCap = 'round'
  for (let i = 0; i < 9; i++) {
    const a = (i * Math.PI * 2) / 9 + Math.sin(time * 0.47) * 0.23
    const sin = Math.sin(a)
    const cos = Math.cos(a)
    const trail = Math.sin(time * 1.5 + i * 1.2)
    const orbit = scale * (0.59 + trail * 0.14)
    const size = scale * (0.65 + (i % 4) * 0.14)
    context.globalAlpha = aura * (0.15 + (i % 3) * 0.1)
    context.strokeStyle = i % 3 ? '#e5ddd2' : '#ffd17a'
    context.lineWidth = 2.2 + scale * 0.011 * (i % 3)
    context.beginPath()
    context.moveTo(x + orbit * cos, y + orbit * sin)
    context.bezierCurveTo(
      x + orbit * cos + trail * 0.72 * size,
      y + orbit * sin - 0.03 * size,
      x + (orbit + size) * cos - trail * 0.36 * size,
      y + 0.19 * orbit * sin - 0.86 * size,
      x + (orbit + size * 0.6) * cos,
      y + 0.5 * orbit * sin - 1.85 * size,
    )
    context.stroke()
  }
  context.restore()
}

function coverType(time: number) {
  const exposure = 0.65 + 0.35 * ease(time, 1.0, 5.2)
  const shove = ease(time, LUNGE + 0.08, LUNGE + 0.45)
  context.save()
  context.globalAlpha = exposure * (1 - shove)
  context.translate(-54 * shove, 138 * shove)
  context.fillStyle = '#131410d4'
  context.fillRect(64, 190, 492, 306)
  context.fillStyle = '#e4c078'
  context.fillRect(66, 192, 3, 300)
  paintedText(context, 'BLACK', {
    x: 307,
    y: 303,
    size: 116,
    width: 431,
    fill: '#f3d683',
    edge: '#645029',
  })
  paintedText(context, 'WHALE', {
    x: 307,
    y: 405,
    size: 116,
    width: 431,
    fill: '#b5a16e',
    edge: '#453920',
  })
  paintedText(context, '×', { x: 307, y: 376, size: 98, fill: '#fbe7a4', edge: '#312719' })
  paintedText(context, 'CHAPTER 341', { x: 309, y: 465, size: 38, fill: '#f1d89d' })
  context.fillStyle = '#151414e0'
  context.fillRect(36, 1594, 1008, 188)
  context.fillStyle = '#bf9054'
  context.fillRect(109, 1621, 862, 1)
  paintedText(context, 'BEYOND NETERO', { x: 540, y: 1706, size: 61, width: 633, fill: '#ebd6a5' })
  context.restore()
}

function draw(time: number) {
  const entry = approach(time)
  const front = 0.5 * ease(time, 9.9, 15.8) + 0.5 * ease(time, 17.25, 23.7)
  const flinch = feint(time - 0.16)
  const surge = ease(time, LUNGE - 0.31, LUNGE + 0.12)
  const roomForLift = hold(time, [LUNGE - 2.45, LUNGE - 1.35, LUNGE - 0.4, LUNGE + 0.09])
  const inspection = pull(time)
  const brace = hold(time, [LUNGE + 0.27, LUNGE + 0.43, LUNGE + 0.61, LUNGE + 0.92])
  const tipping = ease(time, TIP, TIP + 0.96)
  const cut = ease(time, TIP + 0.69, TIP + 0.97)
  const shake =
    hold(time, [TIP + 0.2, TIP + 0.45, TIP + 0.77, TIP + 0.94]) * Math.sin((time - LUNGE) * 54)
  if (cut === 1) {
    context.fillStyle = '#000'
    context.fillRect(0, 0, width, height)
    return
  }
  const { point, aura, lunge, placeRightHand } = actor.animate(time)
  camera.position.set(
    -0.107 + 0.041 * flinch + 0.058 * roomForLift,
    1.7 + 0.039 * entry + 0.076 * front,
    1.57 - 0.16 * entry - 0.17 * front + 0.079 * flinch + 0.13 * roomForLift,
  )
  camera.position.lerp(
    new T.Vector3(
      point.x + 0.076 + shake * 0.014 + 0.011 * brace,
      point.y + 0.12 - tipping * 0.23 - 0.027 * inspection,
      point.z + 0.31,
    ),
    surge,
  )
  const gaze = new T.Vector3(-0.085 + 0.088 * roomForLift, 1.74 + 0.112 * front, 0)
  gaze.lerp(
    new T.Vector3(
      point.x + 0.073 + 0.16 * tipping,
      point.y + 0.115 - 0.37 * tipping - 0.03 * inspection,
      point.z,
    ),
    surge,
  )
  camera.lookAt(gaze)
  actor.lookAtLens(camera.position, ease(time, LUNGE - 0.02, LUNGE + 0.61) * (1 - tipping))
  camera.rotateZ(
    0.026 * entry -
      0.069 * flinch -
      0.047 * brace +
      0.045 * inspection +
      1.44 * tipping +
      shake * 0.032,
  )
  camera.updateMatrixWorld()
  placeRightHand(camera)
  const deadLight = hold(time, [LUNGE - 1.47, LUNGE - 1.14, LUNGE - 0.42, LUNGE - 0.24])
  upper.intensity = (0.54 + 1.03 * ease(time, 1.55, 4.55)) * (1 - 0.72 * tipping)
  under.position.copy(point).add(new T.Vector3(-0.018, -0.066, 0.025))
  const palmLight = (1 - surge * 0.86) * (1 - 0.82 * deadLight)
  under.intensity = (0.009 + aura * (0.23 + 0.031 * Math.sin(time * 13))) * palmLight
  grabLight.intensity = (0.54 + 0.22 * inspection) * surge * (1 - tipping) + 0.23 * roomForLift
  renderer.render(scene, camera)

  context.fillStyle = '#0b0b0d'
  context.fillRect(0, 0, width, height)
  context.save()
  context.beginPath()
  const strain = 18 * brace + 25 * inspection
  const twist = 80 * tipping
  context.moveTo(page.x, page.y + twist * 0.45)
  context.lineTo(page.x + page.w, page.y - twist * 0.45)
  context.quadraticCurveTo(
    page.x + page.w - strain,
    page.y + page.h / 2,
    page.x + page.w,
    page.y + page.h - twist,
  )
  context.lineTo(page.x, page.y + page.h + twist)
  context.quadraticCurveTo(page.x + strain, page.y + page.h / 2, page.x, page.y + twist * 0.45)
  context.closePath()
  context.clip()
  paper(time)
  context.drawImage(renderer.domElement, 0, 0)
  const mark = point.clone().project(camera)
  const radius = T.MathUtils.clamp(111 / Math.max(0.14, camera.position.distanceTo(point)), 54, 530)
  palmGlow(
    {
      x: (width * (mark.x + 1)) / 2,
      y: (height * (1 - mark.y)) / 2,
      scale: radius,
      aura: aura * palmLight,
      lunge,
    },
    time,
  )
  const shade = context.createRadialGradient(640, 790, 155, 590, 900, 1020)
  shade.addColorStop(0, '#00000000')
  shade.addColorStop(0.55, '#08040824')
  shade.addColorStop(1, '#030104dc')
  context.fillStyle = shade
  context.fillRect(page.x, page.y, page.w, page.h)
  coverType(time)
  context.restore()
  if (cut > 0) {
    context.fillStyle = `rgba(0,0,0,${cut})`
    context.fillRect(0, 0, width, height)
  }
}

Object.assign(window, { renderChapter341: draw })
draw(0)
if (!new URLSearchParams(location.search).has('render')) {
  const start = performance.now()
  const loop = (now: number) => {
    draw(((now - start) / 1000) % 30)
    requestAnimationFrame(loop)
  }
  requestAnimationFrame(loop)
}
