import { attackData } from '@black-whale/clash/frameData'

import { describe, expect, it } from 'vitest'
import { beginFight, createFight, performAttack } from '@black-whale/clash/engine'
import {
  consumeHatsuAvoidance,
  hatsuAvoidsImpact,
  hatsuDamageFactor,
  hatsuDefenceFactor,
  hatsuSourceFor,
} from '@black-whale/clash/hatsu'
import { COHORT_WILL_FRAMES } from '@black-whale/clash/hatsu/halkenburg'
import { hatsuFor } from '@black-whale/clash/hatsu/registry'
import { createBattlefield } from '@black-whale/clash/preparationWorld'
import { type FightProjectile, type FightState } from '@black-whale/clash/types'

import { advance, closeFight, SAMPLE_PROJECTILE } from './hatsuRegistryTestSetup'

describe('fighter Hatsu registry', () => {
  it('lets an aimed, prepared Blinky swallow named objects but never Nen constructs', () => {
    const ready = closeFight('shizuku', 'theta')
    const armed = performAttack(ready, 'player', 'special')
    const fighter = {
      ...armed.player,
      attack: { ...armed.player.attack!, frame: attackData('special', armed.player).startup },
    }
    const shot = (id: number, x: number, matter: FightProjectile['matter']) => ({
      ...SAMPLE_PROJECTILE,
      id,
      x,
      y: fighter.y + 6.1,
      shape: 'bullet' as const,
      matter,
    })
    const cleaned = hatsuFor('shizuku').onFrame({
      ...armed,
      player: fighter,
      projectiles: [
        shot(1, fighter.x + 6, 'object'),
        shot(2, fighter.x + 6, 'nen'),
        shot(3, fighter.x + 40, 'object'),
      ],
    })
    expect(cleaned.projectiles.map((projectile) => projectile.id)).toEqual([2, 3])
    expect(cleaned.player.blinky?.lastObject?.id).toBe(1)
  })

  it('keeps Biohazard free of personal attack, armour and self-stun buffs', () => {
    const ready = closeFight('hinrigh', 'hisoka')
    const triggered = hatsuFor('hinrigh').onTrigger({
      state: ready,
      side: 'player',
      source: 'hinrigh',
    })
    expect(triggered).toBe(ready)
    expect(hatsuDamageFactor(triggered.player)).toBe(1)
    expect(hatsuDefenceFactor(triggered.player)).toBe(1)
    const preparing = performAttack(ready, 'player', 'special')
    expect(preparing.player.biohazard?.objects[0].phase).toBe('transforming')
    expect(preparing.player.hitStun).toBe(0)
  })

  it('leaves Hanzo’s sleeping body vulnerable during projection', () => {
    const state = hatsuFor('hanzo').onTrigger({
      state: closeFight('hanzo', 'hisoka'),
      side: 'player',
      source: 'hanzo',
    })
    expect(state.player.hanzoProjection?.bodyX).toBe(state.player.x)
    expect(hatsuAvoidsImpact(state.player)).toBe(false)
  })

  it('never turns a Predator carrier hit into suppression or a defence buff', () => {
    const ready = closeFight('rihan', 'hisoka')
    const struck = hatsuFor('rihan').onImpact({
      state: ready,
      side: 'player',
      defenderSide: 'opponent',
      source: 'rihan',
      blocked: false,
      concealed: false,
    })
    expect(struck).toBe(ready)
    expect(struck.player.predator).toBeUndefined()
    expect(struck.opponent.hatsuEffects.forcedZetsuFrames).toBe(0)
  })

  it('applies the second wave’s three distinct control effects', () => {
    const ready = closeFight('mizaistom', 'hisoka')
    const impact = (source: 'mizaistom' | 'melody') =>
      hatsuFor(source).onImpact({
        state: ready,
        side: 'player',
        defenderSide: 'opponent',
        source,
        blocked: false,
        concealed: false,
      }).opponent.hatsuEffects
    expect(impact('mizaistom').restrainedFrames).toBe(0)
    expect(impact('melody').entrancedFrames).toBe(0)
  })

  it('does not add automatic damage or stun to Leorio’s contact hits', () => {
    const ready = closeFight('leorio', 'hisoka')
    const struck = hatsuFor('leorio').onImpact({
      state: ready,
      side: 'player',
      defenderSide: 'opponent',
      source: 'leorio',
      blocked: false,
      concealed: false,
    })
    expect(struck).toBe(ready)
  })

  it('does not turn Basho’s poem into an automatic reinforcement bonus', () => {
    const state = closeFight('basho', 'hisoka')
    const triggered = hatsuFor('basho').onTrigger({ state, side: 'player', source: 'basho' })
    expect(triggered).toBe(state)
    expect(hatsuDamageFactor(triggered.player)).toBe(1)
  })

  it('never replaces Luini’s prepared passage with automatic avoidance', () => {
    const state = hatsuFor('luini').onTrigger({
      state: closeFight('luini', 'hisoka'),
      side: 'player',
      source: 'luini',
    })
    expect(hatsuAvoidsImpact(state.player)).toBe(false)
    expect(state.player.hatsuEffects.teleportDodges).toBe(0)
    expect(hatsuAvoidsImpact(consumeHatsuAvoidance(state.player))).toBe(false)
  })

  it('keeps Cat’s Name dormant until Camilla is killed', () => {
    const ready = closeFight('camilla', 'hisoka')
    expect(hatsuSourceFor(ready.player)).toBeNull()
    const triggered = hatsuFor('camilla').onTrigger({
      state: ready,
      side: 'player',
      source: 'camilla',
    })
    expect(triggered).toBe(ready)
    expect(hatsuAvoidsImpact(triggered.player)).toBe(false)
  })

  it('lets Cat’s Name revive Camilla and kill her direct killer', () => {
    const killing = (formatId: 'knockout' | 'heavens-arena') => {
      const state = beginFight(createFight('hisoka', 'camilla', formatId))
      return advance(
        performAttack(
          {
            ...state,
            player: { ...state.player, x: 44 },
            opponent: { ...state.opponent, x: 52, health: 1, hitStun: 90 },
          },
          'player',
          'heavy',
        ),
        2.7,
      )
    }
    const killed = killing('knockout')
    expect(killed.phase).toBe('finished')
    expect(killed.winner).toBe('opponent')
    expect(killed.opponent.health).toBeGreaterThan(0)
    expect(killed.player.health).toBe(0)

    // Points formats never kill: no death, no cat.
    const scored = killing('heavens-arena')
    expect(scored.opponent.health).toBeGreaterThan(0)
    expect(scored.winner).not.toBe('opponent')
  })

  it('fires Grimmel only once the cohort’s will is gathered', () => {
    const halkenburg = hatsuFor('halkenburg')
    const base = closeFight('halkenburg', 'hisoka')
    const ready = {
      ...base,
      battlefield: createBattlefield({
        ...base.environment,
        preparation: { mode: 'scenario', resources: [], cohorts: ['player'] },
      }),
    }
    const shoot = (state: FightState, blocked: boolean) =>
      halkenburg.onImpact({
        state: halkenburg.onTrigger({ state, side: 'player', source: 'halkenburg' }),
        side: 'player',
        defenderSide: 'opponent',
        source: 'halkenburg',
        blocked,
        concealed: false,
      })

    // The arrow remains unavailable until these real supporters gather their will.
    const early = shoot(ready, false)
    expect(early.opponent.hatsuEffects.possessedFrames).toBe(0)
    expect(early.player.health).toBe(ready.player.health)

    let gathered: FightState = ready
    for (let frame = 0; frame < COHORT_WILL_FRAMES; frame += 1)
      gathered = halkenburg.onFrame(gathered)
    expect(gathered.player.hatsuEffects.cohortWillFrames).toBe(COHORT_WILL_FRAMES)
    expect(gathered.opponent.hatsuEffects.cohortWillFrames).toBe(0)

    // The arrow pierces the guard, takes the body over, and costs Halkenburg.
    const struck = shoot(gathered, true)
    expect(struck.player.id).toBe('halkenburg')
    expect(struck.opponent.id).toBe('hisoka')
    expect(struck.opponent.hatsuEffects.possessedFrames).toBeGreaterThan(0)
    expect(struck.opponent.hatsuEffects.forcedZetsuFrames).toBe(0)
    expect(struck.player.health).toBeLessThan(ready.player.health)
    expect(struck.player.hatsuEffects.cohortWillFrames).toBe(0)
    expect(struck.opponent.health).toBe(ready.opponent.health)
    expect(halkenburg.onFrame(struck).opponent.hitStun).toBe(struck.opponent.hitStun)
    expect(struck.opponent.halkenburgSoul?.donor).toMatchObject({
      kind: 'fighter',
      owner: 'player',
    })
    expect(struck.player.halkenburgSleeping).toBe(struck.opponent.halkenburgSoul?.id)
  })

  it('keeps Gel’s arm and Lynch’s carrier hook free of magical vulnerability', () => {
    const ready = closeFight('gel', 'hisoka')
    const struck = hatsuFor('gel').onImpact({
      state: ready,
      side: 'player',
      defenderSide: 'opponent',
      source: 'gel',
      blocked: false,
      concealed: false,
    })
    const exposed = hatsuFor('lynch').onImpact({
      state: ready,
      side: 'player',
      defenderSide: 'opponent',
      source: 'lynch',
      blocked: false,
      concealed: false,
    })
    expect(struck).toBe(ready)
    expect(exposed).toBe(ready)
    expect(hatsuDefenceFactor(exposed.opponent)).toBe(1)
  })

  it('turns Zhang Lei’s coins into a scaling buff', () => {
    let coins = closeFight('zhanglei', 'hisoka')
    for (let charge = 0; charge < 3; charge += 1) {
      coins = hatsuFor('zhanglei').onTrigger({ state: coins, side: 'player', source: 'zhanglei' })
    }
    expect(hatsuDamageFactor(coins.player)).toBeGreaterThan(1.2)
    expect(hatsuDefenceFactor(coins.player)).toBeLessThan(1)
  })

  it('keeps fighters whose canon Hatsu cannot act in a duel purely martial', () => {
    for (const id of ['cluck', 'beyond', 'sayird'] as const) {
      const ready = closeFight(id, 'hisoka')
      const hatsu = hatsuFor(id)
      const triggered = hatsu.onTrigger({ state: ready, side: 'player', source: id })
      const impacted = hatsu.onImpact({
        state: ready,
        side: 'player',
        defenderSide: 'opponent',
        source: id,
        blocked: false,
        concealed: false,
      })
      expect(hatsu.martialOnly).toBe(true)
      expect(hatsuSourceFor(ready.player)).toBeNull()
      expect(triggered).toBe(ready)
      expect(impacted).toBe(ready)
      expect(hatsu.onFrame(ready)).toBe(ready)
    }
  })

  it('gives Fugetsu and Kacho one protected passage', () => {
    for (const source of ['fugetsu', 'kacho'] as const) {
      const state = hatsuFor(source).onTrigger({
        state: closeFight(source, 'hisoka'),
        side: 'player',
        source,
      })
      expect(hatsuAvoidsImpact(state.player)).toBe(true)
      expect(hatsuAvoidsImpact(consumeHatsuAvoidance(state.player))).toBe(false)
    }
  })

  it('distinguishes Desire Trap, Are You Free and aura smoke', () => {
    const ready = closeFight('luzurus', 'hisoka')
    const effect = (source: 'luzurus' | 'momoze' | 'salesale') =>
      hatsuFor(source).onImpact({
        state: ready,
        side: 'player',
        defenderSide: 'opponent',
        source,
        blocked: false,
        concealed: false,
      }).opponent.hatsuEffects
    expect(effect('luzurus').desireFrames).toBe(90)
    expect(effect('momoze').momozeFrames).toBe(120)
    expect(effect('salesale').smokeFrames).toBe(180)
  })

  it('cannot summon LSDF outside Morena’s occupied hideout', () => {
    const ready = closeFight('yokotani', 'hisoka')
    const state = hatsuFor('yokotani').onTrigger({
      state: ready,
      side: 'player',
      source: 'yokotani',
    })
    expect(state).toBe(ready)
    expect(hatsuAvoidsImpact(state.player)).toBe(false)
  })
  it('applies the remaining curse, contract and support effects', () => {
    const ready = closeFight('gidal', 'hisoka')
    const curse = hatsuFor('gidal').onImpact({
      state: ready,
      side: 'player',
      defenderSide: 'opponent',
      source: 'gidal',
      blocked: false,
      concealed: false,
    })
    const contract = hatsuFor('longhi').onImpact({
      state: ready,
      side: 'player',
      defenderSide: 'opponent',
      source: 'longhi',
      blocked: false,
      concealed: false,
    })
    const synthesis = hatsuFor('tubeppa').onTrigger({
      state: closeFight('tubeppa', 'hisoka'),
      side: 'player',
      source: 'tubeppa',
    })
    expect(curse.opponent.hatsuEffects.gidalCurseFrames).toBe(240)
    expect(contract).toBe(ready)
    expect(hatsuDefenceFactor(synthesis.player)).toBeLessThan(1)
  })

  it('never gives Padaille a generic damage buff or Voconte an automatic dodge', () => {
    const armed = hatsuFor('padaille').onTrigger({
      state: closeFight('padaille', 'hisoka'),
      side: 'player',
      source: 'padaille',
    })
    expect(hatsuDamageFactor(armed.player)).toBe(1)
    for (const source of ['voconte'] as const) {
      const state = hatsuFor(source).onTrigger({
        state: closeFight(source, 'hisoka'),
        side: 'player',
        source,
      })
      expect(hatsuAvoidsImpact(state.player)).toBe(false)
    }
  })
})
