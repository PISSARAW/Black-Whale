import { condition, param } from '@black-whale/ability-sdk'
import type { AbilityContext } from '@black-whale/nen-engine'
import { INFECTION_STEPS, type MorenaGame } from './game.js'
import { isEligibleInfectionGame } from './limits.js'

function negotiation(ctx: AbilityContext) {
  const game = ctx.worldState?.effects[param(ctx, 'gameEffectId') ?? '']
  if (game?.abilityId !== ctx.abilityId || game.source.id !== ctx.actorId) return
  if (ctx.targets.length !== 1 || game.targets[0]?.id !== ctx.targets[0]) return
  return game
}
export const eligibleGame = condition(
  'eligible-game',
  'Le candidat en personne a assisté au meurtre commis par Morena ou un allié',
  (ctx) => {
    const held = negotiation(ctx)
    const game = held?.attributes.game as MorenaGame | undefined
    if (!game || game.proxied || held?.state === 'ENDED' || held?.attributes.witnessedMurder)
      return 'UNMET'
    return game.phase !== 'over' || isEligibleInfectionGame(game, true) ? 'MET' : 'UNMET'
  },
)
export const recruitment = condition(
  'checklist-infection',
  'Même candidat, Oui, baiser et meurtre observé',
  (ctx) => {
    const game = negotiation(ctx)
    const steps = game?.attributes.completedSteps
    if (!isEligibleInfectionGame(game?.attributes.game as MorenaGame | undefined, true))
      return 'UNMET'
    const network = networkEffect(ctx)
    const members = network?.attributes.memberIds
    if (!Array.isArray(members) || members.includes(ctx.targets[0])) return 'UNMET'
    return Array.isArray(steps) &&
      INFECTION_STEPS.every(
        (step) =>
          steps.includes(step) ||
          (step === 'witnessed-murder' && game?.attributes.witnessedMurder === true),
      )
      ? 'MET'
      : 'UNMET'
  },
)
export const memberOnly = condition('member', 'Le score appartient au membre infecté', (ctx) => {
  const member = networkEffect(ctx)
  return typeof member?.attributes.level === 'number' &&
    typeof member.attributes.kills === 'number' &&
    member.targets.length === 1
    ? 'MET'
    : 'UNMET'
})
export const personalAbility = condition(
  'personal',
  'Une seule capacité propre au membre',
  (ctx) => {
    const member = networkEffect(ctx)
    const id = member?.attributes.memberId
    if (typeof id !== 'string' || member?.attributes.awakened) return 'UNMET'
    if ((param(ctx, 'memberId') ?? id) !== id || ctx.targets.some((target) => target !== id))
      return 'UNMET'
    return !alreadyAwakened(ctx, id) ? 'MET' : 'UNMET'
  },
)

function networkEffect(ctx: AbilityContext) {
  return ctx.worldState?.effects[param(ctx, 'effectId') ?? '']
}
function alreadyAwakened(ctx: AbilityContext, id: string) {
  return ctx.worldState?.abilitiesByOwner[id]?.includes('contagion-awakening:' + id)
}
