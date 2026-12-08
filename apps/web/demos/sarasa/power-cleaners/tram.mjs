import * as T from 'three'
import {
  ball,
  bar,
  box,
  camera,
  canvas,
  cream,
  ctx,
  group,
  height,
  ink,
  mesh,
  params,
  renderer,
  rose,
  stretch,
  tangerine,
  unitDome,
  v,
  violet,
  width,
  world,
} from './tram-rig.mjs'
import { rand, tram } from './tram-set.mjs'
import {
  drawRescueInsert,
  duration,
  finale,
  hands,
  lead,
  pow1,
  pow2,
  smooth,
} from './tram-insert.mjs'
import { block } from './tram-motion.mjs'
import { cameraAt } from './tram-camera.mjs'

function figure(parent, color, { kid = false, skin = 0xaf6959 } = {}) {
  const root = group(parent)
  ball(root, ink, { x: 0, y: 0.97, z: 0, sx: 0.209, sy: 0.255, sz: 0.132 })
  ball(root, color, { x: 0, y: 1.13, z: 0, sx: 0.225, sy: 0.306, sz: 0.157 })
  ball(root, kid ? skin : cream, { x: 0, y: 1.284, z: 0.114, sx: 0.09, sy: 0.105, sz: 0.039 })
  if (!kid) {
    box(root, cream, { x: 0, y: 0.96, z: 0, w: 0.4, h: 0.075, d: 0.29 })
    box(root, color, { x: 0, y: 1.3, z: 0.152, w: 0.08, h: 0.075, d: 0.028 }).rotation.z =
      Math.PI / 4
  }
  const head = group(root, { x: 0, y: 1.58, z: 0 })
  if (kid) {
    ball(head, skin, { x: 0, y: 0.025, z: 0, sx: 0.186, sy: 0.21, sz: 0.149, geo: unitDome })
    ball(head, 0x352a3e, { x: 0, y: 0.137, z: -0.028, sx: 0.196, sy: 0.139, sz: 0.151 })
    for (const x of [-0.066, 0.066])
      ball(head, ink, { x, y: 0.042, z: 0.132, sx: 0.018, sy: 0.019, sz: 0.01 })
    ball(head, 0x633f43, { x: 0, y: -0.035, z: 0.147, sx: 0.038, sy: 0.011, sz: 0.01 })
  } else {
    ball(head, color, { x: 0, y: 0.032, z: 0, sx: 0.223, sy: 0.221, sz: 0.206, geo: unitDome })
    ball(head, cream, { x: 0, y: 0.015, z: 0.125, sx: 0.181, sy: 0.124, sz: 0.102 })
    ball(head, ink, { x: 0, y: 0.066, z: 0.16, sx: 0.19, sy: 0.085, sz: 0.083 })
    ball(head, 0x68869e, { x: -0.048, y: 0.105, z: 0.214, sx: 0.102, sy: 0.016, sz: 0.018 })
    ball(head, cream, { x: 0, y: 0.181, z: 0.067, sx: 0.048, sy: 0.057, sz: 0.12 })
  }
  const arms = []
  const legs = []
  for (const side of [-1, 1]) {
    const upper = bar(root, color, { a: [0, 0, 0], b: [0, 1, 0], radius: 0.09 })
    const forearm = bar(root, kid ? color : cream, { a: [0, 0, 0], b: [0, 1, 0], radius: 0.073 })
    const hand = ball(root, kid ? skin : cream, {
      x: 0,
      y: 0,
      z: 0,
      sx: 0.076,
      sy: 0.087,
      sz: 0.066,
    })
    arms.push({ side, upper, forearm, hand })
    const thigh = bar(root, kid ? 0x475c6b : color, { a: [0, 0, 0], b: [0, 1, 0], radius: 0.112 })
    const shin = bar(root, kid ? 0x475c6b : cream, { a: [0, 0, 0], b: [0, 1, 0], radius: 0.085 })
    const boot = ball(root, kid ? 0x453544 : ink, {
      x: 0,
      y: 0,
      z: 0,
      sx: 0.106,
      sy: 0.084,
      sz: 0.179,
    })
    legs.push({ side, thigh, shin, boot })
  }
  return { root, head, arms, legs }
}

export function pose(
  actor,
  [x, y, z],
  { heading = 0, bend = 0, roll = 0, step = 0, stride = 0.27, left, right, head = 0 } = {},
) {
  actor.root.position.set(x, y, z)
  actor.root.rotation.set(bend, heading, roll, 'YXZ')
  actor.head.rotation.y = head
  for (const { side, upper, forearm, hand } of actor.arms) {
    const start = v(side * 0.22, 1.32, 0)
    const target = side < 0 ? left : right
    const end = target ? v(...target) : v(side * 0.29, 0.91, Math.sin(step) * side * stride)
    const elbow = start.clone().lerp(end, 0.54)
    elbow.x += side * 0.07
    elbow.y -= 0.063
    stretch(upper, start, elbow)
    stretch(forearm, elbow, end)
    hand.position.copy(end)
    hand.rotation.x = 0.35
  }
  for (const { side, thigh, shin, boot } of actor.legs) {
    const hip = v(side * 0.112, 0.88, 0)
    const foot = v(
      side * 0.13,
      0.075 + Math.max(0, Math.cos(step) * side) * stride * 0.55,
      Math.sin(step) * side * stride,
    )
    const knee = hip.clone().lerp(foot, 0.49)
    knee.z += 0.084
    stretch(thigh, hip, knee)
    stretch(shin, knee, foot)
    boot.position.copy(foot)
    boot.position.z += 0.045
  }
}

export const pink = figure(tram, rose)

export const child = figure(tram, 0xd9a94f, { kid: true })

child.root.scale.setScalar(0.65)

export const purple = figure(world, violet)

export const orange = figure(world, tangerine)

export const blue = figure(world, 0x2f82bb)

export const green = figure(world, 0x4f9a61)

export const rescued = figure(world, 0xd9a94f, { kid: true })

rescued.root.scale.setScalar(0.65)

export const rescuedPink = figure(world, rose)

export const dust = []

const chipGeo = new T.DodecahedronGeometry(1, 0)

for (let i = 0; i < 40; i++) {
  const chip = mesh(world, chipGeo, { color: i % 5 === 0 ? 0xeebe7c : 0x88717c, x: 0, y: 0, z: 0 })
  chip.scale.setScalar(0.025 + 0.09 * rand())
  dust.push({
    chip,
    x: -7 + rand() * 24,
    y: -7 + rand() * 10,
    z: -6 + rand() * 11,
    speed: 0.31 + rand(),
  })
}

const shade = ctx.createRadialGradient(
  width * 0.51,
  height * 0.48,
  width * 0.27,
  width * 0.51,
  height * 0.48,
  width * 0.61,
)

shade.addColorStop(0, '#14243a00')

shade.addColorStop(1, '#101e3c8c')

const grain = document.createElement('canvas')

grain.width = 320

grain.height = 180

const noise = grain.getContext('2d')

const noisePixels = noise.createImageData(320, 180)

for (let i = 0; i < noisePixels.data.length; i += 4) {
  const value = rand() < 0.52 ? 33 : 244
  noisePixels.data.set([value, value, value, 9 + Math.round(21 * rand())], i)
}

noise.putImageData(noisePixels, 0, 0)

function lettering(t) {
  const titleStart = Math.max(finale + 2.2, duration - 5)
  if (t < titleStart) return
  const arrival = smooth(t, titleStart, titleStart + 0.34)
  ctx.save()
  ctx.translate(width * 0.52, height * 0.32)
  const size = (width / 1280) * (0.9 + arrival * 0.1)
  ctx.scale(size, size)
  ctx.transform(1, -0.06, -0.16, 1, 0, 0)
  ctx.globalAlpha = arrival
  const banner = new Path2D('M -372 -62 L 334 -82 L 374 39 L -346 60 Z')
  ctx.fillStyle = '#152739'
  ctx.strokeStyle = '#fff0bd'
  ctx.lineWidth = 3
  ctx.fill(banner)
  ctx.stroke(banner)
  ctx.font = '83px Impact, Arial Black, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.strokeStyle = '#172437'
  ctx.lineJoin = 'round'
  ctx.lineWidth = 11
  ctx.strokeText('POWER CLEANERS', 0, 2, 655)
  const titleFill = ctx.createLinearGradient(0, -50, 0, 56)
  titleFill.addColorStop(0, '#fff3ba')
  titleFill.addColorStop(0.62, '#ffd07a')
  titleFill.addColorStop(1, '#ee743a')
  ctx.fillStyle = titleFill
  ctx.fillText('POWER CLEANERS', 0, 2, 655)
  ctx.restore()
}

function drawCartoon(t) {
  block(t)
  if (t >= hands - 0.6 && t < hands + 2.24) {
    drawRescueInsert(t)
  } else {
    cameraAt(t)
    renderer.render(world, camera)
  }
}

const discovery = params.has('discovery')
  ? (await import('./discovery.mjs')).prepareDiscovery(renderer, hands)
  : null

function frame(time) {
  const t = Math.max(0, time - lead)
  if (discovery) discovery(t, drawCartoon)
  else drawCartoon(t)
  ctx.drawImage(renderer.domElement, 0, 0)
  ctx.fillStyle = shade
  ctx.fillRect(0, 0, width, height)
  ctx.globalAlpha = 0.37
  ctx.drawImage(grain, 0, 0, width, height)
  ctx.globalAlpha = 1
  if (discovery) return
  const accent = Math.max(1 - Math.abs(t - pow1) * 15, 1 - Math.abs(t - pow2) * 11, 0)
  if (accent) {
    ctx.fillStyle = `rgba(255,215,132,${accent * 0.24})`
    ctx.fillRect(0, 0, width, height)
  }
  lettering(t)
}

window.cleaners = {
  frame,
  jpeg(time) {
    frame(time)
    return canvas.toDataURL('image/jpeg', 0.94).split(',')[1]
  },
}

if (!params.has('capture')) {
  const start = performance.now()
  function play(now) {
    frame(((now - start) / 1000) % duration)
    requestAnimationFrame(play)
  }
  requestAnimationFrame(play)
}
