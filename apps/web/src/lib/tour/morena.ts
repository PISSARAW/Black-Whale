import { type HatsuInteractionKind } from '$lib/nen/hatsuRegistry'
import { TABLE_KINDS } from '@black-whale/ability-modules'

/**
 * Morena's negotiation game, as the walk draws it.
 *
 * The rules are not here. They live in `@black-whale/ability-modules`, next to
 * the ability whose first condition the game *is* — `docs/jeu-de-morena.md`
 * §4.1 argues that at length, and the short of it is that the same reducer has
 * to serve the walk and the Heil-Ly dashboard or the two will drift. This file
 * is the other half: where the table stands on the ship, what colour each card
 * is, and how a hand becomes a list of things to build.
 *
 * It also carries the one thing the package deliberately cannot: proof that
 * every seat at that table names an interaction kind the Hatsu registry
 * actually publishes. A package under `packages/` must not reach into the web
 * app for a type, so the check is made here, where both are in scope.
 */
// The rules, re-exported so the route and its tests have one import to make.
export {
  ANSWER_CARDS,
  EMPTY_INFECTION_PROGRESS,
  INFECTION_STEPS,
  QUESTION_CARDS,
  TABLE_KINDS,
  TABLE_TECHNIQUES,
  askMorena,
  castsItself,
  dealTheGame,
  exposureNow,
  infectionAfter,
  infectionStepsFrom,
  completeRecruitment,
  recordMemberKill,
  witnessMurder,
  lastCard,
  leaveTheTable,
  livePages,
  moveFor,
  narrowTheAnswer,
  needsAChoice,
  playTechnique,
  refuseTheDeal,
  settle,
  sheWillNotPlay,
  spentOn,
  summariseGame,
  takeTheDeal,
  theEyesTakeYou,
  worksAtTheTable,
} from '@black-whale/ability-modules'
export type {
  Aftermath,
  AnswerCard,
  Beat,
  DealOptions,
  GameEnding,
  GamePhase,
  InfectionStep,
  InfectionProgress,
  InfectionProgressLike,
  ContagionMember,
  MorenaGame,
  QuestionCard,
  Rider,
  TableEffect,
  TableKind,
  TableMove,
  TablePage,
  TableSeat,
  Verdict,
  VictimStatus,
} from '@black-whale/ability-modules'

/**
 * A compile-time proof, and nothing at runtime.
 *
 * If a seat at the table is ever keyed on something the registry does not
 * publish as an interaction kind — a typo, or an ability that has since been
 * refiled — this assignment stops compiling. That is the whole point of it:
 * the package holds the rules and cannot see the registry, so the check has to
 * be made on this side of the wall rather than trusted on that one.
 */
const _everySeatIsARegisteredKind: readonly HatsuInteractionKind[] = TABLE_KINDS
void _everySeatIsARegisteredKind

export { FORGED_AURA, type CardFace } from '@black-whale/scene-kit/tour/cardFace'
export * from './morenaTable'
export * from './morenaVision'
export { tableauOf } from './morenaDeal'
