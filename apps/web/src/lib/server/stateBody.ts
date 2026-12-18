import type { StateEvidence, WorldTimeEvent } from '@black-whale/world-model'
import { readableEvent } from './eventReveals'

const labels = {
  dead: ['Décès constaté', 'Confirmed death'],
  alive: ['Retour à la vie', 'Restored to life'],
  injured: ['Blessure constatée', 'Injury observed'],
  infected: ['Infection confirmée', 'Infection confirmed'],
  unconscious: ['Perte de connaissance', 'Loss of consciousness'],
  awake: ['Reprise de conscience', 'Regained consciousness'],
  asleep: ['Sommeil observé', 'Observed asleep'],
  'response-card': ['Carte de réponse récupérée', 'Response card recovered'],
  phone: ['Téléphone à disposition', 'Phone at hand'],
  'without-you': ['Without You prend les traits de Kacho', 'Without You takes Kacho’s form'],
  'post-mortem': ['Activation du Nen post mortem', 'Post-mortem Nen activated'],
  'steal-chain': ['Utilisation de Steal Chain', 'Steal Chain used'],
  'stealth-dolphin': ['Utilisation de Stealth Dolphin', 'Stealth Dolphin used'],
  'magical-worm': ['Ouverture de Magical Worm', 'Magical Worm opened'],
  'collective-nen': ['Éveil de la capacité collective', 'Collective ability awakened'],
  'mask-hisoka': ['Apparence de Hisoka', 'Appears as Hisoka'],
  'mask-lynch': ['Apparence de Lynch', 'Appears as Lynch'],
  maid: ['Déguisement de domestique', 'Disguised as a maid'],
  'balsamilco-body': [
    'Conscience dans le corps de Balsamilco',
    'Consciousness in Balsamilco’s body',
  ],
} satisfies Record<string, [string, string]>

export const bodyLabels: Record<string, [string, string]> = labels

type Observation = readonly [
  subjectId: string,
  kind: StateEvidence['kind'],
  key: string,
  value: keyof typeof labels | null,
  eventId: string,
  reveal?: number,
]

const resurrection = 'ch-373-camilla-resurrects-after-musse-kills-her'
const kacho = 'ch-383-kacho-dies-and-without-you-awakens'
const lynch = 'ch-393-bonolenov-kills-lynch'
const sandra = 'ch-364-vincent-attacks-room-1014'

// Only observations supported by the event text. A possession or an activation
// does not assert an indefinite inventory slot or an ongoing effect.
const observations: readonly Observation[] = [
  ['woody', 'life', 'life', 'dead', 'ch-359-woody-is-found-dead'],
  ['kurapika', 'nen', 'steal-chain', 'steal-chain', 'ch-361-kurapika-steals-sayird-s-ability'],
  ['sandra', 'health', 'injury', 'injured', 'ch-363-vincent-stabs-a-servant-in-room-1014'],
  ['sandra', 'health', 'injury', null, sandra],
  ['sandra', 'life', 'life', 'dead', sandra],
  ['vincent', 'life', 'life', 'dead', 'ch-364-benjamin-hears-his-man-out-and-replaces-him'],
  [
    'prince-momoze',
    'consciousness',
    'awareness',
    'asleep',
    'ch-366-the-fourteen-suites-one-by-one',
  ],
  ['prince-momoze', 'life', 'life', 'dead', 'ch-368-momoze-is-assassinated', 372],
  [
    'kurapika',
    'consciousness',
    'awareness',
    'unconscious',
    'ch-368-emperor-time-runs-out-on-kurapika',
  ],
  [
    'kurapika',
    'consciousness',
    'awareness',
    'awake',
    'ch-369-kurapika-wakes-from-a-nine-hour-black-out',
  ],
  ['barrigen', 'life', 'life', 'dead', 'ch-370-silent-majority-kills-barrigen'],
  // Camilla's death and restoration occur within a single event. Only its final state is represented.
  ['prince-camilla', 'life', 'life', 'alive', resurrection],
  ['prince-camilla', 'nen', 'cat', 'post-mortem', resurrection],
  ['musse', 'life', 'life', 'dead', resurrection],
  ['prince-fugetsu', 'nen', 'magical-worm', 'magical-worm', 'ch-374-fugetsu-s-magical-worm-opens'],
  ['prince-kacho', 'possession', 'phone', 'phone', 'ch-374-fugetsu-s-magical-worm-opens'],
  ['myuhan', 'life', 'life', 'dead', 'ch-376-silent-majority-kills-myuhan'],
  [
    'prince-halkenburg',
    'nen',
    'collective',
    'collective-nen',
    'ch-382-halkenburg-commits-to-the-succession-contest',
  ],
  ['keeney', 'life', 'life', 'dead', 'ch-383-kacho-and-fugetsu-attempt-to-escape'],
  ['prince-kacho', 'life', 'life', 'dead', kacho],
  ['prince-kacho', 'nen', 'guardian', 'without-you', kacho],
  [
    'kurapika',
    'nen',
    'stealth-dolphin',
    'stealth-dolphin',
    'ch-388-kurapika-rapidly-awakens-the-nen-students',
  ],
  [
    'bonolenov-ndongo',
    'identity',
    'appearance',
    'mask-hisoka',
    'ch-392-lynch-exposes-the-false-hisoka',
    405,
  ],
  ['bonolenov-ndongo', 'identity', 'appearance', 'mask-lynch', lynch, 405],
  ['lynch-fullbokko', 'life', 'life', 'dead', lynch, 405],
  [
    'bonolenov-ndongo',
    'identity',
    'appearance',
    null,
    'ch-405-the-real-hisoka-appears-at-the-tier-1-casino',
  ],
  // The original body's death does not establish the death of the displaced consciousness.
  [
    'prince-halkenburg',
    'consciousness',
    'host',
    'balsamilco-body',
    'ch-404-halkenburg-takes-balsamilco-s-body',
  ],
  [
    'prince-halkenburg',
    'consciousness',
    'host',
    'balsamilco-body',
    'ch-404-halkenburg-s-body-dies',
  ],
  [
    'borksen',
    'possession',
    'answer',
    'response-card',
    'ch-409-borksen-fulfills-a-condition-of-contagion',
  ],
  [
    'sarahell',
    'identity',
    'appearance',
    'maid',
    'ch-411-sarahell-leaves-camilla-s-detention-room-in-disguise',
  ],
  [
    'prince-benjamin',
    'health',
    'infection',
    'infected',
    'ch-413-benjamin-discovers-the-body-swap-and-his-infection',
  ],
  ['kanjidol', 'health', 'injury', 'injured', 'ch-415-ridge-subdues-kanjidol-during-martial-law'],
]

type SourcedEvent = WorldTimeEvent & { sources?: readonly { chapterId: string }[] }

export function bodyEvidence(events: readonly WorldTimeEvent[]): StateEvidence[] {
  const sources = new Map<string, SourcedEvent>(events.map((event) => [event.id, event]))
  return observations.flatMap(([subjectId, kind, key, value, eventId, reveal]) => {
    const event = sources.get(eventId)
    if (!event || event.isFlashback || !eventId.startsWith('ch-' + event.chapter + '-')) return []
    if (!event.sources?.some((s) => s.chapterId === 'ch-' + event.chapter)) return []
    const revealedAtChapter = Math.max(event.chapter, reveal ?? 0)
    if (!readableEvent(eventId, revealedAtChapter)) return []
    return [{ subjectId, kind, key, value, eventId, sourceId: eventId, revealedAtChapter }]
  })
}
