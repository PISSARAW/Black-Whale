import * as THREE from 'three'
import { collectionTiming, sealTiming } from '../interactionEffect'

function lightMaterial(color: string) {
  return new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    toneMapped: false,
  })
}

function sparks(color: string, count: number) {
  const material = lightMaterial(color)
  const mesh = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1, 0), material, count)
  mesh.visible = false
  mesh.frustumCulled = false
  return { mesh, material, transform: new THREE.Object3D() }
}

function ease(time: number, from: number, to: number) {
  return THREE.MathUtils.smoothstep(time, from, to)
}

type CardPose = { age: number; height: number; rotation: number }

export function makeCardReveal(root: THREE.Group, card: THREE.Group, tint: string) {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const haloMaterial = lightMaterial(tint)
  const halo = new THREE.Mesh(new THREE.RingGeometry(0.59, 0.63, 48), haloMaterial)
  halo.rotation.x = -Math.PI / 2
  halo.visible = false
  const embers = sparks(tint, 14)
  root.add(halo, embers.mesh)

  function liftSparks(age: number, height: number) {
    const burst = ease(age, collectionTiming.burst, collectionTiming.end)
    embers.mesh.visible = !reducedMotion && age >= collectionTiming.burst
    if (!embers.mesh.visible) return

    embers.material.opacity = 0.92 * (1 - burst)
    for (let index = 0; index < embers.mesh.count; index += 1) {
      const angle = index * 2.39996
      const spread = 0.72 + (index % 5) * 0.15
      const radius = 0.56 + burst * spread
      embers.transform.position.set(
        Math.cos(angle) * radius,
        height + 0.33 + burst * (0.34 + (index % 4) * 0.17),
        Math.sin(angle) * radius,
      )
      embers.transform.rotation.set(angle + burst, angle, -burst)
      embers.transform.scale.setScalar((0.067 + (index % 3) * 0.022) * (1 - burst * 0.72))
      embers.transform.updateMatrix()
      embers.mesh.setMatrixAt(index, embers.transform.matrix)
    }
    embers.mesh.instanceMatrix.needsUpdate = true
  }

  return {
    reset() {
      halo.visible = false
      embers.mesh.visible = false
      card.scale.setScalar(1)
    },
    animate({ age, height, rotation }: CardPose) {
      const lift = ease(age, 0, collectionTiming.end * 0.73)
      const rise = ease(age, collectionTiming.rise, collectionTiming.burst)
      const collect = ease(age, collectionTiming.burst, collectionTiming.end)
      card.position.y = height + (reducedMotion ? 0.26 : 1.72) * lift
      card.rotation.y = rotation + (reducedMotion ? 0 : lift * 4.8)
      card.scale.setScalar((1 + rise * 0.11) * (1 - collect * 0.98))
      halo.visible = true
      halo.position.y = height - 0.37 + lift * 0.51
      halo.scale.setScalar(0.72 + (reducedMotion ? 0.18 : 2.26) * lift)
      haloMaterial.opacity = 0.85 * (1 - collect)
      liftSparks(age, height)
    },
  }
}

type SealMeshes = {
  gate: THREE.Group
  seal: THREE.Group
  bars: THREE.Mesh[]
  glyph: THREE.Group
  glow: THREE.MeshStandardMaterial
  inscription: THREE.MeshStandardMaterial
}

export function makeSealRelease({ gate, seal, bars, glyph, glow, inscription }: SealMeshes) {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const embers = sparks('#85e9d8', 16)
  gate.add(embers.mesh)

  function releaseSparks(age: number) {
    embers.mesh.visible = !reducedMotion && age >= sealTiming.release && age < sealTiming.end
    if (!embers.mesh.visible) return

    const progress = ease(age, sealTiming.release, sealTiming.end)
    embers.material.opacity = 0.76 * (1 - progress)
    for (let index = 0; index < embers.mesh.count; index += 1) {
      const span = (index / (embers.mesh.count - 1) - 0.5) * 2
      const scatter = 0.11 + (index % 4) * 0.14
      embers.transform.position.set(
        -0.12 + Math.sin(index * 2.4) * progress * scatter,
        0.34 + (index % 5) * 0.36 + progress * (0.4 + (index % 3) * 0.26),
        span * (1.3 + progress * 0.32),
      )
      embers.transform.rotation.set(index, progress, -index)
      embers.transform.scale.setScalar((0.037 + (index % 3) * 0.016) * (1 - progress * 0.74))
      embers.transform.updateMatrix()
      embers.mesh.setMatrixAt(index, embers.transform.matrix)
    }
    embers.mesh.instanceMatrix.needsUpdate = true
  }

  return (open: boolean, age: number | undefined) => {
    const elapsed = age ?? 0
    seal.visible = !open || (age !== undefined && age < sealTiming.clear)
    embers.mesh.visible = false
    if (open && age !== undefined) releaseSparks(age)
    if (!seal.visible) return

    const flash =
      ease(elapsed, 0, sealTiming.release) *
      (1 - ease(elapsed, sealTiming.release, sealTiming.clear))
    const fade = 1 - ease(elapsed, 0.09, sealTiming.clear)
    glow.opacity = (0.61 + flash * 0.22) * fade
    glow.emissiveIntensity = 1.45 + flash * 1.35
    inscription.opacity = 1 - ease(elapsed, sealTiming.release, sealTiming.clear)
    glyph.scale.setScalar(1.48 + flash * 0.29)

    for (const [index, bar] of bars.entries()) {
      const retract = reducedMotion
        ? 0
        : ease(elapsed, 0.08 + Math.abs(3 - index) * 0.026, sealTiming.clear)
      bar.scale.y = Math.max(0.001, 1 - retract)
      bar.position.y = 2.56 - 1.28 * bar.scale.y
    }
  }
}
