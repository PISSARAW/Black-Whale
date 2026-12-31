import { it, expect, describe } from 'vitest'
import { HATSU_PROFILES } from './hatsuRegistry'
import { buildShip } from '../tour/blueprint'
import { centroid, EMPTY_WORLD, worksInTour } from '../tour/hatsu'
import { performTourCast, type CastHand } from '../tour/pageCasting'
import { INVESTIGATION_HATSU_KINDS, investigationHatsuUse } from '../investigation/hatsu'
import {
  STRATEGY_ABILITY_IDS_BY_CHARACTER,
  strategyHatsuResolution,
  BATON_PAGES,
} from '../strategy/hatsu'
import { abilitiesRevealedByChapter } from '../strategy/chapterGate'
import { INFILTRATION_HATSU, planHatsu, castHatsu, selectHatsu } from '../infiltration/hatsu'
import { selectMission } from '../infiltration/missions/definitions'
import { groundForMission, missionSetup } from '../infiltration/missions/setup'
import { filamentTargets } from '../infiltration/hatsuFilament'
import { infiltrationReducer, initialInfiltrationState } from '../infiltration/state'

const ship = buildShip()
const solid = ship.structures.find((s) => s.spaceId && ship.spaces.has(s.spaceId))!
const room = ship.spaces.get(solid.spaceId!)!
const hands: CastHand[] = ['first', 'second', 'third']
describe('Tour, each gesture with and without a physical target', () => {
  it.each(HATSU_PROFILES.filter(worksInTour))(
    '$id returns a report without mutating the input',
    (profile) => {
      const original = structuredClone(EMPTY_WORLD)
      for (const hand of hands)
        for (const targetSolidId of [null, solid.id]) {
          const cast = performTourCast({
            world: EMPTY_WORLD,
            ship,
            activeKind: profile.kind,
            pages: null,
            hands: { first: 'sun', second: 'moon', third: 'sun' },
            hand,
            targetId: room.id,
            targetSolidId,
            standingIn: room.id,
            at: centroid(room),
            heading: 0,
            now: 1,
          })
          expect(cast?.result.report.kind).toBeTruthy()
          expect(EMPTY_WORLD).toEqual(original)
        }
    },
  )
})
describe('Investigation', () => {
  it.each(HATSU_PROFILES.filter((p) => INVESTIGATION_HATSU_KINDS.has(p.kind)))(
    '$id preserves evidence and costs in both languages',
    (profile) => {
      for (const subject of ['body', 'bill', 'loberry', 'kurapika', 'unknown']) {
        const fr = investigationHatsuUse(profile, subject, 'fr')
        const en = investigationHatsuUse(profile, subject, 'en')
        expect(fr).toMatchObject({
          tone: en.tone,
          auraCost: en.auraCost,
          lifeHours: en.lifeHours,
          evidenceIds: en.evidenceIds,
        })
        if (fr.tone === 'forbidden') expect(fr.auraCost).toBe(0)
        if (profile.kind !== 'scarlet') expect(fr.lifeHours).toBe(0)
      }
    },
  )
})
const ids = [...new Set(Object.values(STRATEGY_ABILITY_IDS_BY_CHARACTER).flat())]
describe('Strategy', () => {
  it('gates the interrupted attempt at chapter 364', () => {
    expect(abilitiesRevealedByChapter(['air-blow'], 363)).toEqual([])
    expect(abilitiesRevealedByChapter(['air-blow'], 364)).toEqual(['air-blow'])
  })
  it.each(ids)('%s covers distance, confirmed threats and the inherited variants', (abilityId) => {
    let accepted = 0
    const pages = abilityId === 'benjamin-baton' ? Object.values(BATON_PAGES) : [undefined]
    for (const inheritedAbility of pages)
      for (const same of [true, false])
        for (const confirmed of [true, false]) {
          const result = strategyHatsuResolution({
            abilityId,
            sourceLocationId: 'deck',
            targetLocationId: same ? 'deck' : 'room',
            confirmedHostilesAtTarget: Number(confirmed),
            eliminatedAllies: Number(confirmed),
            inheritedAbility,
            targetUsesNen: confirmed,
            targetHasSpider: confirmed,
          })!
          if (result.accepted) accepted++
          expect(result).toBeTruthy()
          expect(result.effects.length > 0).toBe(result.accepted)
          expect(result.cooldownTurns > 0).toBe(result.accepted)
          if (
            !confirmed &&
            ['chain-jail', 'steal-chain', 'air-blow', 'culdcept', 'benjamin-baton'].includes(
              abilityId,
            )
          )
            expect(result.accepted).toBe(false)
        }
    // The cat is triggered by a direct killing, and negotiation has its own table.
    if (['cats-name', 'contagion'].includes(abilityId)) expect(accepted).toBe(0)
    else expect(accepted).toBeGreaterThan(0)
  })
})
const ground = groundForMission(selectMission('missing-report', 0x5eed))
it.each(INFILTRATION_HATSU)(
  'Infiltration / $id validates each cast before paying aura',
  ({ id }) => {
    const state = selectHatsu(initialInfiltrationState(missionSetup(ground)), id)
    const plan = planHatsu(state)
    const next = castHatsu(state)
    if (!plan.available) expect(next).toBe(state)
    else expect(next.hatsu.aura).toBeLessThan(state.hatsu.aura)
    const empty = { ...state, hatsu: { ...state.hatsu, aura: 0 } }
    expect(castHatsu(empty)).toBe(empty)
  },
)

const expectedInfiltration: Record<string, string> = {
  'texture-surprise': 'forged-surface',
  'illumi-needle-people': 'disguise-mask',
  'secret-window': 'attached-owl',
  'surveillance-paper-dolls': 'paper-network',
  'bloody-mary': 'blood-tracker',
  'body-and-soul': 'forced-answer',
  'dowsing-chain': 'dowsing-result',
  blinky: 'cleaned',
  'bungee-gum': 'gum-anchor',
  'skill-hunter': 'attached-owl',
  'stealth-dolphin': 'attached-owl',
}
it.each(INFILTRATION_HATSU)(
  'Infiltration / $id reaches its effect in a prepared mission',
  ({ id, role }) => {
    let state = selectHatsu(initialInfiltrationState(missionSetup(ground)), id)
    const guard = state.witnesses.find((w) => w.id === 'nenGuard')!
    const door = filamentTargets(state)[0]!
    const spaceId =
      id === 'bungee-gum'
        ? state.player.spaceId
        : id === 'dowsing-chain'
          ? state.objectiveSpaceId
          : guard.spaceId
    state = infiltrationReducer(state, {
      type: 'WALKED',
      position: id === 'bungee-gum' ? door.at : guard.position,
      spaceId,
      moving: false,
    })
    state = infiltrationReducer(state, {
      type: 'TARGET_HATSU',
      witnessId: guard.id,
      spaceId: id === 'bungee-gum' ? door.spaceId : guard.spaceId,
    })
    const prepareBorrowedPower = () => {
      if (role === 'theft') {
        state = infiltrationReducer(state, { type: 'TARGET_HATSU', abilityId: 'secret-window' })
        for (let i = 0; i < (id === 'skill-hunter' ? 4 : 3); i++) state = castHatsu(state)
        expect(state.social?.borrowed?.abilityId).toBe('secret-window')
      }
    }
    prepareBorrowedPower()
    expect(planHatsu(state).available).toBe(true)
    const next = castHatsu(state)
    expect(next.hatsu.aura).toBeLessThan(state.hatsu.aura)
    if (role === 'scout') expect(next.hatsu.scout).toBeTruthy()
    else expect(next.hatsu.effect?.kind).toBe(expectedInfiltration[id])
  },
)

it.each(['work-order', 'door-sign', 'register-copy'] as const)(
  'forges the chosen %s',
  (forgerySurface) => {
    const state = selectHatsu(initialInfiltrationState(missionSetup(ground)), 'texture-surprise')
    const ready = infiltrationReducer(state, { type: 'CONFIGURE_HATSU', forgerySurface })
    expect(castHatsu(ready).hatsu.effect).toMatchObject({
      kind: 'forged-surface',
      payload: forgerySurface,
    })
  },
)
it.each(['maintenance', 'security', 'service', 'messenger'] as const)(
  'wears the selected %s identity',
  (disguiseIdentity) => {
    const state = selectHatsu(
      initialInfiltrationState(missionSetup(ground)),
      'illumi-needle-people',
    )
    const ready = infiltrationReducer(state, { type: 'CONFIGURE_HATSU', disguiseIdentity })
    expect(castHatsu(ready).hatsu.effect).toMatchObject({
      kind: 'disguise-mask',
      payload: disguiseIdentity,
    })
  },
)
it.each(Object.values(BATON_PAGES))(
  'Benjamin inherits the actual effect of %s',
  (inheritedAbility) => {
    const scene = {
      sourceLocationId: 'deck',
      targetLocationId: 'deck',
      confirmedHostilesAtTarget: 1,
      eliminatedAllies: 1,
      targetUsesNen: true,
      targetHasSpider: false,
    }
    const direct = strategyHatsuResolution({ ...scene, abilityId: inheritedAbility })!
    expect(direct.accepted).toBe(true)
    expect(
      strategyHatsuResolution({ ...scene, abilityId: 'benjamin-baton', inheritedAbility }),
    ).toEqual(direct)
  },
)
