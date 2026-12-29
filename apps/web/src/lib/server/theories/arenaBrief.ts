import type { Revision } from './registry'

type Copy = Revision['summary']
type Brief = { subtitle?: Copy; lead: Copy }

// These captions belong to one revision of a visible claim, never to an actor in general.
const captions = new Map<string, Brief>([
  [
    'bw-006-1-claim-order',
    {
      subtitle: { fr: 'Ordre de la reine', en: 'The queen’s orders' },
      lead: {
        fr: 'Seiko aurait chargé un membre de sa garde de préparer les attaques.',
        en: 'Seiko may have ordered one of her guards to plan the attacks.',
      },
    },
  ],
  [
    'bw-002-1-claim-feed',
    {
      subtitle: { fr: 'Contrôle à distance', en: 'Remote control' },
      lead: {
        fr: 'Ryoji pourrait guider la poupée depuis une autre pièce en voyant à travers ses yeux.',
        en: 'Ryoji could guide the doll from another room by seeing through its eyes.',
      },
    },
  ],
  [
    'silent-majority-kurapika-1-operator-operator',
    {
      subtitle: { fr: 'Cours de Nen', en: 'Nen class' },
      lead: {
        fr: 'OneEyedKing envisage que Kurapika contrôle la poupée, puis écarte cette piste.',
        en: 'OneEyedKing considers Kurapika as the doll’s operator, then rules him out.',
      },
    },
  ],
  [
    'bw-001-1-claim-knowledge',
    {
      subtitle: { fr: 'Surprise feinte', en: 'Feigned surprise' },
      lead: {
        fr: 'Shedule parle aussitôt de « bête de Nen ». Il connaîtrait déjà le Nen.',
        en: 'Shedule immediately says “Nen beast”, suggesting he already knows Nen.',
      },
    },
  ],
  [
    'bw-005-1-claim-access',
    {
      subtitle: { fr: 'Accès aux victimes', en: 'Access to the victims' },
      lead: {
        fr: 'Ses affectations auraient permis à Belerainte d’approcher les deux groupes de victimes.',
        en: 'Belerainte’s assignments may have put him within reach of both groups of victims.',
      },
    },
  ],
  [
    'bw-007-1-claim-voice',
    {
      subtitle: { fr: 'Voix intérieure', en: 'Inner voice' },
      lead: {
        fr: 'Les moqueries de Slakka sur Muhan rappellent le monologue intérieur du responsable.',
        en: 'The way Slakka mocks Muhan echoes the operator’s inner voice.',
      },
    },
  ],
])

function opening(text: string, locale: keyof Copy) {
  if (text.length <= 110) return text
  const sentences = new Intl.Segmenter(locale, { granularity: 'sentence' }).segment(text)
  const first = sentences.containing(0)?.segment.trim()
  return first && first.length >= 35 ? first : text
}

export function arenaBrief(point: string | undefined, summary: Copy): Brief {
  const match = point && captions.get(point)
  if (match) return match
  return { lead: { fr: opening(summary.fr, 'fr'), en: opening(summary.en, 'en') } }
}
