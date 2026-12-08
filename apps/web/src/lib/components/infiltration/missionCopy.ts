import type { Locale } from '$lib/i18n'
import type { InfiltrationState, WitnessId } from '$lib/infiltration/state'
import { socialStatus } from '$lib/infiltration/social/state'
import type { MissionId } from '$lib/infiltration/missions/types'

const objectives: Record<string, [string, string]> = {
  'copy-report': ['Copier le rapport', 'Copy the report'],
  'confirm-author': ['Vérifier l’auteur', 'Verify the author'],
  'follow-courier': ['Suivre le messager', 'Follow the courier'],
  'identify-recipient': ['Identifier le destinataire', 'Identify the recipient'],
  'plant-device': ['Poser le dispositif', 'Plant the device'],
  'rich-placement': ['Vérifier la qualité de l’écoute', 'Check the listening position'],
  'perform-duty': ['Effectuer la tâche de couverture', 'Perform your cover duty'],
  'replace-register': ['Remplacer le registre', 'Replace the register'],
  'gain-trust': ['Gagner la confiance du témoin', 'Earn the witness’s trust'],
  'escort-witness': ['Escorter le témoin', 'Escort the witness'],
  'false-narrative': ['Déposer une fausse piste', 'Plant a false lead'],
  'place-sources': ['Placer les sources', 'Place the sources'],
  'assess-intelligence': ['Recouper les renseignements', 'Check the intelligence'],
  extract: ['S’exfiltrer', 'Extract'],
}

const steps: Record<MissionId, [string, string]> = {
  'missing-report': [
    'Revenez au point d’entrée avec la copie.',
    'Return to the entry point with the copy.',
  ],
  courier: [
    'Gardez le messager en vue et repérez son rendez-vous.',
    'Keep the courier in sight and find their meeting point.',
  ],
  'listening-device': [
    'Choisissez un point abrité ou un point exposé qui capte davantage de renseignements.',
    'Choose a screened listening post or a more informative exposed one.',
  ],
  'compromised-shift': [
    'Le registre est obligatoire. Votre tâche de couverture est facultative.',
    'Replace the register. Your cover duty is optional.',
  ],
  'impossible-witness': [
    'Parlez au témoin à proximité, puis ramenez-le à la sortie.',
    'Talk to the witness up close, then bring them to the exit.',
  ],
  'three-princes': [
    'Placez les sources aux points indiqués, puis recoupez leurs renseignements.',
    'Place the sources at the marked points, then compare their findings.',
  ],
}

export function objectiveLabel(id: string, language: Locale): string {
  return objectives[id]?.[language === 'fr' ? 0 : 1] ?? id
}

export function missionInstruction(id: MissionId, language: Locale): string {
  return steps[id][language === 'fr' ? 0 : 1]
}

export function missionTime(seconds: number): string {
  const remaining = Math.max(0, Math.ceil(seconds))
  return `${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, '0')}`
}

export function actionExplanation(reason: string | null | undefined, language: Locale) {
  if (!reason) return undefined
  const messages: Record<string, [string, string]> = {
    'wrong-room': ['Rejoignez la pièce indiquée.', 'Go to the marked room.'],
    'missing-evidence': [
      'Rassemblez d’abord les éléments requis.',
      'Gather the required evidence first.',
    ],
    'approach-witness': ['Approchez-vous du témoin.', 'Approach the witness.'],
    'approach-point': ['Approchez-vous du point de pose.', 'Approach the placement point.'],
    'await-courier': [
      'Vous l’avez déjà observé ici. Suivez-le jusqu’à la prochaine pièce.',
      'You already observed the courier here. Follow them into the next room.',
    ],
    'escort-in-progress': [
      'Ramenez le témoin au point d’extraction.',
      'Bring the witness to the extraction point.',
    ],
    unavailable: ['Action momentanément indisponible.', 'Action temporarily unavailable.'],
  }
  return (messages[reason] ?? messages.unavailable)[language === 'fr' ? 0 : 1]
}

export function suspicionExplanation(reason: string, language: Locale) {
  const messages: Record<string, [string, string]> = {
    trespass: ['Présence en zone interdite', 'Presence in a restricted area'],
    aura: ['Aura repérée', 'Aura detected'],
    forgery: ['Faux document découvert', 'Forgery discovered'],
    'forced-interrogation': ['Interrogatoire remarqué', 'Interrogation noticed'],
    trace: ['Trace repérée', 'Trace detected'],
    'nen-counter': ['Manifestation de Nen repérée', 'Nen manifestation detected'],
    contradiction: ['Justifications contradictoires', 'Conflicting explanations'],
    'cover-rejected': ['Justification rejetée', 'Explanation rejected'],
    timeout: ['Aucune réponse dans le délai', 'No answer before the deadline'],
  }
  return (messages[reason] ?? ['Soupçon local', 'Local suspicion'])[language === 'fr' ? 0 : 1]
}

export const infiltrationControls = [
  {
    keys: ['ZQSD / WASD'],
    description: 'Move with the keyboard or the touch joystick',
    descriptionFr: 'Marcher au clavier ou au joystick tactile',
  },
  {
    keys: ['T / X'],
    description: 'Switch between Ten and Zetsu',
    descriptionFr: 'Passer du Ten au Zetsu',
  },
  { keys: ['V'], description: 'Create a diversion', descriptionFr: 'Créer une diversion' },
  { keys: ['L / H'], description: 'Use your Hatsu', descriptionFr: 'Utiliser le Hatsu' },
  {
    keys: ['F'],
    description: 'Perform the current action',
    descriptionFr: 'Effectuer l’action courante',
  },
  {
    keys: ['1–9'],
    description: 'Choose a numbered option',
    descriptionFr: 'Choisir une option numérotée',
  },
]

export function explainCover(
  game: InfiltrationState,
  language: Locale,
  witnesses: Record<WitnessId, string>,
) {
  const { feedback, observations } = socialStatus(game)
  const fr = language === 'fr'
  const recent = game.witnesses
    .flatMap((witness) => {
      const observation = observations[witness.id]
      return observation && game.clock - observation.at <= 4 ? [{ witness, observation }] : []
    })
    .sort((a, b) => b.observation.at - a.observation.at)[0]
  if (recent && (!feedback || recent.observation.at > feedback.at)) {
    const kind = recent.witness.belief.reported
      ? ['signalement', 'report']
      : ['soupçon', 'suspicion']
    return `${witnesses[recent.witness.id]} · ${kind[fr ? 0 : 1]} · ${suspicionExplanation(recent.observation.reason, language)}`
  }
  if (!feedback || game.clock - feedback.at > 5) return undefined
  const cause = {
    accepted: fr ? 'justification acceptée' : 'explanation accepted',
    contradicted: suspicionExplanation('contradiction', language),
    rejected: suspicionExplanation('cover-rejected', language),
    timeout: suspicionExplanation('timeout', language),
  }[feedback.status]
  return `${witnesses[feedback.witnessId]} · ${cause}`
}
