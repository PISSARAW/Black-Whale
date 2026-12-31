import { motionOf } from '@black-whale/clash/fighterMovement'
import { it, expect } from 'vitest'
import * as THREE from 'three'
import { beginFight, createFight, performAttack, tickFight } from '@black-whale/clash/engine'
import { EMPTY_INPUT, type FightState } from '@black-whale/clash/types'
import { defaultFightComfort } from '@black-whale/clash/fightComfort'
import { createFightImpactScene } from '@black-whale/clash/fightImpactScene'
import { fightSoundEvents } from '@black-whale/clash/audio/events'
import { fightCueMix } from './audio/cueMix'
import { damageArenaObject } from '@black-whale/clash/arenaSimulation'
import { withKameos } from '@black-whale/clash/kameos/state'
import { createTrapZone } from './kameos/trapZone'
import { behaviorOf } from '@black-whale/clash/opponentBehavior'
import { FIGHTING_ROSTER } from '@black-whale/clash/roster'
import { probeFollowUp, tacticalFootwork } from '@black-whale/clash/opponentFootwork'
import { aiKameoCall } from '@black-whale/clash/kameos/ai'
import { fightReplayHash } from '@black-whale/clash/fightReplayHash'

function duel() {
  const id = FIGHTING_ROSTER.find((f) => behaviorOf(f.id) === 'adaptive')!.id
  return beginFight(
    withKameos(
      createFight('bill', id, {
        mode: 'versus-ai',
        environment: { stageId: 'observation-deck', arenaInteractions: true, immersive: true },
      }),
      { player: 'luzurus', opponent: 'morena' },
    ),
  )
}

it.each(['quality', 'performance'] as const)(
  'caps effects for rapid contacts in %s and clears light on rewind',
  (graphics) => {
    const initial = duel()
    initial.player.x = 45
    initial.opponent.x = 50
    let state = performAttack(initial, 'player', 'heavy')
    for (let n = 0; n < 50 && !state.impact; n++)
      state = tickFight(state, EMPTY_INPUT, { ai: false, dt: 1 / 60, opponentInput: EMPTY_INPUT })
    expect(state.impact?.damage).toBeGreaterThan(0)
    const scene = new THREE.Scene()
    const comfort = { ...defaultFightComfort(), graphics }
    const fx = createFightImpactScene({
      THREE,
      scene,
      initial,
      comfort: () => comfort,
      geometry: (g) => g,
      glow: (color) => new THREE.MeshBasicMaterial({ color }),
    })
    const hash = fightReplayHash(state)
    for (let sequence = 1; sequence <= 12; sequence++)
      fx.emit({ ...state, impact: { ...state.impact!, sequence, critical: true } }, sequence)
    expect(scene.children.length).toBeLessThanOrEqual(graphics === 'quality' ? 29 : 12)
    expect(Boolean(scene.getObjectByName('fight-impact-light'))).toBe(graphics === 'quality')
    fx.animate(110)
    expect(scene.getObjectByName('fight-impact-light')).toBeUndefined()
    fx.emit(initial, 115)
    expect(scene.children).toHaveLength(0)
    fx.emit(state, 120)
    comfort.flashes = false
    fx.animate(121)
    expect(scene.children).toHaveLength(0)
    expect(fightReplayHash(state)).toBe(hash)
    fx.dispose()
  },
)

it('shows preparation, then only the real active radius even after withdrawal', () => {
  const state = duel()
  const slot = state.kameos!.player!
  slot.phase = 'acting'
  slot.phaseFrames = 6
  const scene = new THREE.Scene()
  const zones = createTrapZone({
    scene,
    worldX: (x) => x / 10,
    buildFighter: () => {
      throw Error()
    },
  })
  zones.sync(state)
  const ring = scene.getObjectByName('support-zone:player')!
  expect(ring.scale.x).toBeLessThan(0.5)
  slot.phase = 'reserve'
  slot.trap = { x: 44, remainingFrames: 3 }
  zones.sync(state)
  expect(ring.scale.x).toBeCloseTo(0.5)
  expect(ring.position.x).toBeCloseTo(4.4)
  delete slot.trap
  zones.sync(state)
  expect(ring.visible).toBe(false)
  zones.dispose()
  expect(scene.children).toHaveLength(0)
})

it('never announces a concealed attachment, pull or release to the other seat', () => {
  const before = duel()
  const attached: FightState = {
    ...before,
    frame: 1,
    bungeeGum: { owner: 'opponent', target: 'player', hidden: true, retracting: false },
  }
  const pull = { ...attached, frame: 2, bungeeGum: { ...attached.bungeeGum!, retracting: true } }
  const released = { ...before, frame: 3 }
  for (const [a, b, kind] of [
    [before, attached, 'gum'],
    [attached, pull, 'tether-pull'],
    [pull, released, 'tether-release'],
  ] as const) {
    expect(fightSoundEvents(a, b, 'player').map((e) => e.kind)).not.toContain(kind)
    expect(fightSoundEvents(a, b, 'opponent').map((e) => e.kind)).toContain(kind)
    expect(fightSoundEvents(b, b).map((e) => e.kind)).not.toContain(kind)
  }
})
it('sounds the actual damaged and destroyed surface once with higher priority at rupture', () => {
  const state = duel()
  const hit = damageArenaObject({ ...state, frame: 1 }, 'arena:crate:34', 5)
  const broken = damageArenaObject({ ...hit, frame: 2 }, 'arena:crate:34', 40)
  const first = fightSoundEvents(state, hit).find((e) => e.kind === 'cover-hit')!
  const last = fightSoundEvents(hit, broken).find((e) => e.kind === 'cover-break')!
  expect(first.x).toBe(34)
  expect(fightCueMix(last).priority).toBeGreaterThan(fightCueMix(first).priority)
  expect(fightSoundEvents(broken, broken)).toEqual([])
})

it('uses a bounded feint only after visible blocks and can abandon it', () => {
  const state = duel()
  state.player.x = 45
  state.opponent.x = 53
  state.opponent.observedHabits = {
    lastFrame: 100,
    firstSeenAt: 60,
    seenAttackFrame: null,
    sightings: [],
    exchanges: [60, 100].map((at, i) => ({ at, sequence: i + 1, zone: 'torso', blocked: true })),
  }
  state.frame = 114
  expect(tacticalFootwork(state)?.left).toBe(true)
  state.frame = 120
  expect(tacticalFootwork(state)?.right).toBe(true)
  state.frame = 127
  expect(probeFollowUp(state, 8)?.[0]).toBe('lowLight')
  state.frame = 150
  expect(probeFollowUp(state, 8)).toBeNull()
  expect(tacticalFootwork({ ...state, frame: 114, forecastSimulation: true })).toBeNull()
})
it('uses cover at low health, vaults when safe and loses sight of crouching targets', () => {
  const state = duel()
  state.player.x = 28
  state.opponent.x = 40
  expect(tacticalFootwork(state)?.jump).toBe(true)
  state.opponent.health = 10
  expect(tacticalFootwork(state)).toMatchObject({ down: true, guard: true })
  expect(aiKameoCall(state, 'opponent')).toBe('forward')
  state.player.crouching = true
  expect(tacticalFootwork(state)).toBeNull()
  expect(aiKameoCall(state, 'opponent')).toBeUndefined()
})

it('reserves the offensive call at mid range for a grounded string and rejects the wrong facing', () => {
  const state = duel()
  state.opponent.x = 56
  state.player.x = 42
  expect(aiKameoCall(state, 'opponent')).toBeUndefined()
  state.player.comboHits = 2
  state.player.hitStun = 8
  expect(aiKameoCall(state, 'opponent')).toBe('forward')
  state.opponent.facing = 1
  expect(aiKameoCall(state, 'opponent')).toBeUndefined()
})
it('breathes once at the end of a tiring dash without using the hidden reserve', () => {
  const state = duel()
  state.player.health = 10
  state.player.motion = {
    ...motionOf(state.player),
    dash: { direction: 1, frame: 7, frames: 8, peak: 3 },
  }
  const next = { ...state, frame: 1, player: { ...state.player, motion: undefined } }
  const sounds = fightSoundEvents(state, next).filter((e) => e.kind === 'exertion')
  expect(sounds).toHaveLength(1)
  expect(fightCueMix(sounds[0])).toEqual({ channel: 'voices', priority: 0 })
  expect(fightSoundEvents(next, next)).toEqual([])
})
it('a confirmed relay replaces the generic support action cue', () => {
  const state = duel()
  const slot = state.kameos!.opponent!
  slot.phase = 'acting'
  slot.phaseFrames = 11
  const next = {
    ...state,
    frame: 1,
    kameos: {
      opponent: {
        ...slot,
        phaseFrames: 12,
        relay: true as const,
        fighter: { ...slot.fighter, aura: slot.fighter.aura - 20 },
      },
    },
  }
  const kinds = fightSoundEvents(state, next).map((e) => e.kind)
  expect(kinds).toContain('assist-relay')
  expect(kinds).not.toContain('assist-action')
})
