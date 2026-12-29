import type { Stop } from './stagePlaces.server'

// Keep the original three shared links for each story. Later chapters are
// independent Timeline events and must be filtered before resolving any lens.
export type Beat = {
  fr: [string, string]
  en: [string, string]
  event?: string
  stop?: Stop
  chapter?: number
  beforeReveal?: string
}

const later: Record<string, Beat[]> = {
  'nen-lessons': [
    {
      event: 'kurapika-asks-who-already-knows-nen',
      fr: [
        'Ce que cherche Furykov',
        'Furykov doit évaluer Kurapika pour Benjamin. Belerainte, lui, propose de donner un avis franc sur le cours.',
      ],
      en: [
        'What Furykov is looking for',
        'Benjamin has sent Furykov to assess Kurapika. Belerainte offers to give an honest opinion of the lesson.',
      ],
    },
  ],
  'silent-majority': [
    {
      fr: [
        'La question de Yuri',
        'Yuri demande à Loberry où est la poupée. Quand Loberry regarde à nouveau, elle ne la voit plus.',
      ],
      en: [
        'Yuri’s question',
        'Yuri asks Loberry where the doll is. By the time Loberry looks again, it has disappeared.',
      ],
    },
    {
      chapter: 371,
      event: 'kurapika-sorts-the-class-and-reads-the-beasts',
      fr: [
        'Trois groupes',
        'Kurapika reprend le cours. Il répartit les élèves en trois groupes et confie à Furykov et Belerainte le contrôle de leur aura.',
      ],
      en: [
        'Three groups',
        'Kurapika resumes the lesson. He divides the class into three groups and asks Furykov and Belerainte to check their aura flow.',
      ],
    },
    {
      chapter: 376,
      event: 'silent-majority-kills-myuhan',
      fr: [
        'La porte du salon',
        'Après la mort de Myuhan aux toilettes, Kurapika fait fermer le salon. Bill garde la porte de la chambre.',
      ],
      en: [
        'The lounge door',
        'After Myuhan dies in the bathroom, Kurapika seals the lounge. Bill guards the bedroom door.',
      ],
    },
    {
      chapter: 376,
      event: 'the-class-turns-on-kurapika-and-calls-for-the-army',
      fr: [
        'Faut-il appeler l’armée ?',
        'Les délégués réclament une preuve que le Nen existe. L’un d’eux veut faire intervenir l’armée royale.',
      ],
      en: [
        'Call the army?',
        'The delegates demand proof that Nen exists. One of them wants the Royal Army called in.',
      ],
    },
    {
      chapter: 388,
      event: 'kurapika-rapidly-awakens-the-nen-students',
      fr: [
        'La graine de Bill',
        'Bill montre comment faire germer une graine. Kurapika prête sa capacité à Yuri, qui serre le verre entre ses mains. La graine germe.',
      ],
      en: [
        'Bill’s seed',
        'Bill demonstrates how to sprout a seed. Kurapika lends Yuri the ability. She cups the glass in her hands and the seed sprouts.',
      ],
    },
  ],
  melody: [
    {
      stop: 'tunnel',
      event: 'without-you-rejoins-fugetsu-aboard-the-black-whale',
      fr: [
        'Le visage de Kacho',
        'Without You prend les traits de Kacho et rejoint Fugetsu dans le tunnel. Toutes deux regagnent une chambre du navire.',
      ],
      en: [
        'Kacho’s face',
        'Without You takes Kacho’s form and joins Fugetsu in the tunnel. Together they return to a bedroom on board.',
      ],
    },
  ],
  'heil-ly': [
    {
      stop: 'hideout',
      fr: [
        'Les marques effacées',
        'Les entailles du sabre de Nobunaga disparaissent du mur. Il reste impossible d’identifier l’utilisateur du Nen.',
      ],
      en: [
        'The vanishing cuts',
        'The marks left by Nobunaga’s sword vanish from the wall. The Nen user remains unidentified.',
      ],
    },
  ],
}

export function acts(slug: string, original: Beat[], limit = Infinity) {
  return original.concat((later[slug] ?? []).filter((b) => !b.chapter || b.chapter <= limit))
}
