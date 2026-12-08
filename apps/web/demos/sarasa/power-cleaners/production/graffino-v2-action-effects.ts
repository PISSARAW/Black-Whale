import * as T from 'three'
import { group, torus } from '../models/geometry'
import { colors, ease, mark } from './graffino-v2-action'

export function glowTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 96
  const context = canvas.getContext('2d')!
  const fog = context.createRadialGradient(48, 48, 0, 48, 48, 47)
  fog.addColorStop(0, 'rgba(255,255,255,.92)')
  fog.addColorStop(0.4, 'rgba(255,255,255,.58)')
  fog.addColorStop(1, 'rgba(255,255,255,0)')
  context.fillStyle = fog
  context.fillRect(0, 0, 96, 96)
  return new T.CanvasTexture(canvas)
}

export function impact(parent: T.Group, map: T.Texture) {
  const root = group('explosion arrière', parent, [0.12, 1.22, -2.95])
  const light = new T.PointLight(0xffa44a, 0, 18)
  root.add(light)
  const puffs = Array.from({ length: 52 }, (_, i) => {
    const color = i < 25 ? [0xfff0a3, 0xff9a32, 0xfb5418][i % 3] : 0x896358
    const puff = new T.Sprite(
      new T.SpriteMaterial({ color, map, transparent: true, depthWrite: false }),
    )
    root.add(puff)
    return puff
  })
  const core = new T.Sprite(
    new T.SpriteMaterial({
      map,
      color: 0xffa245,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  )
  core.position.y = 0.87
  root.add(core)
  const sparks = new T.InstancedMesh(
    new T.SphereGeometry(0.055, 5, 3),
    new T.MeshBasicMaterial({ color: 0xffb051 }),
    110,
  )
  sparks.frustumCulled = false
  root.add(sparks)
  const debris = new T.Object3D()
  return (age: number) => {
    root.visible = age >= 0 && age < 4.5
    if (!root.visible) return
    light.intensity = 265 * Math.exp(-age * 6.4)
    core.scale.set(3.2 + age * 5.2, 1.8 + age * 3.9, 1)
    core.material.opacity = 0.94 * Math.exp(-age * 3.5)
    puffs.forEach((puff, i) => {
      const spark = i < 25
      const delay = (i % 7) * 0.023 + (spark ? 0 : 0.12)
      const life = Math.max(0, age - delay)
      const dir = Math.sin(i * 5.217)
      puff.position.set(
        dir * (0.56 + life * (spark ? 4.3 : 3.4)),
        0.26 + (i % 7) * 0.31 + life * (3.4 + (i % 5) * 0.67) - life ** 2 * 0.31,
        -0.1 - (i % 6) * 0.2 + life * Math.cos(i * 6.4) * 0.53,
      )
      puff.scale.setScalar(0.68 + (i % 5) * 0.25 + life * (spark ? 1.92 : 2.48))
      puff.material.opacity =
        age < delay ? 0 : (spark ? 0.92 : 0.66) * Math.exp(-life * (spark ? 1.95 : 0.53))
    })
    for (let i = 0; i < sparks.count; i++) {
      const launch = Math.min(1.8, age)
      debris.position.set(
        Math.sin(i * 8.67) * launch * (3 + (i % 6)),
        Math.max(0, 0.35 + launch * (4 + (i % 5)) - 3.65 * launch ** 2),
        Math.cos(i * 2.33) * launch * 3.6,
      )
      debris.scale.set(0.6, 2.7, 0.65).multiplyScalar(Math.max(0, 1 - age / (1.1 + (i % 6) * 0.1)))
      debris.rotation.z = Math.sin(i * 8.67) * 0.73
      debris.updateMatrix()
      sparks.setMatrixAt(i, debris.matrix)
    }
    sparks.instanceMatrix.needsUpdate = true
  }
}

export function suitEffects(parent: T.Group) {
  const root = group('couronnes de transformation', parent)
  const rings = [0, 1, 2].map((i) =>
    torus(root, 'ruban', {
      major: 0.62 + 0.1 * i,
      minor: 0.018 + 0.005 * i,
      at: [0, 0, 0],
      color: 0xffffe0,
      metal: 0.22,
      glow: 1.1,
    }),
  )
  const light = new T.PointLight(0xffffff, 0, 4)
  root.add(light)
  const mote = new T.InstancedMesh(
    new T.IcosahedronGeometry(0.025, 0),
    new T.MeshBasicMaterial({ color: 0xfff0cc }),
    55,
  )
  root.add(mote)
  mote.frustumCulled = false
  const matrix = new T.Object3D()
  function update(cue: { index: number; p: number; x: number; z: number; flash: number }) {
    const { index, p, x, z, flash } = cue
    const color = mark(colors[index]).light
    const spread = ease(p, 0.13, 0.33) * (1 - ease(p, 0.77, 1))
    root.visible = spread > 0.01
    if (!root.visible) return
    root.position.set(x, 0.12, z)
    light.position.set(0.03, 1.15, 0.55)
    light.color.setHex(color)
    light.intensity = 3 * spread + 10 * flash
    rings.forEach((ring, i) => {
      const height = ease(p, 0.18 + 0.04 * i, 0.85 + 0.035 * i)
      ring.position.set(0.2 * Math.sin(p * 7 + index), 0.15 + 1.5 * height, 0.03)
      const tilt = [1.32, 0.21, 1.55, 0.91, 0.54, 1.11, 1.4][index]
      const spin = [1.1, 0.14, 3.6, 8.6, 0.9, -4.1, 0.43][index]
      const width = [0.94, 0.72, 1, 0.79, 1.19, 1.4, 0.94][index]
      const scale = (0.38 + 0.61 * spread) * (1 + flash * 0.4)
      ring.rotation.set(tilt + 0.24 * Math.sin(p * 9 + i + index), i * spin * 0.17, p * spin)
      ring.scale.set(width * scale, scale / width, scale)
      ring.visible = index !== 1 || i !== 2
      const material = ring.material as T.MeshStandardMaterial
      material.color.setHex(color)
      material.emissive.setHex(color)
    })
    for (let i = 0; i < mote.count; i++) {
      const theta = i * 2.399 + p * (index % 2 ? -7 : 6)
      const r = (0.44 + (0.44 * (i % 11)) / 11) * (1.07 + flash)
      matrix.position.set(
        Math.cos(theta) * r,
        0.16 + 1.56 * ease(p, 0.19, 0.87) + 0.28 * Math.sin(i * 1.83),
        Math.sin(theta) * r,
      )
      matrix.scale.setScalar(spread * (0.4 + (i % 7) * 0.19))
      matrix.updateMatrix()
      mote.setMatrixAt(i, matrix.matrix)
    }
    mote.instanceMatrix.needsUpdate = true
  }
  return { root, update }
}
