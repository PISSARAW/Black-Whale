import { planHatsuCast } from '../nen/cast'
import type { HatsuProfile } from '$lib/nen/hatsuRegistry'
import type { InvestigationHatsuRule } from './definition'
import type { InvestigationHatsuUse } from './hatsu'
import { messagesFor } from '$lib/i18n'
import type { Locale } from '$lib/i18n/config'
import type { Messages } from '$lib/i18n'

export interface HatsuInvestigationContext {
  availableEvidenceIds: Iterable<string>
  remainingLifeHours?: number
  remainingAura?: number
}

export interface HatsuResolution extends InvestigationHatsuUse {
  ruleId: string | null
  usable: boolean
  missingEvidenceIds: string[]
  countered: boolean
}

/** Who is being questioned with what, under which case rules. */
export interface InvestigationHatsuAttempt {
  subjectId: string
  rules: InvestigationHatsuRule[]
  context: HatsuInvestigationContext
  locale?: Locale
}

export function resolveInvestigationHatsu(
  profile: HatsuProfile,
  { subjectId, rules, context, locale = 'en' }: InvestigationHatsuAttempt,
): HatsuResolution {
  const rule = rules.find(
    (candidate) =>
      candidate.kinds.includes(profile.kind) && candidate.subjectIds.includes(subjectId),
  )
  const key = `${profile.id}:${subjectId}`
  const msg = messagesFor(locale).investigation.hatsu
  if (!rule) {
    return {
      key,
      ruleId: null,
      usable: false,
      title: msg.noGrip,
      finding: msg.cannotEstablishInfo(profile.name),
      evidenceIds: [],
      missingEvidenceIds: [],
      lifeHours: 0,
      auraCost: 0,
      countered: false,
      tone: 'limited',
    }
  }

  const available = new Set(context.availableEvidenceIds)
  const missingEvidenceIds = rule.evidenceIds.filter((id) => !available.has(id))
  const affordable =
    context.remainingLifeHours === undefined || context.remainingLifeHours >= rule.lifeHours
  const auraAffordable =
    context.remainingAura === undefined || context.remainingAura >= rule.auraCost
  const countered = rule.countermeasureEvidenceIds.some((id) => available.has(id))
  const { allowed: usable } = planHatsuCast(profile.id, {
    mode: 'ten',
    conscious: true,
    aura: context.remainingAura ?? rule.auraCost,
    cost: rule.auraCost,
    conditions: [
      { id: 'case', met: rule.outcome !== 'forbidden' },
      { id: 'life', met: affordable },
      { id: 'countermeasure', met: !countered },
    ],
  })
  const state = { affordable, auraAffordable, countered }
  return {
    key,
    ruleId: rule.id,
    usable,
    title: titleFor(rule, state, msg),
    finding: findingFor(rule, state, msg),
    evidenceIds: usable ? rule.evidenceIds : [],
    missingEvidenceIds,
    lifeHours: usable ? rule.lifeHours : 0,
    auraCost: usable ? rule.auraCost : 0,
    countered,
    tone: toneFor(rule, usable),
  }
}

function findingFor(
  rule: InvestigationHatsuRule,
  state: Availability,
  msg: Messages['investigation']['hatsu'],
) {
  if (state.countered) return msg.countermeasureActive
  if (!state.affordable) return msg.requiresLifeHours(rule.lifeHours)
  if (!state.auraAffordable) return msg.requiresAura(rule.auraCost)
  if (rule.outcome === 'forbidden') return msg.ethicalOrProceduralConditions
  if (rule.outcome === 'limited') return msg.confirmsLimits
  if (rule.outcome === 'corroboration') return msg.reinforcesInfo
  return msg.revealsCompatibleElements
}

type Availability = { affordable: boolean; auraAffordable: boolean; countered: boolean }

function toneFor(rule: InvestigationHatsuRule, usable: boolean): HatsuResolution['tone'] {
  if (!usable || rule.outcome === 'forbidden') return 'forbidden'
  return rule.outcome === 'evidence' || rule.outcome === 'corroboration' ? 'success' : 'limited'
}

function titleFor(
  rule: InvestigationHatsuRule,
  state: Availability,
  msg: Messages['investigation']['hatsu'],
) {
  if (state.countered) return msg.countered
  if (rule.outcome === 'forbidden') return msg.usageDenied
  if (!state.affordable || !state.auraAffordable) return msg.impossibleCost
  if (rule.outcome === 'corroboration') return msg.corroboratedSignal
  return rule.outcome === 'evidence' ? msg.conclusiveAnalysis : msg.limitedResult
}
