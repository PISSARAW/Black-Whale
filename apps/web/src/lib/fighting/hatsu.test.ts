import { describe, expect, it } from 'vitest'
import {
  beginFight,
  createFight,
  performAttack,
  performAuraAttack,
  tickFight,
} from '@black-whale/clash/engine'
import { commandMary } from '@black-whale/clash/bloodyMaryAction'
import { FIGHT_HATSU_AURA_COST } from '@black-whale/clash/hatsu'
import { moveForSlot } from '@black-whale/clash/movesets'
import { recordFightInjuries } from '@black-whale/clash/feitanPain'
import { FIGHTING_ROSTER } from '@black-whale/clash/roster'
import { createBattlefield } from '@black-whale/clash/preparationWorld'
import {
  EMPTY_INPUT,
  type FightSide,
  type FightState,
  type FighterId,
} from '@black-whale/clash/types'

function opponentFor(id: FighterId): FighterId {
  return id === 'kurapika' ? 'chrollo' : 'kurapika'
}

function inRange(state: FightState): FightState {
  return {
    ...state,
    player: { ...state.player, x: 40 },
    opponent: { ...state.opponent, x: 50 },
  }
}

function advance(state: FightState, seconds: number): FightState {
  let next = state
  for (let elapsed = 0; elapsed < seconds; elapsed += 0.02) {
    next = tickFight(next, EMPTY_INPUT, { dt: 0.02, opponentInput: EMPTY_INPUT })
  }
  return next
}

interface Activation {
  armed: FightState
  ready: FightState
  side: FightSide
  target: FightSide
  auraBefore: number
  id: FighterId
}

type VerifyActivation = (activation: Activation) => void

// These abilities require scenario resources covered by preparation.test.ts.
const requiresResources: VerifyActivation = ({ armed, ready, side, auraBefore }) => {
  expect(armed).toBe(ready)
  expect(armed[side].aura).toBe(auraBefore)
}

const activationChecks: Partial<Record<FighterId, VerifyActivation>> = {
  kalluto({ armed, side, target, auraBefore, id }) {
    expect(armed[side].attack?.hatsuSource).toBe('kalluto')
    expect(armed[side].aura).toBe(auraBefore - moveForSlot(id, 'neutralSpecial')!.auraCost)
    expect(advance(armed, 0.8)[target].plantedPaper?.some((paper) => paper.owner === side)).toBe(
      true,
    )
  },
  padaille({ armed, side, auraBefore, id }) {
    expect(armed[side].padailleTool).toBe('hammer')
    expect(armed[side].attack?.hatsuSource).toBe('padaille')
    expect(armed[side].aura).toBe(auraBefore - moveForSlot(id, 'neutralSpecial')!.auraCost)
    expect(advance(armed, 0.6)[side].padailleTool).toBe('hammer')
  },
  tserriednich({ armed, ready, side, target, auraBefore }) {
    expect(armed.parallelFuture).toMatchObject({ owner: side, phase: 'preparing' })
    expect(armed[side]).toMatchObject({
      attack: null,
      parallelEyesClosed: true,
      nen: { mode: 'zetsu' },
      aura: auraBefore,
    })
    expect(armed[target].health).toBe(ready[target].health)
  },
  phinks({ armed, ready, side, target, auraBefore }) {
    expect(armed[side].cyclotronWindup).toEqual({ frame: 0 })
    expect(armed[side].attack).toBeNull()
    expect(armed[side].aura).toBe(auraBefore)
    const wound = advance(armed, 0.6)
    expect(wound[side].hatsuEffects.cyclotronTurns).toBe(1)
    expect(wound[target].health).toBe(ready[target].health)
  },
  mizaistom({ armed, ready, side, target, auraBefore, id }) {
    expect(armed[target].crossGame).toMatchObject({ owner: side, phase: 'warning' })
    expect(armed[side].attack).toBeNull()
    expect(armed[side].aura).toBe(auraBefore - moveForSlot(id, 'neutralSpecial')!.auraCost)
    expect(advance(armed, 0.4)[target].health).toBe(ready[target].health)
  },
  zakuro({ armed, ready, side, target, id }) {
    expect(armed).toBe(ready) // No blood can leave an unwounded body.
    const wounded = commandMary({ state: ready, side, command: 'bleed' }, performAuraAttack)
    const deployed = performAttack(wounded, side, 'special')
    expect(deployed[side].bloodyMary?.tendril?.phase).toBe('flying')
    expect(deployed[side].attack).toBeNull()
    expect(deployed[side].aura).toBe(
      wounded[side].aura - moveForSlot(id, 'neutralSpecial')!.auraCost,
    )
    expect(advance(deployed, 0.7)[target].maryCapture?.owner).toBe(side)
    expect(deployed[target].health).toBe(ready[target].health)
  },
  basho({ armed, ready, side, target, auraBefore, id }) {
    expect(armed[side].bashoPoem).toMatchObject({
      ready: false,
      effect: 'ignite-punched-target',
    })
    expect(armed[side].attack).toBeNull()
    expect(armed[side].aura).toBe(auraBefore - moveForSlot(id, 'neutralSpecial')!.auraCost)
    expect(advance(armed, 1.1)[side].bashoPoem?.ready).toBe(true)
    expect(armed[target].health).toBe(ready[target].health)
  },
  longhi({ armed, ready, side, target, auraBefore }) {
    expect(armed.moonlight?.offer).toMatchObject({ issuer: side, recipient: target })
    expect(armed.moonlight?.active).toBeUndefined()
    expect(armed[side].attack).toBeNull()
    expect(armed[side].aura).toBe(auraBefore)
    expect(armed[target].health).toBe(ready[target].health)
  },
  machi({ armed, ready, side, auraBefore, id }) {
    expect(armed).toBe(ready)
    const wounded = {
      ...ready,
      [side]: { ...ready[side], openWounds: 1, health: ready[side].health - 15 },
    }
    const suturing = performAttack(wounded, side, 'special')
    expect(suturing[side].attack?.moveId).toBe('machi:neutralSpecial')
    expect(suturing[side].aura).toBe(auraBefore - moveForSlot(id, 'neutralSpecial')!.auraCost)
    expect(advance(suturing, 0.6).impact).toBeNull()
  },
  voconte({ armed, ready, side }) {
    expect(armed[side].x).toBe(ready[side].x)
    expect(armed.voconteDoors?.networks[side]?.pending?.open).toBe(true)
  },
  sayird: requiresResources,
  cluck: requiresResources,
  luini: requiresResources,
  halkenburg: requiresResources,
  lynch({ armed, side, auraBefore }) {
    expect(armed[side].attack).toBeNull()
    expect(armed[side].lynchQuestion?.id).toBe('identity')
    expect(armed[side].aura).toBe(auraBefore)
    expect(advance(armed, 0.4).impact).toBeNull()
  },
  bonolenov({ armed, side, auraBefore }) {
    expect(armed[side].attack).toBeNull()
    expect(armed[side].battleCantabile?.preparation?.piece).toBe('prologue')
    expect(armed[side].aura).toBe(auraBefore - FIGHT_HATSU_AURA_COST)
    expect(advance(armed, 0.4).impact).toBeNull()
  },
  illumi({ armed, side, auraBefore }) {
    expect(armed[side].attack?.kind).toBe('special')
    expect(armed[side].aura).toBe(auraBefore - 40)
    expect(armed[side].attack?.hatsuSource).toBe('illumi')
    expect(moveForSlot('illumi', 'neutralSpecial')?.tuning.damage).toBe(0)
  },
  rihan({ armed, side, auraBefore }) {
    expect(armed[side].predator?.watching).toBe(true)
    expect(armed[side].attack).toBeNull()
    expect(armed[side].aura).toBe(auraBefore)
    expect(advance(armed, 0.4).impact).toBeNull()
  },
  furykov({ armed, side, auraBefore }) {
    expect(armed[side].comboMaster).toEqual({ alert: null })
    expect(armed[side].aura).toBe(auraBefore - FIGHT_HATSU_AURA_COST)
    expect(advance(armed, 0.4).impact).toBeNull()
  },
  bill({ armed, ready }) {
    expect(armed).toBe(ready)
    expect(advance(armed, 0.4).impact).toBeNull()
  },
  shizuku({ armed, side, auraBefore, id }) {
    expect(armed[side].attack?.hatsuSource).toBe('shizuku')
    expect(armed[side].aura).toBe(auraBefore - moveForSlot(id, 'neutralSpecial')!.auraCost)
    expect(advance(armed, 0.8).impact).toBeNull()
  },
  theta({ armed, side, auraBefore }) {
    expect(armed[side].attack?.kind).toBe('ranged')
    expect(armed[side].attack?.hatsuSource).toBeNull()
    expect(armed[side].aura).toBe(auraBefore)
  },
  chrollo({ armed, side, auraBefore, id }) {
    expect(armed[side].attack?.moveId).toBe('chrollo:neutralSpecial')
    expect(armed[side].aura).toBe(auraBefore - moveForSlot(id, 'neutralSpecial')!.auraCost)
    const close = {
      ...armed,
      player: { ...armed.player, x: 40 },
      opponent: { ...armed.opponent, x: 46 },
    }
    expect(advance(close, 0.4).impact?.attacker).toBe(side)
  },
  camilla({ armed, ready, side, auraBefore }) {
    expect(armed).toBe(ready)
    expect(armed[side].aura).toBe(auraBefore)
  },
  hinrigh({ armed, side, auraBefore }) {
    expect(armed[side].attack).toBeNull()
    expect(armed[side].aura).toBe(auraBefore - 20)
    expect(armed[side].biohazard?.objects[0].phase).toBe('transforming')
  },
  yokotani({ armed, ready, side, auraBefore }) {
    expect(armed).toBe(ready)
    const home: FightState = {
      ...ready,
      environment: {
        stageId: 'heilly-hideout',
        morenaPresent: true,
        unlawfulIntruders: { player: side !== 'player', opponent: side !== 'opponent' },
      },
    }
    home.battlefield = createBattlefield(home.environment)
    const summoned = performAttack(home, side, 'special')
    expect(summoned.lsdf?.[side]).toBeDefined()
    expect(summoned[side].attack).toBeNull()
    expect(summoned[side].aura).toBe(auraBefore - FIGHT_HATSU_AURA_COST)
    expect(advance(summoned, 0.4).impact).toBeNull()
  },
  feitan({ armed, ready, side }) {
    expect(armed).toBe(ready)
    const wounded = recordFightInjuries(ready, {
      ...ready,
      [side]: { ...ready[side], health: ready[side].health - 20 },
    })
    const wrapped = advance(performAttack(wounded, side, 'special'), 0.4)
    expect(wrapped[side].hatsuEffects.painPacker).toMatchObject({
      armour: true,
      packedDamage: 20,
    })
    expect(wrapped[side].health).toBe(ready[side].health - 20)
    expect(wrapped.impact).toBeNull()
  },
  melody({ armed, side, auraBefore, id }) {
    expect(armed[side].attack).toBeNull()
    expect(armed[side].melodyPerformance).toBeDefined()
    expect(armed[side].aura).toBe(auraBefore - moveForSlot(id, 'neutralSpecial')!.auraCost)
    const singing = advance(armed, 0.4)
    const listener = side === 'player' ? 'opponent' : 'player'
    expect(singing[listener].hatsuEffects.entrancedFrames).toBe(1)
    expect(singing.impact).toBeNull()
  },
  leorio({ armed, side, auraBefore }) {
    expect(armed[side].attack?.moveId).toBe('leorio:neutralSpecial')
    expect(armed[side].aura).toBe(auraBefore - FIGHT_HATSU_AURA_COST)
    const travelling = advance(armed, 0.4)
    expect(travelling.projectiles.some((projectile) => projectile.remotePunch)).toBe(true)
    expect(travelling.impact).toBeNull()
  },
  biscuit({ armed, side, auraBefore }) {
    expect(armed[side].biscuitTrueForm).toBe(true)
    expect(armed[side].attack).toBeNull()
    expect(armed[side].aura).toBe(auraBefore)
    expect(advance(armed, 0.4).impact).toBeNull()
  },
  musse({ armed, side, auraBefore }) {
    expect(armed[side].aura).toBe(auraBefore - moveForSlot('musse', 'neutralSpecial')!.auraCost)
    expect(advance(armed, 0.4).impact).toBeNull()
  },
  hanzo({ armed, side, auraBefore }) {
    expect(armed[side].hanzoProjection).toBeDefined()
    expect(armed[side].attack).toBeNull()
    expect(armed[side].aura).toBe(auraBefore - FIGHT_HATSU_AURA_COST)
    expect(advance(armed, 0.4).impact).toBeNull()
  },
}

const standardActivation: VerifyActivation = ({ armed, side, auraBefore }) => {
  expect(armed[side].attack?.kind).toBe('special')
  expect(armed[side].aura).toBe(auraBefore - FIGHT_HATSU_AURA_COST)
  expect(advance(armed, 0.4).impact?.attacker).toBe(side)
}

describe.each(FIGHTING_ROSTER)('$name Hatsu', ({ id }) => {
  it.each<FightSide>(['player', 'opponent'])(
    'respects the %s side’s Hatsu activation contract',
    (side) => {
      const player = side === 'player' ? id : opponentFor(id)
      const opponent = side === 'opponent' ? id : opponentFor(id)
      const ready = inRange(beginFight(createFight(player, opponent, { mode: 'versus-local' })))
      const auraBefore = ready[side].aura

      const armed = performAttack(ready, side, 'special')
      const target = side === 'player' ? 'opponent' : 'player'
      const verify = activationChecks[id] ?? standardActivation
      verify({ armed, ready, side, target, auraBefore, id })
    },
  )
})
