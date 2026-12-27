import { ARENA_CONTRACTS } from './contracts.gen'
import { requiresScene } from '../sceneRequirements'
import { describe, expect, it } from 'vitest'
import { combatReducer, initialCombatState } from '../../combat/reducer'
import type { CombatState } from '../../combat/types'
import { HATSU_PROFILES, HATSU_VISUAL_SIGNATURE_BY_KIND } from '../../nen/hatsuRegistry'
import { arenaHatsuAudioSignature } from '../audio'
import { BLACK_WHALE_ARENA_CONTRACTS } from './blackWhale'

describe('production treatment for 32 Black Whale Hatsu', () => {
  it('assigns a TourSense visual and a dedicated two-tone sound to every Hatsu', () => {
    const sounds = new Set<string>()
    for (const contract of BLACK_WHALE_ARENA_CONTRACTS) {
      const profile = HATSU_PROFILES.find(({ id }) => id === contract.id)!
      const visual = HATSU_VISUAL_SIGNATURE_BY_KIND[profile.kind]
      expect(visual.manifestation, contract.id).toBeTruthy()
      const sound = arenaHatsuAudioSignature(profile)
      sounds.add(`${sound.base}:${sound.accent}:${sound.duration}:${sound.wave}`)
    }
    expect(sounds.size).toBe(32)
  })

  it.each(ARENA_CONTRACTS)(
    '$id succeeds for either prepared duellist or requires a separate scene',
    (contract) => {
      const base = scenario(contract.id)
      for (const side of ['player', 'opponent'] as const) {
        const initial =
          side === 'player'
            ? base
            : {
                ...base,
                player: base.opponent,
                opponent: base.player,
                lastHatsuBySide: { player: base.lastHatsuBySide?.opponent ?? null, opponent: null },
              }
        const next = combatReducer(initial, {
          type: 'HATSU',
          side,
          effect: contract.effect,
          zone: 'torso',
          hatsuId: contract.id,
          cost: 0,
        })
        if (requiresScene(contract.id)) expect(next).toBe(initial)
        else expect(next[side]).not.toEqual(initial[side])
      }
    },
  )

  it.each(ARENA_CONTRACTS)(
    '$id refuses both fighters under forced Zetsu or insufficient aura',
    (contract) => {
      const initial = scenario(contract.id)
      for (const side of ['player', 'opponent'] as const) {
        for (const reason of [{ forcedZetsu: 1 }, { aura: 0 }]) {
          const state = { ...initial, [side]: { ...initial[side], ...reason } }
          const next = combatReducer(state, {
            type: 'HATSU',
            side,
            effect: contract.effect,
            zone: 'torso',
            hatsuId: contract.id,
            cost: 0,
          })
          expect(next).toEqual(state)
        }
      }
    },
  )

  it('preserves signature tactical differences', () => {
    const base = scenario('base')
    const future = cast(scenario('parallel-future'), 'parallel-future')
    const predator = cast(scenario('rihan-predator'), 'rihan-predator')
    const steal = cast(scenario('steal-chain'), 'steal-chain')
    expect(future.player.position).not.toEqual(base.player.position)
    expect(future.player.mode).toBe('zetsu')
    expect(predator.opponent.empowered).toBe(0)
    expect(steal.opponent.mode).toBe('zetsu')
    expect(steal.opponent.aura).toBeLessThan(base.opponent.aura)
  })

  it('gives the expanded roster distinct attack and defence tools', () => {
    const emperor = cast(scenario('emperor-time'), 'emperor-time')
    const chain = cast(scenario('chain-jail'), 'chain-jail')
    const melody = cast(scenario('melody-enchanting-music'), 'melody-enchanting-music')
    const dance = 'dance-of-the-serpents-bite'
    const mark = cast(scenario(dance), dance)
    expect(mark.lastEvent).toBeNull()
    expect(mark.player.hatsuSequence?.id).toBe(dance)
    const paper = cast({ ...mark, player: { ...mark.player, cooldown: 0 } }, dance)
    expect(paper.player.hatsuSequence).toBeNull()
    const weapon = cast(
      scenario('padaille-weapon-transformation'),
      'padaille-weapon-transformation',
    )
    const snake = cast(scenario('snake-arm'), 'snake-arm')
    const arrow = cast(scenario('grimmel-the-dissonance'), 'grimmel-the-dissonance')

    expect(emperor.player).toMatchObject({ ken: true, gyo: true, empowered: 8 })
    expect(chain.opponent).toMatchObject({ mode: 'zetsu', bound: 3.5 })
    expect(melody.player.ken).toBe(true)
    expect(melody.opponent.cooldown).toBeGreaterThanOrEqual(1.5)
    expect(paper.lastEvent?.technique).toBe('hatsu')
    expect(weapon.lastEvent?.technique).toBe('hatsu')
    expect(snake.opponent.bound).toBe(2.8)
    expect(arrow.lastEvent).toBeNull()
  })

  it('requires Cross Game to warn before restraining', () => {
    const warning = cast(scenario('cross-game'), 'cross-game')
    const ready = { ...warning, player: { ...warning.player, cooldown: 0 } }
    expect(cast(ready, 'cross-game')).toEqual(ready)
    const moved = (x: number): CombatState => ({
      ...ready,
      opponent: { ...ready.opponent, position: [x, 0] },
    })
    expect(cast(moved(3), 'cross-game')).toEqual(moved(3))
    const restraint = cast(moved(1.5), 'cross-game')
    expect(warning.player.hatsuSequence?.id).toBe('cross-game')
    expect(warning.opponent.bound).toBe(0)
    expect(restraint.player.hatsuSequence).toBeNull()
    expect(restraint.opponent.bound).toBe(3)
  })

  it('requires canonical preparation for future sight and Predator', () => {
    const base = scenario('base')
    expect(cast(base, 'parallel-future')).toEqual(base)
    expect(cast(base, 'rihan-predator')).toEqual(base)

    let future: CombatState = { ...base, player: { ...base.player, mode: 'zetsu' } }
    future = combatReducer(future, {
      type: 'PREPARE_HATSU',
      side: 'player',
      hatsuId: 'parallel-future',
    })
    future = { ...future, player: { ...future.player, cooldown: 0 } }
    expect(cast(future, 'parallel-future').player.position).not.toEqual(base.player.position)

    let predator: CombatState = {
      ...base,
      lastHatsuBySide: { player: null, opponent: 'bungee-gum' },
    }
    for (let observation = 0; observation < 3; observation += 1) {
      predator = { ...predator, player: { ...predator.player, cooldown: 0 } }
      predator = combatReducer(predator, {
        type: 'PREPARE_HATSU',
        side: 'player',
        hatsuId: 'rihan-predator',
      })
    }
    predator = { ...predator, player: { ...predator.player, cooldown: 0 } }
    expect(cast(predator, 'rihan-predator')).not.toEqual(predator)
  })
})

function cast(state: CombatState, id: string): CombatState {
  const contract = BLACK_WHALE_ARENA_CONTRACTS.find((entry) => entry.id === id)!
  return combatReducer(state, {
    type: 'HATSU',
    side: 'player',
    effect: contract.effect,
    zone: 'torso',
    hatsuId: id,
    cost: 0,
  })
}

function scenario(id: string): CombatState {
  const state = initialCombatState({
    playerAt: [0, 0],
    opponentAt: [2, 0],
    terrain: {
      id: 'hatsu-test',
      footprint: [
        [-20, -20],
        [20, -20],
        [20, 20],
        [-20, 20],
      ],
      walls: [],
    },
  })
  if (id === 'chain-jail') return { ...state, roster: { player: 'phinks', opponent: 'feitan' } }
  if (id === 'cats-name')
    return { ...state, player: { ...state.player, condition: 'down', recovery: 2, aura: 10 } }
  if (id === 'pain-packer' || id === 'holy-chain')
    return { ...state, player: { ...state.player, receivedDamage: 3 } }
  if (id === 'steal-chain')
    return { ...state, lastHatsuBySide: { player: null, opponent: 'bungee-gum' } }
  if (id === 'parallel-future')
    return {
      ...state,
      player: {
        ...state.player,
        mode: 'zetsu',
        hatsuPreparation: {
          id,
          observations: 1,
          targetHatsuId: null,
          expiresAt: 2,
        },
      },
    }
  if (id === 'rihan-predator')
    return {
      ...state,
      player: {
        ...state.player,
        hatsuPreparation: {
          id,
          observations: 3,
          targetHatsuId: 'bungee-gum',
          expiresAt: 20,
        },
      },
      lastHatsuBySide: { player: null, opponent: 'bungee-gum' },
    }
  return state
}

const contact = new Set([
  'bungee-gum',
  'cross-game',
  'nen-stitches',
  'rihan-predator',
  'biohazard-hinrigh',
  'bloody-mary',
  'chain-jail',
  'steal-chain',
  'illumi-needle-people',
  'body-and-soul',
  'snake-arm',
  'secret-window',
])
const bounded = new Set([
  ...contact,
  'bloody-mary',
  'cross-game',
  'dance-of-the-serpents-bite',
  'melody-enchanting-music',
])
const terrains = ['open', 'wall', 'off-axis', 'remote'] as const
function preparedDuel(
  id: string,
  side: 'player' | 'opponent',
  terrain: (typeof terrains)[number],
): CombatState {
  const s = scenario(id)
  if (terrain === 'remote') s.opponent = { ...s.opponent, position: [16, 0] }
  if (terrain === 'wall' || terrain === 'off-axis') {
    const offset = terrain === 'wall' ? 0 : 5
    s.terrain = {
      ...s.terrain,
      walls: [{ spaceId: 'test', start: [1, offset - 2], end: [1, offset + 2] }],
    }
  }
  return side === 'player'
    ? s
    : {
        ...s,
        player: s.opponent,
        opponent: s.player,
        lastHatsuBySide: { player: s.lastHatsuBySide.opponent, opponent: null },
      }
}
it.each(ARENA_CONTRACTS)(
  '$id obeys target range and terrain on every zone and side',
  ({ id, effect }) => {
    for (const side of ['player', 'opponent'] as const)
      for (const terrain of terrains)
        for (const zone of ['head', 'torso', 'arms', 'legs'] as const) {
          const start = preparedDuel(id, side, terrain)
          const target = side === 'player' ? 'opponent' : 'player'
          const next = combatReducer(start, {
            type: 'HATSU',
            side,
            zone,
            effect,
            hatsuId: id,
            targetAt: start[target].position,
          })
          const blocked =
            requiresScene(id) ||
            (terrain === 'wall' && contact.has(id)) ||
            (terrain === 'remote' && bounded.has(id))
          if (blocked) expect(next).toBe(start)
          else {
            expect(next[side]).not.toEqual(start[side])
            expect(next[side].aura).toBeGreaterThanOrEqual(0)
          }
        }
  },
)
