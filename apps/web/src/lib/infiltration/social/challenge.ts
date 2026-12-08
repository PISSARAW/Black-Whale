import type { CoverClaim, InfiltrationState, Witness, WitnessId } from '../state'
import { checkFocus, dialogueOptions, type DialogueOption, type DialogueOptionId } from './dialogue'
import { rememberSuspicion, type CoverFeedback } from './state'

type Answer = CoverClaim['answer']
export type AnswerAction =
  { type: 'ANSWER'; answer: Answer } | { type: 'ANSWER'; optionId: DialogueOptionId }

/**
 * The claims a witness can hold the visitor to: the ones made to it, and the
 * ones made to a witness who has since reported — a report carries what was
 * said. A story told to the steward alone is not something the Nen guard
 * heard, so answering each of them as they expect is not a contradiction.
 */
export function heardClaims(state: InfiltrationState, witnessId: WitnessId): CoverClaim[] {
  const reporters = new Set(
    state.witnesses.filter((witness) => witness.belief.reported).map((witness) => witness.id),
  )
  return state.claims.filter(
    (claim) => claim.witnessId === witnessId || reporters.has(claim.witnessId),
  )
}

function supportedByDocument(state: InfiltrationState, answer: Answer): boolean {
  if (!state.hatsu.forgedOrder || answer !== 'workOrder') return false
  return (
    state.hatsu.forgerySurface === 'work-order' || state.hatsu.forgerySurface === 'register-copy'
  )
}

function judged(witness: Witness, correct: boolean): Witness {
  return {
    ...witness,
    challenged: true,
    belief: {
      ...witness.belief,
      identity: correct ? 'maintenance' : 'intruder',
      certainty: correct
        ? Math.max(10, witness.belief.certainty - 30)
        : Math.min(100, witness.belief.certainty + 48),
    },
  }
}

export function answerChallenge(
  state: InfiltrationState,
  choice: Answer | DialogueOptionId,
): InfiltrationState {
  if (choice !== 'workOrder' && choice !== 'bluff') return answerDialogueOption(state, choice)
  const challenge = state.challenge
  if (!challenge) return state
  const prior = heardClaims(state, challenge.witnessId).at(-1)
  const witness = state.witnesses.find((candidate) => candidate.id === challenge.witnessId)
  if (!witness) return state
  const contradiction = !!prior && prior.answer !== choice
  const expected: Answer = witness.usesEn ? 'bluff' : 'workOrder'
  return resolveAnswer(state, witness, {
    answer: choice,
    reason: contradiction
      ? 'inconsistent-story'
      : choice === 'workOrder'
        ? 'document'
        : 'authority',
    status: answerStatus(contradiction, supportedByDocument(state, choice) || choice === expected),
  })
}

export function answerDialogueOption(
  state: InfiltrationState,
  optionId: DialogueOptionId,
): InfiltrationState {
  const witness = state.witnesses.find((candidate) => candidate.id === state.challenge?.witnessId)
  if (!witness) return state
  const option = dialogueOptions(state, witness.id).find((candidate) => candidate.id === optionId)
  if (!option?.available) return state
  const contradiction = contradictsHeardFacts(state, witness, option)
  const status = answerStatus(contradiction, credibleOption(state, witness, option))
  const reason =
    status === 'accepted'
      ? (
          {
            document: 'document',
            obligation: 'obligation',
            'faction-knowledge': 'authority',
          } as const
        )[option.basis]
      : contradiction
        ? 'inconsistent-story'
        : 'unconvincing'
  return resolveAnswer(state, witness, { answer: option.answer, status, reason, option })
}

function answerStatus(contradiction: boolean, credible: boolean): CoverFeedback['status'] {
  return contradiction ? 'contradicted' : credible ? 'accepted' : 'rejected'
}

function contradictsHeardFacts(state: InfiltrationState, witness: Witness, option: DialogueOption) {
  const received = state.factionKnowledge[witness.faction]
  return (state.social?.statements ?? []).some(
    (statement) =>
      (statement.witnessId === witness.id ||
        received.some((report) => report.witnessId === statement.witnessId)) &&
      statement.facts.some((past) =>
        option.facts.some(
          (fact) =>
            fact.subject !== 'destination' &&
            fact.subject === past.subject &&
            fact.value !== past.value,
        ),
      ),
  )
}

function credibleOption(state: InfiltrationState, witness: Witness, option: DialogueOption) {
  const focus = checkFocus(state, witness)
  if (supportedByDocument(state, option.answer)) return true
  if (focus === 'access') return option.basis === 'faction-knowledge'
  if (focus === 'aura') {
    return (
      option.basis === 'faction-knowledge' ||
      (option.basis === 'obligation' && state.player.nen === 'zetsu')
    )
  }
  if (focus === 'assignment') return option.basis !== 'faction-knowledge'
  return option.basis === 'document'
}

interface Resolution {
  answer: Answer
  status: CoverFeedback['status']
  reason: CoverFeedback['reason']
  option?: DialogueOption
}

function clearanceFor(state: InfiltrationState, witness: Witness, accepted: boolean) {
  const spaceId = state.player.spaceId
  if (!accepted || !spaceId) return undefined
  return {
    witnessId: witness.id,
    spaceId,
    until: state.clock + 4,
    trespass: !state.cover.allowedSpaces.includes(spaceId),
    aura: witness.usesEn && state.player.nen !== 'zetsu',
  }
}

function verifyPresentedDocument(state: InfiltrationState, witness: Witness, result: Resolution) {
  return result.status === 'accepted' &&
    supportedByDocument(state, result.answer) &&
    state.hatsu.forgerySurface === 'work-order'
    ? { witnessId: witness.id, left: 15 }
    : state.verification
}

function resolveAnswer(
  state: InfiltrationState,
  witness: Witness,
  result: Resolution,
): InfiltrationState {
  const { answer, status, reason, option } = result
  const accepted = status === 'accepted'
  return {
    ...state,
    witnesses: state.witnesses.map((candidate) =>
      candidate.id === witness.id ? judged(candidate, accepted) : candidate,
    ),
    challenge: null,
    verification: verifyPresentedDocument(state, witness, result),
    claims: [...state.claims, { witnessId: witness.id, answer, at: state.clock }],
    social: {
      ...state.social,
      feedback: { witnessId: witness.id, reason, status, at: state.clock },
      clearance: clearanceFor(state, witness, accepted),
      observations: accepted
        ? state.social?.observations
        : rememberSuspicion(
            state,
            witness.id,
            status === 'contradicted' ? 'contradiction' : 'cover-rejected',
          ),
      statements: option
        ? [...(state.social?.statements ?? []), { witnessId: witness.id, facts: option.facts }]
        : state.social?.statements,
    },
    journal: [
      ...state.journal,
      {
        id: `check:${witness.id}:${state.clock.toFixed(3)}`,
        at: state.clock,
        type: 'COVER_CHECK',
        actor: witness.id,
        payload: status,
      },
    ],
    metrics: {
      ...state.metrics,
      challenges: state.metrics.challenges + 1,
      contradictions: state.metrics.contradictions + (status === 'contradicted' ? 1 : 0),
    },
  }
}
