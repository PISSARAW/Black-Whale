import type { CoverClaim, InfiltrationState, Witness, WitnessId } from '../state'
import type { CoverClaimV3 } from './cover'

export type DialogueOptionId = 'present-document' | 'explain-duty' | 'appeal-authority'

export interface DialogueOption {
  id: DialogueOptionId
  answer: CoverClaim['answer']
  available: boolean
  label: { fr: string; en: string }
  basis: 'document' | 'obligation' | 'faction-knowledge'
  facts: CoverClaimV3[]
  reason?: { fr: string; en: string }
}

const ASSIGNMENTS: Record<string, { fr: string; en: string }> = {
  'ventilation-inspection': { fr: 'inspection de la ventilation', en: 'ventilation inspection' },
  'security-round': { fr: 'ronde de sécurité', en: 'security round' },
  'service-delivery': { fr: 'livraison de service', en: 'service delivery' },
  'legacy-operation': { fr: 'intervention de service', en: 'service operation' },
}
const OBLIGATIONS: Record<string, { fr: string; en: string }> = {
  'inspect-service-panel': {
    fr: 'inspecter le panneau de service',
    en: 'inspect the service panel',
  },
  'inspect-checkpoint': { fr: 'vérifier le poste de contrôle', en: 'inspect the checkpoint' },
  'deliver-supplies': { fr: 'livrer les fournitures', en: 'deliver the supplies' },
}
const SUPERIORS: Record<string, { fr: string; en: string }> = {
  'deck-operations': { fr: 'le service de maintenance du pont', en: 'deck maintenance' },
  'security-office': { fr: 'le bureau de sécurité', en: 'the security office' },
  'royal-service': { fr: 'le service royal', en: 'royal service' },
}

function coverPhrases(state: InfiltrationState) {
  const assignment = ASSIGNMENTS[state.cover.assignment] ?? {
    fr: 'l’intervention prévue',
    en: 'scheduled work',
  }
  const obligation = OBLIGATIONS[state.cover.obligations[0]] ?? {
    fr: 'la tâche prévue',
    en: 'the scheduled task',
  }
  const superior = SUPERIORS[state.cover.superior] ?? {
    fr: 'le responsable de votre service',
    en: 'your service supervisor',
  }
  return { assignment, obligation, superior }
}

function hasWorkOrder(state: InfiltrationState) {
  return (
    state.cover.evidence.includes('work-order') ||
    (state.hatsu.forgedOrder && state.hatsu.forgerySurface !== 'door-sign')
  )
}

/** Builds bounded dialogue from facts the rules engine already grants. */
export function dialogueOptions(state: InfiltrationState, witnessId: WitnessId): DialogueOption[] {
  const witness = state.witnesses.find((candidate) => candidate.id === witnessId)
  if (!witness) return []
  const factionReports = state.factionKnowledge[witness.faction]
  const hasDocument = hasWorkOrder(state)
  const hasDuty =
    state.cover.allowedSpaces.includes(state.player.spaceId ?? '') &&
    state.cover.obligations.length > 0
  const { assignment, obligation, superior } = coverPhrases(state)
  return [
    {
      id: 'present-document',
      answer: 'workOrder',
      available: hasDocument,
      label: {
        fr: `Présenter l’ordre d’intervention (${assignment.fr})`,
        en: `Present the work order (${assignment.en})`,
      },
      basis: 'document',
      facts: [{ subject: 'assignment', value: state.cover.assignment, at: state.clock }],
      reason: hasDocument ? undefined : { fr: 'Ordre manquant', en: 'Work order missing' },
    },
    {
      id: 'explain-duty',
      answer: 'bluff',
      available: hasDuty,
      label: {
        fr: `Expliquer la tâche : ${obligation.fr}`,
        en: `Explain your duty: ${obligation.en}`,
      },
      basis: 'obligation',
      facts: [
        { subject: 'assignment', value: state.cover.assignment, at: state.clock },
        { subject: 'destination', value: state.player.spaceId ?? '', at: state.clock },
      ],
      reason: hasDuty
        ? undefined
        : {
            fr: 'Aucune tâche prévue dans cette pièce',
            en: 'No scheduled duty in this room',
          },
    },
    {
      id: 'appeal-authority',
      answer: 'bluff',
      available: factionReports.length === 0,
      label: {
        fr: `Dire que ${superior.fr} vous a envoyé à l’improviste`,
        en: `Claim an unscheduled request from ${superior.en}`,
      },
      basis: 'faction-knowledge',
      facts: [
        { subject: 'assignment', value: 'unscheduled-request', at: state.clock },
        { subject: 'superior', value: state.cover.superior, at: state.clock },
      ],
      reason:
        factionReports.length === 0
          ? undefined
          : {
              fr: 'La faction a déjà reçu un signalement',
              en: 'The faction has already received a report',
            },
    },
  ]
}

function recentObservation(state: InfiltrationState, witness: Witness) {
  const observation = state.social?.observations?.[witness.id]
  return observation && state.clock - observation.at <= 4 ? observation.reason : undefined
}

export type ControlFocus = 'access' | 'assignment' | 'aura' | 'document'

export function checkFocus(state: InfiltrationState, witness: Witness): ControlFocus {
  const challenge = state.challenge
  if (challenge?.witnessId === witness.id && challenge.focus) return challenge.focus
  return observeControlFocus(state, witness)
}

export function observeControlFocus(state: InfiltrationState, witness: Witness): ControlFocus {
  const reason = recentObservation(state, witness)
  if (reason === 'trespass') return 'access'
  if (reason === 'aura') return 'aura'
  if (reason === 'forgery' || reason === 'trace') return 'document'
  if (state.cover.allowedSpaces.includes(state.player.spaceId ?? '')) return 'assignment'
  return witness.usesEn ? 'access' : 'document'
}

export function coverCheckHint(state: InfiltrationState, language: 'fr' | 'en') {
  const witness = state.witnesses.find((entry) => entry.id === state.challenge?.witnessId)
  if (!witness) return undefined
  return {
    access: {
      fr: 'Le garde demande qui vous a autorisé à entrer dans cette pièce.',
      en: 'The guard asks who authorised you to enter this room.',
    },
    assignment: {
      fr: 'Le garde veut connaître la tâche prévue dans cette pièce.',
      en: 'The guard asks what work is scheduled in this room.',
    },
    aura: {
      fr: 'Le garde a perçu votre aura. Il attend une justification de votre présence.',
      en: 'The guard sensed your aura and asks why you are here.',
    },
    document: {
      fr: 'Le garde inspecte votre ordre d’intervention.',
      en: 'The guard is inspecting your work order.',
    },
  }[checkFocus(state, witness)][language]
}
