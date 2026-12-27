import { afterEach, describe, expect, it, vi } from 'vitest'
import { get } from 'svelte/store'
import { needsZetsu } from '@black-whale/nen-engine'
import { HATSU_PROFILES, hatsuById } from './hatsuRegistry'
import { manifestFor } from './targeting'
import { planHatsuCast } from './cast'
import { bindNenLoadout } from './loadout'
import { activateHatsu, deactivateHatsu, hatsuGate, closeHatsuGate } from './hatsuState'
import { nenSurface, usesSiteEffects } from './surface'
import { combatReducer, initialCombatState } from '../combat/reducer'
import { voyageHatsuExercise } from '../voyage/hatsu/catalogue'
import { worksInTour } from '../tour/cast/kinds'

afterEach(() => {
  closeHatsuGate()
  deactivateHatsu()
})

describe('common Nen admission', () => {
  it.each(HATSU_PROFILES)('$id obeys its declaration in the shared engine', (profile) => {
    const manifest = manifestFor(profile.id)!
    const mode = needsZetsu(manifest) ? 'zetsu' : 'ten'
    const facts = { mode, conscious: true, aura: 10, cost: 10 }
    const plan = (extra = {}) => planHatsuCast(profile.id, { ...facts, ...extra })
    expect(plan().allowed).toBe(true)
    expect(plan({ sealed: true }).allowed).toBe(false)
    expect(plan({ aura: 9 }).allowed).toBe(false)
    expect(plan({ mode: mode === 'ten' ? 'zetsu' : 'ten' }).allowed).toBe(false)
    expect(plan({ conscious: false }).allowed).toBe(
      !manifest.entryPoints.requiredState.includes('isConscious'),
    )
    for (const target of ['OBJECT', 'CHARACTER', 'BODY', 'EVENT', 'LOCATION', 'AURA'] as const)
      expect(plan({ target }).allowed).toBe(manifest.allowedTargets.includes(target))
    expect(profile.id === 'contagion' || worksInTour(profile)).toBe(true)
    if (profile.id !== 'bungee-gum') expect(voyageHatsuExercise(profile.id)).toBeDefined()
  })

  it('does not charge invalid or unrecognised casts', () => {
    for (const cost of [NaN, Infinity, -1])
      expect(
        planHatsuCast('bungee-gum', { mode: 'ten', conscious: true, cost, aura: 10 }).allowed,
      ).toBe(false)
    expect(planHatsuCast('unknown', { mode: 'ten', conscious: true }).allowed).toBe(false)
  })

  it('keeps global clicks and timers out of games and reading surfaces in both languages', () => {
    for (const route of [
      'arena',
      'fighting',
      'hunt',
      'tour',
      'tour/morena',
      'reconstruction/v3',
      'infiltration',
      'investigation',
      'strategy',
      'chapters/370',
      'simulations',
      'war',
    ]) {
      for (const prefix of ['', '/fr'])
        expect(
          HATSU_PROFILES.some((profile) =>
            usesSiteEffects(nenSurface(prefix + '/' + route + '/'), profile),
          ),
        ).toBe(false)
    }
    for (const id of ['cats-name', 'skill-hunter', 'contagion']) {
      const staged = hatsuById(id)!
      expect(usesSiteEffects('map', staged)).toBe(false)
      expect(usesSiteEffects('site', staged)).toBe(false)
    }
    const jail = hatsuById('chain-jail')!
    expect(usesSiteEffects(nenSurface('/fr/ship'), jail)).toBe(true)
    expect(usesSiteEffects(nenSurface('/abilities'), jail)).toBe(false)
  })

  it('equips on explicit selection only and cleans up only its own gate', () => {
    const select = vi.fn()
    const leave = bindNenLoadout(['bungee-gum'], 'briefing', select)
    expect(activateHatsu(hatsuById('chain-jail')!)).toBe(false)
    activateHatsu(hatsuById('bungee-gum')!, 'restore')
    expect(select).not.toHaveBeenCalled()
    activateHatsu(hatsuById('bungee-gum')!)
    expect(select).toHaveBeenCalledWith('bungee-gum')
    const finish = bindNenLoadout([], 'running', select)
    leave()
    expect(get(hatsuGate)?.reason).toBe('running')
    finish()
    expect(get(hatsuGate)).toBeNull()
  })
})

describe('arena contracts', () => {
  const base = initialCombatState()
  const state = {
    ...base,
    roster: { opponent: 'feitan' as const },
    opponent: { ...base.opponent, position: base.player.position },
  }
  const action = {
    type: 'HATSU',
    side: 'player',
    zone: 'arms',
    effect: 'restore',
    hatsuId: 'chain-jail',
    cost: -20,
  } as const
  it('uses the real price and the rival identity, including the false Spider', () => {
    const cast = combatReducer(state, action)
    expect(cast.player.aura).toBe(state.player.aura - 24)
    expect(cast.opponent.mode).toBe('zetsu')
    const invalid = combatReducer({ ...state, roster: { opponent: 'hisoka' } }, action)
    expect(invalid.player).toBe(state.player)
    expect(invalid.opponent).toEqual(state.opponent)
  })
  it('rejects Zetsu, missing powers and premature post-mortem activation before charging', () => {
    const sealed = { ...state, player: { ...state.player, mode: 'zetsu' as const } }
    expect(combatReducer(sealed, action)).toBe(sealed)
    for (const hatsuId of ['cats-name', 'not-an-ability', 'pain-packer'])
      expect(combatReducer(state, { ...action, hatsuId })).toBe(state)
  })
})
