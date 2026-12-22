import { planCast, type CastFacts } from '@black-whale/nen-engine'
import { manifestFor } from './targeting'

export function planHatsuCast(id: string, facts: CastFacts) {
  return planCast(manifestFor(id), facts)
}

/** The map and the tactical board can only use confirmed membership. */
export function canBindSpider(member: boolean) {
  return planHatsuCast('chain-jail', {
    mode: 'ten',
    conscious: true,
    target: 'CHARACTER',
    conditions: [{ id: 'affiliation-phantom-troupe', met: member }],
  }).allowed
}
