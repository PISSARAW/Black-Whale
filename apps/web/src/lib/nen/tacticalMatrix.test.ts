import { it, expect } from 'vitest'
import {
  BATON_PAGES,
  STRATEGY_ABILITY_IDS_BY_CHARACTER,
  strategyHatsuResolution,
  type StrategyHatsuContext,
} from '../strategy/hatsu'
import { elevenSecondsDefinition } from '../investigation/cases/elevenSeconds'
import { resolveInvestigationHatsu } from '../investigation/hatsuSystem'
import { HATSU_PROFILES } from './hatsuRegistry'
import { INVESTIGATION_HATSU_KINDS } from '../investigation/hatsu'
const flags = [false, true]
function expected(id: string, c: StrategyHatsuContext) {
  const local = c.sourceLocationId === c.targetLocationId
  const confirmed = c.confirmedHostilesAtTarget > 0
  if (['cats-name', 'contagion'].includes(id)) return false
  if (['benjamin-aura', 'emperor-time', 'biohazard-hinrigh', 'erigeron'].includes(id)) return local
  if (id === 'air-blow') return confirmed
  if (id === 'chain-jail') return local && c.targetHasSpider
  if (id === 'culdcept' || id === 'steal-chain') return mayDrain(id)
  function mayDrain(ability: string) {
    return confirmed && (ability === 'culdcept' || local) && c.targetUsesNen
  }
  return true
}
function compare(c: StrategyHatsuContext) {
  const baton = c.abilityId === 'benjamin-baton'
  const canInherit = !baton || !!(c.eliminatedAllies && c.inheritedAbility)
  const id = baton ? c.inheritedAbility! : c.abilityId
  const allowed = canInherit && expected(id, c)
  for (const locale of ['fr', 'en'] as const) {
    const result = strategyHatsuResolution(c, locale)!
    expect(result.accepted).toBe(allowed)
    expect(result.effects.length > 0).toBe(allowed)
    expect(result.cooldownTurns > 0).toBe(allowed)
  }
}
it.each([...new Set(Object.values(STRATEGY_ABILITY_IDS_BY_CHARACTER).flat())])(
  '%s separates affiliation, known aura, hostile confirmation, losses and distance',
  (abilityId) => {
    const pages =
      abilityId === 'benjamin-baton' ? [undefined, ...Object.values(BATON_PAGES)] : [undefined]
    for (const inheritedAbility of pages)
      for (const local of flags)
        for (const targetUsesNen of flags)
          for (const targetHasSpider of flags)
            for (const hostile of flags)
              for (const fallen of flags)
                compare({
                  abilityId,
                  inheritedAbility,
                  sourceLocationId: 'deck',
                  targetLocationId: local ? 'deck' : 'room',
                  targetHasSpider,
                  targetUsesNen,
                  confirmedHostilesAtTarget: Number(hostile),
                  eliminatedAllies: Number(fallen),
                })
  },
)
it.each(HATSU_PROFILES.filter((p) => INVESTIGATION_HATSU_KINDS.has(p.kind)))(
  '$id handles every case subject with and without counters and resources',
  (profile) => {
    for (const locale of ['fr', 'en'] as const) {
      const { content, hatsuRules: rules } = elevenSecondsDefinition(locale)
      for (const { id: subjectId } of content.subjects) {
        const rule = rules.find(
          (r) => r.kinds.includes(profile.kind) && r.subjectIds.includes(subjectId),
        )
        const resources = () => {
          const remainingAuras = [0, rule?.auraCost ?? 100]
          const hours = [0, rule?.lifeHours ?? 100]
          const evidence = [[], rule?.countermeasureEvidenceIds ?? [], rule?.evidenceIds ?? []]
          return remainingAuras.flatMap((remainingAura) =>
            hours.flatMap((remainingLifeHours) =>
              evidence.map((availableEvidenceIds) => ({
                remainingAura,
                remainingLifeHours,
                availableEvidenceIds,
              })),
            ),
          )
        }
        for (const { remainingAura, remainingLifeHours, availableEvidenceIds } of resources()) {
          const result = resolveInvestigationHatsu(profile, {
            subjectId,
            locale,
            rules,
            context: { remainingAura, remainingLifeHours, availableEvidenceIds },
          })
          const isAllowed = () =>
            !!rule &&
            rule.outcome !== 'forbidden' &&
            remainingAura >= rule.auraCost &&
            remainingLifeHours >= rule.lifeHours &&
            !availableEvidenceIds.some((id) => rule.countermeasureEvidenceIds.includes(id))
          const allowed = isAllowed()
          expect(result.usable).toBe(allowed)
          expect(result.evidenceIds).toEqual(allowed ? rule!.evidenceIds : [])
          expect(result.auraCost).toBe(allowed ? rule!.auraCost : 0)
          expect(result.lifeHours).toBe(allowed ? rule!.lifeHours : 0)
        }
      }
    }
  },
)
