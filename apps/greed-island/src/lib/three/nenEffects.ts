import * as THREE from 'three'
import { gyoRange, type IslandNen } from '../islandNen'
import { places, type Expedition } from '../island'
import { nenSites, type NenCast } from '../nenHatsu'
import { distance } from '../terrain'
import { clashColour } from './clashAura'
import { worldPoint } from './landscape'

function light(color: string, opacity: number) {
  return new THREE.MeshBasicMaterial({
    color,
    opacity,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
  })
}

function ring(color: string, radius: number) {
  const mesh = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.022, 6, 48), light(color, 0.8))
  mesh.rotation.x = -Math.PI / 2
  return mesh
}

function trace() {
  const group = new THREE.Group()
  const diamond = new THREE.Mesh(new THREE.OctahedronGeometry(0.26), light('#c8faf2', 0.92))
  diamond.scale.y = 1.55
  const orbit = ring('#8debd9', 0.46)
  group.add(diamond, orbit)
  return group
}

function makeCastEffect(scene: THREE.Scene, character: string) {
  const ripples = [ring('#f9c5e0', 0.5), ring('#f9c5e0', 0.5), ring('#f9c5e0', 0.5)]
  const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.27, 0.64, 4), light('#ffe6a1', 0.92))
  arrow.rotation.x = Math.PI / 2
  const bearing = new THREE.Group()
  bearing.add(arrow)
  const impact = new THREE.Group()
  const fistMaterial = light(clashColour(character), 0.88)
  for (let finger = 0; finger < 4; finger++) {
    const knuckle = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.24, 4, 8), fistMaterial)
    knuckle.position.set(-0.3 + finger * 0.2, 0.65 - Math.abs(1.5 - finger) * 0.07, 0)
    impact.add(knuckle)
  }
  const palm = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.18, 5, 10), fistMaterial)
  palm.scale.set(1.42, 0.85, 0.75)
  palm.position.y = 0.3
  impact.add(palm, ring('#a3e4ff', 0.83))

  const chain = new THREE.Group()
  const golden = light(clashColour(character), 0.9)
  const linkShape = new THREE.TorusGeometry(0.13, 0.026, 6, 12)
  const links = Array.from({ length: 14 }, () => new THREE.Mesh(linkShape, golden))
  chain.add(...links)
  const source = new THREE.Vector3()
  scene.add(bearing, chain, impact, ...ripples)

  function showRipples(cast: NenCast, age: number) {
    const resting = cast.hatsu.kind === 'rest'
    const origin = worldPoint(cast.origin)
    for (const [index, wave] of ripples.entries()) {
      const progress = (age + index / 3) % 1
      wave.position.copy(origin)
      wave.position.y += resting ? progress * 1.75 + 0.08 : 0.18 + index * 0.11
      wave.scale.setScalar(resting ? 1 + progress * 0.8 : 1 + progress * 8)
      wave.material.color.set(clashColour(character))
      wave.material.opacity = (1 - progress) * 0.64
      wave.visible = true
    }
  }

  function showChain(cast: NenCast, adventurer: THREE.Vector3, reduced: boolean) {
    const age = cast.elapsed
    const reach = reduced ? 1 : Math.min(age / 0.31, 1, (0.72 - age) / 0.27)
    if (reach <= 0 || age > 0.72) return
    const target = worldPoint(cast.target)
    target.y += 1.05
    source.copy(adventurer)
    source.y += 1.1
    for (const [index, link] of links.entries()) {
      const fraction = ((index + 1) / links.length) * reach
      link.position.copy(source).lerp(target, fraction)
      link.position.y += Math.sin(fraction * Math.PI) * 0.38
      link.lookAt(target.x, target.y, target.z + 0.001)
      link.rotateY(index % 2 ? Math.PI / 3 : 0)
    }
    chain.visible = true
  }

  return (cast: NenCast | undefined, adventurer: THREE.Vector3, reduced: boolean) => {
    bearing.visible = chain.visible = impact.visible = false
    for (const wave of ripples) wave.visible = false
    if (!cast) return
    const progress = reduced ? 0.35 : cast.elapsed / cast.hatsu.duration
    if (cast.hatsu.kind === 'strike') {
      if (cast.combat && cast.elapsed < 0.35) return
      impact.position.copy(worldPoint(cast.target))
      impact.position.y += 0.15
      impact.scale.setScalar(0.4 + Math.sin(Math.PI * progress) * 1.5)
      impact.visible = true
    } else if (cast.hatsu.kind === 'seek') {
      if (cast.combat) return showChain(cast, adventurer, reduced)
      const target = worldPoint(cast.target)
      bearing.position.copy(adventurer)
      bearing.position.y += 2.3
      bearing.rotation.y = Math.atan2(target.x - adventurer.x, target.z - adventurer.z)
      arrow.position.z = 0.89
      bearing.visible = true
    } else {
      showRipples(cast, progress)
    }
  }
}

type Frame = {
  nen: IslandNen
  expedition: Expedition
  adventurer: THREE.Vector3
  time: number
}

export function makeNenEffects(scene: THREE.Scene, character: string) {
  const marks = Object.entries(places)
    .filter(([id]) => id !== 'quay')
    .map(([id, place]) => {
      const mark = trace()
      mark.position.copy(worldPoint(place))
      mark.position.y += 2.05
      scene.add(mark)
      return { id, place, mark }
    })
  const animateCast = makeCastEffect(scene, character)
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  return ({ nen, expedition, time, adventurer }: Frame) => {
    const targets = nen.technique.gyo ? new Set<string>(nenSites(expedition)) : undefined
    for (const { id, place, mark } of marks) {
      mark.visible = Boolean(targets?.has(id)) && distance(expedition.position, place) <= gyoRange
      mark.rotation.y = reduced ? 0 : time * 0.8
    }
    animateCast(nen.cast, adventurer, reduced)
  }
}
