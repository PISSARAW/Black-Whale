import type { StateEvidence, WorldTimeEvent } from '@black-whale/world-model'

type SocialKind = 'mission' | 'alliance' | 'authority' | 'intention' | 'access' | 'communication'

interface Attribution {
  subjects: string[]
  kind: SocialKind
  key: string
  value: string
  labels: [string, string]
}

/** Event-level evidence. A reported decision is not a permanent entitlement. */
const attributions: Record<string, Attribution[]> = {
  'ch-413-benjamin-proclaims-martial-law': [
    {
      subjects: ['prince-benjamin'],
      kind: 'authority',
      key: 'martial-law',
      value: 'proclaimed',
      labels: ['Proclame la loi martiale spéciale', 'Proclaims special martial law'],
    },
  ],
  'ch-414-luzurus-orders-his-guards-not-to-resist': [
    {
      subjects: ['prince-luzurus'],
      kind: 'communication',
      key: 'orders',
      value: 'non-resistance',
      labels: ['Ordonne à ses gardes de ne pas résister', 'Orders his guards not to resist'],
    },
  ],
  'ch-415-kurapika-and-oito-prepare-a-message-for-the-mainland': [
    {
      subjects: ['kurapika', 'queen-oito'],
      kind: 'intention',
      key: 'letter',
      value: 'prepare-letter',
      labels: ['Prépare une lettre pour la sœur d’Oito', 'Prepares a letter for Oito’s sister'],
    },
  ],
  'ch-415-oito-is-confined-to-room-1014-s-bedroom': [
    {
      subjects: ['queen-oito'],
      kind: 'access',
      key: 'custody',
      value: 'bedroom',
      labels: [
        'Doit rester dans la chambre principale de l’appartement 1014',
        'Must remain in the master bedroom of suite 1014',
      ],
    },
  ],
  'ch-416-tserriednich-prepares-salkov-to-witness-his-false-death': [
    {
      subjects: ['salkov'],
      kind: 'mission',
      key: 'witness',
      value: 'report',
      labels: ['Chargé de rapporter ce qu’il verra', 'Instructed to report what he sees'],
    },
  ],
  'ch-363-benjamin-deploys-his-soldiers-among-the-princes': [
    {
      subjects: ['prince-benjamin'],
      kind: 'authority',
      key: 'private-army',
      value: 'private-command',
      labels: ['Commande sa milice privée', 'Commands his private army'],
    },
  ],
  'ch-369-the-princes-send-their-guards-to-the-first-nen-class': [
    {
      subjects: ['furykov'],
      kind: 'mission',
      key: 'surveillance',
      value: 'study-kurapika',
      labels: [
        'Reçoit pour mission de relever les capacités et les tics de Kurapika',
        'Assigned to record Kurapika’s abilities and mannerisms',
      ],
    },
    {
      subjects: ['longhi', 'maor'],
      kind: 'communication',
      key: 'nen-class',
      value: 'use-letters',
      labels: [
        'Opte pour des lettres afin de limiter les interceptions',
        'Chooses letters to reduce the risk of interception',
      ],
    },
    {
      subjects: ['longhi', 'maor'],
      kind: 'intention',
      key: 'negotiation',
      value: 'win-over-kurapika',
      labels: [
        'Compte rallier Kurapika en deux semaines',
        'Aims to win Kurapika over in two weeks',
      ],
    },
  ],
  'ch-369-kurapika-lays-down-the-rules-of-the-nen-class': [
    {
      subjects: ['kurapika'],
      kind: 'access',
      key: 'class-boundary',
      value: 'white-line',
      labels: [
        'Interdit aux participants de franchir la ligne blanche',
        'Forbids participants to cross the white line',
      ],
    },
  ],
  'ch-371-kurapika-sorts-the-class-and-reads-the-beasts': [
    {
      subjects: ['furykov', 'belerainte'],
      kind: 'mission',
      key: 'teaching',
      value: 'check-aura',
      labels: [
        'Kurapika lui confie la vérification du flux d’aura',
        'Assigned by Kurapika to check aura flow',
      ],
    },
  ],
  'ch-376-cleapatro-confines-both-princes-and-orders-every-residence-searched': [
    {
      subjects: ['cleapatro'],
      kind: 'authority',
      key: 'court',
      value: 'order-supervision',
      labels: [
        'Magistrat chargé du dossier de Benjamin et Camilla',
        'Magistrate overseeing Benjamin and Camilla’s case',
      ],
    },
    {
      subjects: ['prince-benjamin', 'prince-camilla'],
      kind: 'access',
      key: 'vip-exit',
      value: 'court-escort',
      labels: [
        'Ne peut sortir de la zone VIP que sous escorte judiciaire',
        'May leave the VIP zone only under court escort',
      ],
    },
  ],
  'ch-408-morena-reveals-her-goal-and-origins': [
    {
      subjects: ['morena-prudo'],
      kind: 'intention',
      key: 'declared-goal',
      value: 'destroy-kakin-world',
      labels: [
        'Déclare vouloir détruire Kakin et le monde',
        'States her intent to destroy Kakin and the world',
      ],
    },
  ],
  'ch-410-borksen-accepts-morena-s-offer': [
    {
      subjects: ['borksen'],
      kind: 'alliance',
      key: 'heil-ly',
      value: 'joins-heil-ly',
      labels: ['Rejoint les Heil-Ly en choisissant « Oui »', 'Joins the Heil-Ly by choosing “Yes”'],
    },
  ],
  'ch-411-halkenburg-calls-benjamin-from-balsamilco-s-body': [
    {
      subjects: ['prince-halkenburg'],
      kind: 'communication',
      key: 'funeral',
      value: 'funeral-call',
      labels: [
        'Téléphone à Benjamin depuis le corps de Balsamilco',
        'Calls Benjamin from Balsamilco’s body',
      ],
    },
  ],
}

export const socialLabels: Record<string, [string, string]> = Object.fromEntries(
  Object.values(attributions)
    .flat()
    .map(({ value, labels }) => [value, labels]),
)

export function socialEvidence(events: readonly WorldTimeEvent[]): StateEvidence[] {
  const rows: StateEvidence[] = []
  for (const event of events) {
    const { id, chapter } = event
    const sources = (event as WorldTimeEvent & { sources?: { chapterId: string }[] }).sources
    if (event.isFlashback || !sources?.some((s) => s.chapterId === 'ch-' + chapter)) continue
    if (!id.startsWith(`ch-${chapter}-`)) continue
    for (const { subjects, kind, key, value } of attributions[id] ?? []) {
      for (const subjectId of subjects) {
        rows.push({
          subjectId,
          kind,
          key,
          value,
          eventId: id,
          sourceId: id,
          revealedAtChapter: chapter,
        })
      }
    }
  }
  return rows
}
