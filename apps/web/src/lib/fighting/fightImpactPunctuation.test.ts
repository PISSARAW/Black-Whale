import { describe, expect, it } from 'vitest'
import * as THREE from 'three'
import { strikeCameraAccent } from './combatCameraAccent'
import { createFightImpactScene } from '@black-whale/clash/fightImpactScene'
import { fightImpactPunctuation } from '@black-whale/clash/fightImpactPunctuation'
import { createFightState } from '@black-whale/clash/fightState'
import { defaultFightComfort } from '@black-whale/clash/fightComfort'
import type { FightImpact, FightState } from '@black-whale/clash/types'
import { FEITAN_FINAL_REVERSAL, FEITAN_SECOND_CUT } from '@black-whale/clash/feitanSignatureImpact'

function impact(flags: Partial<FightImpact> = {}): FightImpact {
  return {
    sequence: 1,
    attacker: 'player',
    kind: 'heavy',
    blocked: false,
    parried: false,
    avoided: false,
    invulnerable: false,
    critical: false,
    counterHit: false,
    punish: false,
    knockdown: false,
    wallSplat: false,
    zone: 'torso',
    projectileId: null,
    transfer: false,
    objectTransfer: false,
    concealed: false,
    damage: 20,
    points: 0,
    position: { x: 50, y: 8 },
    ...flags,
  } as FightImpact
}

describe('shared impact punctuation', () => {
  it.each(['player', 'opponent'] as const)(
    'emits Feitan’s second spark on the posed blade for %s',
    (side) => {
      const state = createFightState(
        side === 'player' ? 'feitan' : 'kurapika',
        side === 'player' ? 'kurapika' : 'feitan',
      )
      const figure = new THREE.Group()
      const blade = new THREE.Group()
      figure.position.set(0.2, 1.13, 0.44)
      blade.name = `feitan-blade:${side}`
      blade.rotation.z = side === 'player' ? 1.2 : -1.2
      figure.add(blade)
      state[side].attack = {
        moveId: FEITAN_SECOND_CUT,
        kind: 'light',
        frame: 6,
        impacted: true,
        confirmedHit: true,
        auraCharged: false,
        concealed: false,
        hatsuSource: null,
        projectileSpawned: false,
        reversal: false,
      }
      const scene = new THREE.Scene()
      const effect = createFightImpactScene({
        THREE,
        scene,
        initial: state,
        comfort: defaultFightComfort,
        figureOf: () => figure,
        geometry: (made) => made,
        glow: (color) => new THREE.MeshBasicMaterial({ color }),
      })
      effect.emit({ ...state, impact: impact({ attacker: side, kind: 'light' }) }, 0)
      const mark = scene.getObjectByName('fight-contact-hit')!
      expect(mark).toBeDefined()
      const edge = new THREE.Line3(
        blade.localToWorld(new THREE.Vector3(0, -0.15, 0)),
        blade.localToWorld(new THREE.Vector3(0, -0.95, 0)),
      )
      expect(
        edge
          .closestPointToPoint(mark.position, true, new THREE.Vector3())
          .distanceTo(mark.position),
      ).toBeLessThan(0.00001)
    },
  )

  it('gives a clean reversal its own camera and sound emphasis while preserving guard', () => {
    const ordinary = fightImpactPunctuation(impact({ knockdown: true }))
    const reversal = fightImpactPunctuation(impact({ knockdown: true }), FEITAN_FINAL_REVERSAL)
    expect(reversal.cameraPush).toBeGreaterThan(ordinary.cameraPush)
    expect(reversal.thumpHz).toBeLessThan(ordinary.thumpHz)
    expect(fightImpactPunctuation(impact({ blocked: true }), FEITAN_FINAL_REVERSAL)).toEqual(
      fightImpactPunctuation(impact({ blocked: true })),
    )
  })
  it('ranks light, heavy and decisive contacts and silences evasions', () => {
    const light = fightImpactPunctuation(impact({ kind: 'light' }))
    const heavy = fightImpactPunctuation(impact())
    const counter = fightImpactPunctuation(impact({ counterHit: true }))
    expect(light.rank).toBe(1)
    expect(heavy.rank).toBe(2)
    expect(counter.rank).toBe(3)
    expect(counter.rays).toBeGreaterThan(heavy.rays)
    expect(fightImpactPunctuation(impact({ avoided: true }))).toMatchObject({
      rank: 0,
      rays: 0,
      wave: false,
    })
  })

  it('makes guard recoil and head / low contacts point camera accents differently', () => {
    expect(fightImpactPunctuation(impact({ blocked: true })).direction).toBeLessThan(0)
    expect(fightImpactPunctuation(impact({ zone: 'head' })).cameraLook).toBeGreaterThan(0)
    expect(fightImpactPunctuation(impact({ zone: 'feet' })).cameraLook).toBeLessThan(0)
  })

  it('adds directional rays and a heavy wave at the anatomical contact', () => {
    const state = createFightState('phinks', 'kurapika') as FightState
    state.phase = 'fighting'
    state.player.attack = {
      kind: 'heavy',
      frame: 20,
      impacted: true,
      confirmedHit: true,
      auraCharged: false,
      concealed: false,
      hatsuSource: null,
      projectileSpawned: false,
      reversal: false,
    }
    state.impact = impact({ counterHit: true })
    const scene = new THREE.Scene()
    const effect = createFightImpactScene({
      THREE,
      scene,
      initial: { ...state, impact: null },
      comfort: defaultFightComfort,
      geometry: (made) => made,
      glow: (color) => new THREE.MeshBasicMaterial({ color }),
    })
    effect.emit(state, 100)
    expect(scene.getObjectByName('fight-contact-wave')).toBeDefined()
    expect(scene.children.filter(({ name }) => name === 'fight-contact-ray')).toHaveLength(10)
    const before = scene.children.length
    effect.emit(state, 100)
    expect(scene.children).toHaveLength(before)
    effect.animate(500)
    expect(scene.children).toHaveLength(0)
  })

  it('feeds the same decisive contact into the camera phrase', () => {
    const state = createFightState('phinks', 'kurapika') as FightState
    state.player.attack = {
      kind: 'heavy',
      frame: 20,
      impacted: true,
      confirmedHit: true,
      auraCharged: false,
      concealed: false,
      hatsuSource: null,
      projectileSpawned: false,
      reversal: false,
    }
    state.impact = impact()
    const plain = strikeCameraAccent(state, 'player')
    state.impact = impact({ counterHit: true, zone: 'head' })
    const counter = strikeCameraAccent(state, 'player')
    expect(counter.push).toBeGreaterThan(plain.push)
    expect(counter.look).toBeGreaterThan(plain.look)
    expect(Math.abs(counter.tilt)).toBeGreaterThan(Math.abs(plain.tilt))
  })
})

function impactFixture(facing: 1 | -1 = 1) {
  const state = createFightState('bill', 'gel')
  state.phase = 'fighting'
  state.player.facing = facing
  const scene = new THREE.Scene()
  const settings = defaultFightComfort()
  const effect = createFightImpactScene({
    THREE,
    scene,
    initial: state,
    comfort: () => settings,
    geometry: (made) => made,
    glow: (color) => new THREE.MeshBasicMaterial({ color }),
  })
  state.frame = 12
  state.impact = impact({ position: { x: 50, y: 8, z: 0.25 } })
  return { effect, scene, state, settings }
}

function sampleBurst(hz: number) {
  const { scene, state, effect } = impactFixture()
  effect.emit(state, 0)
  for (let i = 0; i <= hz / 5; i++) effect.animate((i * 1000) / hz)
  effect.animate(200)
  return scene.children.map((mesh) => [...mesh.position.toArray(), mesh.scale.x])
}

describe('contact playback across devices', () => {
  it('keeps ballistic trajectories identical at 30, 60 and 120 Hz and repeated timestamps', () => {
    const expected = sampleBurst(60)
    expect(expected.length).toBeGreaterThan(10)
    expect(sampleBurst(30)).toEqual(expected)
    expect(sampleBurst(120)).toEqual(expected)
  })
  it.each([1, -1] as const)(
    'directs the fan along facing %i and reverses it on guard',
    (facing) => {
      const { scene, state, effect } = impactFixture(facing)
      function travel(blocked: boolean) {
        state.impact = impact({
          blocked,
          sequence: blocked ? 2 : 1,
          position: { x: 50, y: 8, z: 0.25 },
        })
        effect.emit(state, 0)
        effect.animate(100)
        const rays = scene.children.filter((m) => m.name === 'fight-contact-ray')
        const shift = rays.reduce((sum, m) => sum + m.position.x, 0)
        effect.animate(400)
        return shift
      }
      expect(travel(false) * facing).toBeGreaterThan(0)
      expect(travel(true) * facing).toBeLessThan(0)
    },
  )
  it('suppresses flashes, including clashes, and cancels existing particles', () => {
    const { scene, state, effect, settings } = impactFixture()
    effect.emit(state, 0)
    expect(scene.children.length).toBeGreaterThan(0)
    settings.flashes = false
    effect.animate(10)
    expect(scene.children).toHaveLength(0)
    state.impact = impact({ sequence: 2, parried: true })
    state.attackClash = {
      sequence: 1,
      winner: null,
      playerRen: 1,
      opponentRen: 1,
      frame: 12,
      position: { x: 50, y: 8 },
    }
    effect.emit(state, 20)
    settings.flashes = true
    effect.emit(state, 30)
    expect(scene.children).toHaveLength(0)
  })
  it('clears particles on seek and accepts reused sequence numbers in a new round', () => {
    const { scene, state, effect } = impactFixture()
    effect.emit(state, 0)
    effect.emit({ ...state, frame: 3, impact: impact({ sequence: 4 }) }, 20)
    expect(scene.children).toHaveLength(0)
    effect.emit({ ...state, frame: 4, roundNumber: 2, impact: impact({ sequence: 4 }) }, 30)
    expect(scene.children.length).toBeGreaterThan(0)
  })
  it('allows a counter to supersede a normal hit but never adds both shakes', () => {
    const { state, effect } = impactFixture()
    const camera = new THREE.PerspectiveCamera()
    effect.emit(state, 0)
    effect.shake(camera, 0)
    const ordinary = camera.position.y
    camera.position.set(0, 0, 0)
    state.impact = impact({ kind: 'light', counterHit: true, sequence: 2 })
    effect.emit(state, 0)
    effect.shake(camera, 0)
    expect(camera.position.y).toBeGreaterThan(0)
    expect(camera.position.y).toBeLessThan(ordinary)
  })
  it('does not carry a previous impact into the next startup', () => {
    const { state } = impactFixture()
    state.player.attack = {
      kind: 'light',
      frame: 1,
      impacted: false,
      confirmedHit: false,
      auraCharged: false,
      concealed: false,
      hatsuSource: null,
      projectileSpawned: false,
      reversal: false,
    }
    expect(strikeCameraAccent(state, 'player')).toEqual(
      strikeCameraAccent({ ...state, impact: null }, 'player'),
    )
  })
})
