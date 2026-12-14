import type { Locale } from '$lib/i18n/config'
type NetworkRelation = {
  id: string
  from: string
  to: string
  type: 'alliance' | 'conflict' | 'patronage' | 'cooperation' | 'control'
  chapter: number
  label: Record<Locale, string>
  evidence: Record<Locale, string>
}

const records: NetworkRelation[] = [
  {
    id: 'benjamin-tserriednich-rivalry',
    from: 'prince-benjamin',
    to: 'prince-tserriednich',
    type: 'conflict',
    chapter: 348,
    label: { en: 'Declared rivalry', fr: 'Rivalité déclarée' },
    evidence: {
      en: 'Benjamin tells Tserriednich that only one prince will survive and promises to eliminate him personally.',
      fr: 'Benjamin annonce à Tserriednich qu’un seul prince survivra et promet de l’éliminer lui-même.',
    },
  },
  {
    id: 'kacho-fugetsu-escape',
    from: 'prince-kacho',
    to: 'prince-fugetsu',
    type: 'alliance',
    chapter: 383,
    label: { en: 'Protective alliance', fr: 'Alliance protectrice' },
    evidence: {
      en: 'The twins attempt to escape the succession ritual together; Kacho’s post-mortem guardian then remains with Fugetsu.',
      fr: 'Les jumelles tentent de fuir le rituel ensemble. Après la mort de Kacho, sa bête gardienne reste auprès de Fugetsu.',
    },
  },
  {
    id: 'justice-fugetsu-protection',
    from: 'justice-bureau',
    to: 'prince-fugetsu',
    type: 'control',
    chapter: 380,
    label: { en: 'Protective custody', fr: 'Placement sous protection' },
    evidence: {
      en: 'After Fugetsu appears alone on Tier 3, judicial personnel escort her and control her movement between royal camps.',
      fr: 'Après l’apparition de Fugetsu seule au niveau 3, les agents judiciaires l’escortent et contrôlent ses déplacements entre les camps royaux.',
    },
  },
  {
    id: 'mafia-spiders-proxy-war',
    from: 'mafia-char',
    to: 'phantom-troupe',
    type: 'cooperation',
    chapter: 384,
    label: { en: 'Alliance of convenience', fr: 'Alliance de circonstance' },
    evidence: {
      en: 'The Cha-R leadership lets the Spiders hunt Heil-Ly while preserving the lower-tier balance.',
      fr: 'La direction des Cha-R laisse la Brigade traquer les Heil-Ly tout en préservant l’équilibre des niveaux inférieurs.',
    },
  },
  {
    id: 'xiyu-spiders-hunt',
    from: 'mafia-xiyu',
    to: 'phantom-troupe',
    type: 'cooperation',
    chapter: 399,
    label: { en: 'Joint infiltration', fr: 'Infiltration commune' },
    evidence: {
      en: 'Hinrigh and Nobunaga enter the Heil-Ly hideout together and test its spatial traps.',
      fr: 'Hinrigh et Nobunaga pénètrent ensemble dans la planque des Heil-Ly et mettent ses pièges spatiaux à l’épreuve.',
    },
  },
  {
    id: 'spiders-heilly-war',
    from: 'phantom-troupe',
    to: 'mafia-heilly',
    type: 'conflict',
    chapter: 384,
    label: { en: 'Open hunt', fr: 'Traque ouverte' },
    evidence: {
      en: 'The Troupe targets Morena’s family while Heil-Ly tries to destabilize every established power on the ship.',
      fr: 'La Brigade prend pour cible la famille de Morena, tandis que les Heil-Ly cherchent à déstabiliser les pouvoirs établis à bord.',
    },
  },
  {
    id: 'char-heilly-war',
    from: 'mafia-char',
    to: 'mafia-heilly',
    type: 'conflict',
    chapter: 384,
    label: { en: 'Mafia war', fr: 'Guerre des mafias' },
    evidence: {
      en: 'Cha-R works to contain Morena’s insurgency and protect the balance between the legitimate families.',
      fr: 'Les Cha-R tentent de contenir la rébellion de Morena et de préserver l’équilibre entre les familles reconnues.',
    },
  },
  {
    id: 'xiyu-heilly-war',
    from: 'mafia-xiyu',
    to: 'mafia-heilly',
    type: 'conflict',
    chapter: 384,
    label: { en: 'Mafia war', fr: 'Guerre des mafias' },
    evidence: {
      en: 'Xi-Yu coordinates the search for Heil-Ly’s base while keeping the Phantom Troupe under observation.',
      fr: 'Les Xi-Yu coordonnent la recherche de la base des Heil-Ly et surveillent la Brigade Fantôme.',
    },
  },
  {
    id: 'tubeppa-woble-pact',
    from: 'prince-tubeppa',
    to: 'prince-woble',
    type: 'alliance',
    chapter: 401,
    label: { en: 'Binding alliance offered', fr: 'Proposition d’alliance contraignante' },
    evidence: {
      en: 'Longhi offers Kurapika a contract linking Tubeppa’s survival strategy to Woble’s protection.',
      fr: 'Longhi propose à Kurapika un contrat qui lie la survie de Tubeppa à la protection de Woble.',
    },
  },
  {
    id: 'benjamin-luzurus-martial-law',
    from: 'prince-benjamin',
    to: 'prince-luzurus',
    type: 'control',
    chapter: 411,
    label: { en: 'Military pressure', fr: 'Pression militaire' },
    evidence: {
      en: 'Benjamin’s soldiers begin martial-law operations against Luzurus’s guard detail.',
      fr: 'Les soldats de Benjamin commencent à appliquer la loi martiale contre la garde de Luzurus.',
    },
  },
]

export function relations(locale: Locale) {
  return records.map(({ label, evidence, ...edge }) => ({
    ...edge,
    label: label[locale],
    evidence: evidence[locale],
  }))
}
