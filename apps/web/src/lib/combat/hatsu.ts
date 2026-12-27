import { warned as hasWarning } from './hatsuRules'
import { addPersistentNenEffect } from './effects'
import { strike } from './exchange'
import { distance, normalise, replace, setMode } from './fighter'
import {
  otherSide,
  type BodyZone,
  type CombatSide,
  type CombatState,
  type FighterState,
} from './types'

export interface NamedHatsuCast {
  side: CombatSide
  zone: BodyZone
  hatsuId: string | undefined
  paid: FighterState
}

interface NamedHatsuContext extends NamedHatsuCast {
  state: CombatState
  rivalSide: CombatSide
  rival: FighterState
  gap: number
  self: (changes: Partial<FighterState>) => CombatState
  target: (changes: Partial<FighterState>, own?: Partial<FighterState>) => CombatState
  hit: (power: number, range: number) => CombatState
}

type NamedHatsuHandler = (context: NamedHatsuContext) => CombatState

function contextFor(state: CombatState, cast: NamedHatsuCast): NamedHatsuContext {
  const rivalSide = otherSide(cast.side)
  const rival = state[rivalSide]
  const self = (changes: Partial<FighterState>) =>
    replace(state, cast.side, { ...cast.paid, ...changes })
  const target = (changes: Partial<FighterState>, own: Partial<FighterState> = {}) =>
    replace(self(own), rivalSide, { ...rival, ...changes })
  const hit = (power: number, range: number) =>
    strike({ state, side: cast.side, zone: cast.zone, technique: 'hatsu', power, range })
  return {
    ...cast,
    state,
    rivalSide,
    rival,
    gap: distance(cast.paid.position, rival.position),
    self,
    target,
    hit,
  }
}

function biohazard(context: NamedHatsuContext): CombatState {
  return addPersistentNenEffect(
    context.target({ bound: Math.max(context.rival.bound, 1.2) }, { empowered: 4, cooldown: 0.7 }),
    {
      id: `biohazard-${context.side}`,
      kind: 'TRANSFORMED_OBJECT',
      owner: context.side,
      target: context.rivalSide,
      sourceHatsuId: context.hatsuId!,
      remaining: null,
      detail: context.state.terrain.id,
    },
  )
}

function predator(context: NamedHatsuContext): CombatState {
  return context.target(
    { empowered: 0, in: false, ken: false, cooldown: 2 },
    { ...setMode(context.paid, 'zetsu'), forcedZetsu: 48 * 3600, empowered: 0 },
  )
}

function parallelFuture(context: NamedHatsuContext): CombatState {
  const away = normalise([
    context.paid.position[0] - context.rival.position[0],
    context.paid.position[1] - context.rival.position[1],
  ])
  return context.self({
    position: [context.paid.position[0] + away[0] * 1.8, context.paid.position[1] + away[1] * 1.8],
    mode: 'zetsu',
    empowered: 0,
    cooldown: 0.35,
  })
}

function bloodyMary(context: NamedHatsuContext): CombatState {
  if (context.gap > 10) return context.state
  return context.target(
    { bound: 2.4, in: false },
    { aura: Math.max(0, context.paid.aura - 4), gyo: true, cooldown: 1 },
  )
}

function bodyAndSoul(context: NamedHatsuContext): CombatState {
  return context.gap > 2.8
    ? context.state
    : context.target({ in: false, feint: null }, { gyo: true, cooldown: 0.5 })
}

function stealChain(context: NamedHatsuContext): CombatState {
  if (context.gap > 3.2) return context.state
  return addPersistentNenEffect(
    context.target(
      {
        ...(context.state.legacyHatsu ? {} : setMode(context.rival, 'zetsu')),
        aura: Math.max(0, context.rival.aura - 24),
        mode: 'zetsu',
        empowered: 0,
      },
      { aura: Math.min(context.paid.capacity, context.paid.aura + 12), cooldown: 1.5 },
    ),
    {
      id: `steal-chain-${context.side}`,
      kind: 'CAPTURED_ABILITY',
      owner: context.side,
      target: context.rivalSide,
      sourceHatsuId: context.hatsuId!,
      remaining: null,
      detail: context.state.lastHatsuBySide[context.rivalSide],
    },
  )
}

function skillHunter(context: NamedHatsuContext): CombatState {
  return context.self({ cooldown: 0.25 })
}

function nenStitches(context: NamedHatsuContext): CombatState {
  return context.paid.condition === 'ready'
    ? context.target({ bound: 2.2 }, { cooldown: 0.9 })
    : context.self({ condition: 'ready', recovery: 0, cooldown: 1.6 })
}

function illumiNeedlePeople(context: NamedHatsuContext): CombatState {
  if (context.gap > 3) return context.state
  return context.target(
    {
      bound: 4,
      movement: normalise([
        context.paid.position[0] - context.rival.position[0],
        context.paid.position[1] - context.rival.position[1],
      ]),
      intent: null,
    },
    { cooldown: 2 },
  )
}

function chainJail(context: NamedHatsuContext): CombatState {
  if (context.gap > 5) return context.state
  return context.target(
    {
      ...setMode(context.rival, 'zetsu'),
      bound: 3.5,
      forcedZetsu: 3.5,
      movement: [0, 0],
      intent: null,
    },
    { cooldown: 1.8 },
  )
}

function enchantingMusic(context: NamedHatsuContext): CombatState {
  if (context.gap > 9) return context.state
  return context.target(
    { intent: null, empowered: 0, cooldown: Math.max(1.5, context.rival.cooldown) },
    { ken: true, recoveryWindow: 3, cooldown: 1.2 },
  )
}

function snakeArm(context: NamedHatsuContext): CombatState {
  if (context.gap > 5) return context.state
  return context.target({ bound: 2.8, movement: [0, 0] }, { cooldown: 1.3 })
}

function paperDance(context: NamedHatsuContext): CombatState {
  if (context.paid.hatsuSequence?.id !== context.hatsuId)
    return context.self({
      hatsuSequence: { id: context.hatsuId!, count: 1, lastAt: context.state.clock },
      cooldown: 0.25,
    })
  const hit = context.hit(1.05, 8)
  return replace(hit, context.side, { ...hit[context.side], hatsuSequence: null })
}

function crossGame(context: NamedHatsuContext): CombatState {
  const warned = hasWarning(context.state, context.side)
  if (!warned) {
    const warning = { origin: context.paid.position, gap: context.gap }
    return context.self({
      hatsuSequence: { id: context.hatsuId!, count: 1, lastAt: context.state.clock, warning },
      cooldown: 0.25,
    })
  }
  if (context.gap > 8) return context.state
  return context.target(
    { bound: 3, movement: [0, 0], intent: null },
    { hatsuSequence: null, cooldown: 1.2 },
  )
}

const NAMED_HATSU_HANDLERS: Record<string, NamedHatsuHandler> = {
  'biohazard-hinrigh': biohazard,
  'rihan-predator': predator,
  'parallel-future': parallelFuture,
  'bloody-mary': bloodyMary,
  'body-and-soul': bodyAndSoul,
  'secret-window': (context) => context.self({ gyo: true, cooldown: 0.4 }),
  erigeron: (context) =>
    context.self({
      empowered: 2,
      cooldown: 1.8,
    }),
  'hanzo-skill-4': (context) =>
    context.self({ in: true, empowered: 4, movement: [0, 0], cooldown: 1 }),
  'steal-chain': stealChain,
  'holy-chain': (context) =>
    context.self({
      openWounds: 0,
      receivedDamage: 0,
      pluggingWounds: false,
      condition: 'ready',
      recovery: 0,
      cooldown: 2.5,
    }),
  'skill-hunter': skillHunter,
  'pain-packer': (context) => {
    const charge = context.paid.packedDamage ?? 0
    if (!charge)
      return context.self({
        packedDamage: context.paid.receivedDamage,
        receivedDamage: 0,
        cooldown: 0.6,
      })
    const released = context.hit(1.2 + charge * 0.35, 6)
    return replace(released, context.side, { ...released[context.side], packedDamage: 0 })
  },
  // The carried Hatsu panel can manifest Blinky, but suction needs an explicit
  // non-living scene target and therefore belongs to FIGHTING_MOVE.
  blinky: (context) => context.self({ cooldown: 0.25 }),
  'nen-stitches': nenStitches,
  'illumi-needle-people': illumiNeedlePeople,
  'emperor-time': (context) =>
    context.self({
      emperorSeconds: 8,
      empowered: 8,
      ken: true,
      gyo: true,
      recoveryWindow: 4,
      cooldown: 1.2,
    }),
  'chain-jail': chainJail,
  'melody-enchanting-music': enchantingMusic,
  'dance-of-the-serpents-bite': paperDance,
  'padaille-weapon-transformation': (context) => context.hit(1.75, 3),
  'snake-arm': snakeArm,

  'cross-game': crossGame,
}

/** Resolves contracts whose duel behavior is more specific than their broad effect family. */
export function resolveNamedHatsu(state: CombatState, cast: NamedHatsuCast): CombatState | null {
  if (!cast.hatsuId) return null
  const handler = NAMED_HATSU_HANDLERS[cast.hatsuId]
  return handler ? handler(contextFor(state, cast)) : null
}
