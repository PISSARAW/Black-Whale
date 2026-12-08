import * as T from 'three'
import { group } from '../models/geometry'
import { formationZ } from './cleaners-assemble-set'

const palette = [0xff87a1, 0x7ae1be, 0xffd670, 0xff9465, 0xffb47d, 0xd5a3fa, 0x8dd3ff]
const segments = 46
const sides = 8
const { smoothstep, lerp } = T.MathUtils

function focusSprite() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 256
  const ink = canvas.getContext('2d')!
  const radiance = ink.createRadialGradient(128, 128, 1, 128, 128, 122)
  radiance.addColorStop(0, '#fffdf9')
  radiance.addColorStop(.12, '#fff3d4ef')
  radiance.addColorStop(.30, '#ffcb75b0')
  radiance.addColorStop(.63, '#ffc07932')
  radiance.addColorStop(1, '#ffb97100')
  ink.fillStyle = radiance
  ink.fillRect(0, 0, canvas.width, canvas.height)
  for (let index = 0; index < 19; index++) {
    const turn = index * 2.39996
    const radius = 65 + ((index * 27) % 46)
    ink.fillStyle = '#fff8d85c'
    ink.beginPath()
    ink.moveTo(128 + Math.cos(turn - .06) * 22, 128 + Math.sin(turn - .06) * 22)
    ink.lineTo(128 + Math.cos(turn) * radius, 128 + Math.sin(turn) * radius)
    ink.lineTo(128 + Math.cos(turn + .05) * 22, 128 + Math.sin(turn + .05) * 22)
    ink.fill()
  }
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  const sprite = new T.Sprite(new T.SpriteMaterial({ map, transparent: true, depthWrite: false }))
  return sprite
}

function ribbons(parent: T.Group) {
  return palette.map((hue, index) => {
    const spread = 3 - index
    const flip = index % 2 ? 1 : -1
    const points = [
      new T.Vector3(spread * .63, 1.21 + .21 * (index % 2), formationZ + .23),
      new T.Vector3(spread * .78 + .19 * flip, 1.79 + .35 * Math.sin(index), -.25),
      new T.Vector3(spread * .96 - .57 * flip, 1.20 + .37 * (index % 3), -1.92),
      new T.Vector3(spread * 1.15 + .52 * flip, 2.75 + .35 * Math.sin(index * 3.2), -4.17),
      new T.Vector3(spread * 1.45, 5.35 + .26 * (index % 3), -7.33),
    ]
    const flow = new T.CatmullRomCurve3(points)
    const geometry = new T.TubeGeometry(flow, segments, .063 + (index % 3) * .012, sides, false)
    const color = new T.Color(hue)
    const core = new T.Mesh(geometry,
      new T.MeshBasicMaterial({ color: color.clone().lerp(new T.Color(0xffffff), .36), transparent: true, depthWrite: false }))
    core.frustumCulled = false
    parent.add(core)
    return { flow, core, color }
  })
}

function foam(parent: T.Group) {
  const foam = new T.InstancedMesh(
    new T.SphereGeometry(1, 9, 6),
    new T.MeshStandardMaterial({ color: 0xfff0d7, transparent: true, depthWrite: false,
      opacity: .76, roughness: .48, emissive: 0x705580, emissiveIntensity: .44 }),
    140,
  )
  foam.frustumCulled = false
  foam.instanceMatrix.setUsage(T.DynamicDrawUsage)
  parent.add(foam)
  return foam
}

export function makeFusionEffect(set: T.Group) {
  const root = group('écume et faisceaux des Clean Powers', set)
  const flare = focusSprite()
  flare.position.set(0, 1.31, formationZ)
  root.add(flare)
  const point = new T.PointLight(0xffd9b4, 0, 6.7, 2)
  point.position.copy(flare.position).add(new T.Vector3(0, .28, 0))
  root.add(point)
  const crest = focusSprite()
  crest.position.set(0, 1.61, -.52)
  root.add(crest)
  const courses = ribbons(root)
  const bubbles = foam(root)
  const mark = new T.Object3D()
  const color = new T.Color()
  const ivory = new T.Color(0xfff6df)

  return (time: number, attackAt: number) => {
    const touch = smoothstep(time, .42, 1.54)
    const drive = smoothstep(time, attackAt, attackAt + 1.8)
    const dissipate = 1 - smoothstep(time, 11.35, 14.51)
    const pop = Math.sin(Math.PI * smoothstep(time, attackAt - .13, attackAt + .69))
    root.visible = time >= .09
    const buildup = touch * (1 - smoothstep(time, 3.03, 4.12))
    flare.scale.setScalar(.05 + .71 * buildup + 3.12 * pop)
    flare.material.opacity = Math.min(1, .81 * buildup + .85 * pop)
    point.intensity = 5.6 * buildup + 13.2 * pop + 1.6 * drive * dissipate
    const surge = smoothstep(time, attackAt, 8.19) * (1 - smoothstep(time, 8.37, 9.13))
    crest.position.z = lerp(.62, -3.1, smoothstep(time, attackAt, 9.13))
    crest.scale.setScalar(.06 + 3.38 * surge)
    crest.material.opacity = .78 * surge
    bubbles.visible = time >= attackAt && time <= 14.62
    bubbles.material.opacity = .78 * dissipate
    courses.forEach(({ core }, index) => {
      const advance = smoothstep(time, attackAt + index * .026, 10.1 + index * .092)
      const tail = smoothstep(time, 8.85 + index * .043, 13.19 + index * .065)
      const first = Math.floor(tail * segments)
      const last = Math.ceil(advance * segments)
      core.visible = last > first
      core.material.opacity = .75 * dissipate
      core.geometry.setDrawRange(first * sides * 6, Math.max(0, last - first) * sides * 6)
    })
    for (let index = 0; index < bubbles.count; index++) {
      const course = courses[index % courses.length]
      const delay = ((index * .109) % 1) * 2.20
      const elapsed = time - attackAt - delay
      const age = Math.min(1, Math.max(0, elapsed / (2.9 + (index % 13) * .12)))
      const phase = index * 2.39996 + 5.87 * age
      const dispersion = (age + .16) * (.17 + (index % 8) * .088)
      course.flow.getPoint(age, mark.position)
      mark.position.x += Math.cos(phase) * dispersion
      mark.position.y += Math.sin(phase) * dispersion + .5 * age * age
      mark.position.z += Math.sin(phase * .7) * .34 * dispersion
      const gain = Math.sin(Math.PI * age) * dissipate
      const size = (.034 + .028 * (index % 6)) * gain
      mark.scale.set(size * (1.10 + age), size, size * 1.06)
      mark.rotation.set(age, phase, 0)
      mark.updateMatrix()
      bubbles.setMatrixAt(index, mark.matrix)
      bubbles.setColorAt(index, color.copy(course.color).lerp(ivory, .69))
    }
    bubbles.instanceMatrix.needsUpdate = true
    if (bubbles.instanceColor) bubbles.instanceColor.needsUpdate = true
  }
}
