import { impactBrush } from './impactBrush'
import { FIGHT_FPS } from './fightClock'
import type * as Three from 'three'
import { comfortableImpact, type FightComfort } from './fightComfort'
import { createCombatImpactShake } from './combatImpactShake'
import { fightWorldX, fightWorldY } from './fightCoordinates'
import { fightContactStyle } from './fightContactStyle'
import { closeFightPosition } from './fightCloseSpacing'
import { humanAnimationRig } from '@black-whale/scene-kit/tour/humanAnimation'
import { physicalRosterPair } from './fightPhysicalRoster'
import { fightContactTarget } from './fightContactAlignment'
import { fightRigOf } from './fightRig'
import { anatomicalContactZone, surfaceContactAt } from './fightSurfaceContact'
import { fightImpactPunctuation } from './fightImpactPunctuation'
import { feitanBladeSpark } from './feitanSignatureImpact'
import type { FightImpact, FightSide, FightState } from './types'

function visibleMove(state: FightState, impact: FightImpact) {
  if (impact.concealed) return undefined
  return state[impact.attacker].attack?.moveId
}
export function createFightImpactScene(options: {
  THREE: typeof Three
  scene: Three.Scene
  initial: FightState
  comfort: () => FightComfort
  figureOf?: (side: FightSide) => Three.Object3D
  geometry: <T extends Three.BufferGeometry>(made: T) => T
  glow: (colour: number, opacity: number) => Three.MeshBasicMaterial
}) {
  const { THREE, scene, comfort } = options
  const brush = impactBrush(options, scene)
  const shapes = {
    hit: options.geometry(new THREE.SphereGeometry(0.045, 5, 4)),
    guard: options.geometry(new THREE.BoxGeometry(0.025, 0.09, 0.025)),
    parry: options.geometry(new THREE.TorusGeometry(0.16, 0.014, 4, 24)),
    clash: options.geometry(new THREE.TorusGeometry(0.22, 0.025, 6, 32)),
    ray: options.geometry(new THREE.BoxGeometry(0.24, 0.014, 0.014)),
    wave: options.geometry(new THREE.TorusGeometry(0.13, 0.012, 5, 28)),
  }
  const materials = {
    hit: options.glow(0xffd36a, 1),
    guard: options.glow(0x67d9ff, 1),
    parry: options.glow(0xffffff, 1),
    clash: options.glow(0x9ee7ff, 1),
  }
  const sparks: Array<{
    mesh: Three.Mesh
    origin: Three.Vector3
    velocity: Three.Vector3
    born: number
    size: number
    ring: boolean
  }> = []
  const light = new THREE.PointLight(0xffdb9c, 0, 2.4)
  light.name = 'fight-impact-light'
  let litAt = -Infinity
  function illuminate(origin: Three.Vector3, now: number, rank: number) {
    if (rank < 2 || comfort().graphics === 'performance') return
    light.position.copy(origin)
    light.position.z += 0.45
    litAt = now
    light.intensity = rank === 3 ? 0.85 : 0.45
    light.userData.peak = light.intensity
    scene.add(light)
  }
  function limitParticles() {
    const budget = comfort().graphics === 'performance' ? 11 : 27
    while (sparks.length > budget) scene.remove(sparks.shift()!.mesh)
  }
  let last = options.initial.impact?.sequence ?? 0
  let lastClash = options.initial.attackClash?.sequence ?? 0
  const shake = createCombatImpactShake()
  let frame = options.initial.frame
  let round = options.initial.roundNumber
  function clearParticles() {
    brush.clear()
    for (const spark of sparks) scene.remove(spark.mesh)
    sparks.length = 0
    scene.remove(light)
  }
  function observe(state: FightState) {
    const changed = round !== state.roundNumber
    const rewind = !changed && state.frame < frame
    if (changed || rewind) {
      clearParticles()
      last = rewind ? (state.impact?.sequence ?? 0) : 0
      lastClash = rewind ? (state.attackClash?.sequence ?? 0) : 0
    }
    round = state.roundNumber
    frame = state.frame
    shake.observe(state)
  }
  function emitClash(state: FightState, now: number) {
    const clash = state.attackClash
    if (clash && clash.sequence !== lastClash) {
      lastClash = clash.sequence
      if (!comfort().flashes) return
      const origin = new THREE.Vector3(
        fightWorldX(clash.position.x),
        fightWorldY(clash.position.y),
        0.3,
      )
      for (let i = 0; i < 2; i++) {
        const mesh = new THREE.Mesh(shapes.clash, materials.clash)
        mesh.name = 'fight-contact-clash'
        mesh.rotation.z = i * (Math.PI / 2)
        mesh.position.copy(origin)
        scene.add(mesh)
        sparks.push({
          origin,
          mesh,
          velocity: new THREE.Vector3(),
          born: now,
          size: 0.9 + i * 0.25,
          ring: true,
        })
      }
    }
  }
  function emitPunctuation(options: {
    origin: Three.Vector3
    now: number
    style: keyof typeof materials
    facing: number
    punctuation: ReturnType<typeof fightImpactPunctuation>
    profile: ReturnType<typeof comfortableImpact>
  }) {
    const { origin, now, style, punctuation, profile } = options
    if (punctuation.wave) {
      const mesh = new THREE.Mesh(shapes.wave, materials[style])
      mesh.name = 'fight-contact-wave'
      mesh.position.copy(origin)
      scene.add(mesh)
      sparks.push({
        origin,
        mesh,
        velocity: new THREE.Vector3(),
        born: now,
        size: (0.8 + punctuation.rank * 0.18) * (punctuation.waveScale ?? 1),
        ring: true,
      })
    }
    const rays =
      comfort().graphics === 'performance' ? Math.min(3, punctuation.rays) : punctuation.rays
    for (let i = 0; i < rays; i++) {
      const spread = rays <= 1 ? 0 : i / (rays - 1) - 0.5
      const angle =
        spread * Math.PI * 1.15 + (punctuation.direction * options.facing < 0 ? Math.PI : 0)
      const mesh = new THREE.Mesh(shapes.ray, materials[style])
      mesh.name = 'fight-contact-ray'
      mesh.rotation.z = angle
      mesh.position.copy(origin)
      scene.add(mesh)
      sparks.push({
        origin,
        mesh,
        velocity: new THREE.Vector3(
          Math.cos(angle) * profile.sparkSpeed * 0.72,
          Math.sin(angle) * profile.sparkSpeed * 0.72,
          0,
        ),
        born: now,
        size: 0.55 + punctuation.rank * 0.12,
        ring: false,
      })
    }
  }
  return {
    emit(state: FightState, now: number) {
      observe(state)
      emitClash(state, now)
      limitParticles()
      const impact = state.impact
      if (!impact || impact.sequence === last) return
      last = impact.sequence
      const style = fightContactStyle(impact)
      if (style === 'evaded') return
      const { id, facing } = state[impact.attacker]
      const moveId = visibleMove(state, impact)
      const profile = comfortableImpact({
        impact,
        attacker: id,
        moveId,
        comfort: comfort(),
      })
      const punctuation = fightImpactPunctuation(impact, moveId)
      shake.hit(impact, { profile, facing })
      if (!profile.sparks) return
      const origin = contactOrigin(THREE, { state, impact, figureOf: options.figureOf })
      if (!impact.concealed)
        brush.hit(origin, now, { rank: punctuation.rank, guard: style !== 'hit', facing })
      const speed = style === 'parry' ? 0 : profile.sparkSpeed
      const count = style === 'parry' ? 1 : Math.min(profile.sparks, 2 + punctuation.rank * 3)
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2
        const mesh = new THREE.Mesh(shapes[style], materials[style])
        mesh.name = `fight-contact-${style}`
        mesh.rotation.z = angle
        mesh.position.copy(origin)
        scene.add(mesh)
        sparks.push({
          origin,
          mesh,
          velocity: new THREE.Vector3(Math.cos(angle) * speed, Math.sin(angle) * speed, 0),
          born: now,
          size: profile.sparkSize,
          ring: style === 'parry',
        })
      }
      emitPunctuation({
        origin,
        now,
        style,
        punctuation,
        profile,
        facing,
      })
      limitParticles()
      illuminate(origin, now, punctuation.rank)
    },
    animate(now: number) {
      if (!comfort().flashes) return clearParticles()
      brush.animate(now)
      if (light.parent) {
        const decay = Math.max(0, 1 - Math.max(0, now - litAt) / 95)
        light.intensity = light.userData.peak * decay ** 2
        if (!decay) scene.remove(light)
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const spark = sparks[i],
          age = Math.max(0, now - spark.born)
        // Speeds are authored per simulation tick. Sample from birth, never per draw.
        const ticks = (age * FIGHT_FPS) / 1000
        spark.mesh.position.copy(spark.origin).addScaledVector(spark.velocity, ticks)
        if (!spark.ring) spark.mesh.position.y -= 0.0004 * ticks * ticks
        spark.mesh.scale.setScalar(
          spark.size * (spark.ring ? 0.5 + age / 180 : Math.max(0.01, 1 - age / 360)),
        )
        if (age > 360) {
          scene.remove(spark.mesh)
          sparks.splice(i, 1)
        }
      }
    },
    shake(camera: Three.PerspectiveCamera, _now: number) {
      if (comfort().shake <= 0) return
      const offset = shake.offset()
      camera.position.x += offset.x
      camera.position.y += offset.y
    },
    dispose: clearParticles,
  }
}

function contactOrigin(
  THREE: typeof Three,
  options: {
    state: FightState
    impact: FightImpact
    figureOf?: (side: FightSide) => Three.Object3D
  },
): Three.Vector3 {
  const { state, impact } = options
  const { x, y, z } = impact.position
  if (z !== undefined)
    return feitanBladeSpark(new THREE.Vector3(fightWorldX(x), fightWorldY(y), z), options)
  const origin = new THREE.Vector3(
    fightWorldX(x),
    fightWorldY(displayContactHeight(state, impact)),
    0.25,
  )
  alignCloseImpact(origin, options)
  return feitanBladeSpark(origin, options)
}

function alignCloseImpact(
  origin: Three.Vector3,
  options: {
    state: FightState
    impact: FightImpact
    figureOf?: (side: FightSide) => Three.Object3D
  },
) {
  const { state, impact } = options
  const side = impact.attacker === 'player' ? 'opponent' : 'player'
  const attacker = state[impact.attacker]
  const target = state[side]
  if (alignPhysicalHit(origin, options)) return
  const close = closeFightPosition(state, side, { body: target, rival: attacker })
  origin.x += fightWorldX(close.x) - fightWorldX(target.x)
  if (close.z) origin.z = 0.38
  alignNeedleHead(origin, options)
}

function alignNeedleHead(
  origin: Three.Vector3,
  options: Parameters<typeof alignCloseImpact>[1],
): void {
  const { state, impact } = options
  const side = impact.attacker === 'player' ? 'opponent' : 'player'
  const attacker = state[impact.attacker]
  if (attacker.attack?.moveId !== 'illumi:neutralSpecial' || impact.zone !== 'head') return
  const figure = options.figureOf?.(side)
  const head = figure && humanAnimationRig(figure)?.head
  if (head) {
    head.getWorldPosition(origin)
    origin.x -= attacker.facing * 0.12
    origin.z += 0.25
  }
}

function alignPhysicalHit(
  origin: Three.Vector3,
  options: Parameters<typeof alignCloseImpact>[1],
): boolean {
  const { state, impact } = options
  const side = impact.attacker === 'player' ? 'opponent' : 'player'
  const human = options.figureOf && humanAnimationRig(options.figureOf(side))
  if (!human || !anatomicalPhysicalHit(state, impact)) return false
  const attacker = state[impact.attacker]
  const recorded =
    options.figureOf &&
    surfaceContactAt(options.figureOf(impact.attacker), state.frame, impact.sequence)
  const zone = anatomicalContactZone(attacker, state[side], impact.zone)
  origin.copy(recorded ?? fightContactTarget(fightRigOf(human), zone, attacker.facing))
  origin.z += 0.12
  return true
}

function anatomicalPhysicalHit(state: FightState, impact: FightImpact): boolean {
  const other = impact.attacker === 'player' ? 'opponent' : 'player'
  return (
    physicalRosterPair(state[impact.attacker].id, state[other].id) &&
    !impact.blocked &&
    !impact.parried &&
    impact.projectileId === null &&
    !impact.transfer &&
    !impact.objectTransfer
  )
}

/** Elevated melee silhouettes can cross the lower collision box before reaching the body. */
function displayContactHeight(state: FightState, impact: FightImpact): number {
  if (!elevatedStrike(state[impact.attacker].attack?.moveId, impact)) return impact.position.y
  const target = state[impact.attacker === 'player' ? 'opponent' : 'player']
  if (target.hanzoProjection || target.knockdownFrames > 0) return impact.position.y
  const height = impact.blocked || target.crouching ? 9 : 14
  return Math.max(impact.position.y, target.y + height)
}

function elevatedStrike(moveId: string | undefined, impact: FightImpact): boolean {
  if (impact.projectileId !== null || impact.transfer || impact.objectTransfer) return false
  return moveId === 'hisoka:standingHeavy' || moveId === 'kurapika:standingHeavy'
}
