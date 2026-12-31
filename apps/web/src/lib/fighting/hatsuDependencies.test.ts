import { describe, expect, it } from 'vitest'
import { canPrepareLightAttack } from '@black-whale/clash/attackReadiness'
import { beginFight, createFight } from '@black-whale/clash/engine'
import { canStartFighterAttack } from '@black-whale/clash/fighterAttacks'
import { hatsuFor, resolveDeathHatsu, triggerHatsuAction } from '@black-whale/clash/hatsu'
import { unchangedTrigger } from '@black-whale/clash/hatsu/contract'
import { hatsuTraits } from '@black-whale/clash/hatsu/traits'
import { PREPARED_HATSU_SOURCES, witnessPreparedHatsu } from '@black-whale/clash/hatsuWitness'
import { FIGHTING_ROSTER } from '@black-whale/clash/roster'
import type { FighterId } from '@black-whale/clash/types'

const allFighters: FighterId[] = ['gon', ...FIGHTING_ROSTER.map(({ id }) => id)]

describe('combat rules shared outside the frame dispatcher', () => {
  it.each(allFighters)('keeps the same access and theft rules as the Hatsu of %s', (id) => {
    const registered = hatsuFor(id)
    const traits = hatsuTraits(id)
    expect(traits.sourceFor).toBe(registered.sourceFor)
    expect(traits.martialOnly).toBe(registered.martialOnly)
    expect(traits.stealableOutsideDuel).toBe(registered.stealableOutsideDuel)
  })

  it.each(allFighters)('dispatches the registered death hook for %s alone', (id) => {
    const fight = beginFight(createFight(id, 'hisoka'))
    const state = { ...fight, player: { ...fight.player, health: 0 } }
    const result = hatsuFor(id).onDeath?.({ state, victimSide: 'player', killerSide: 'opponent' })
    expect(resolveDeathHatsu(state, 'opponent', 'player')).toEqual(result ?? null)
  })

  it.each(PREPARED_HATSU_SOURCES)('witnesses a prepared action by %s exactly once', (source) => {
    expect(hatsuFor(source).onTrigger).toBe(unchangedTrigger)
    const state = beginFight(createFight(source, 'chrollo'))
    for (const concealed of [true, false]) {
      const action = { state, side: 'player' as const, source, concealed }
      expect(witnessPreparedHatsu(action)).toEqual(triggerHatsuAction(action))
    }
  })

  it.each(allFighters)(
    'applies standing light attack restrictions to %s during preparation',
    (id) => {
      const { player } = beginFight(createFight(id, 'hisoka'))
      for (const patch of [{}, { aura: 0 }, { hitStun: 1 }, { blockStun: 1 }, { health: 0 }]) {
        const fighter = { ...player, ...patch }
        expect(canPrepareLightAttack(fighter)).toBe(canStartFighterAttack(fighter, 'light'))
      }
    },
  )
})
