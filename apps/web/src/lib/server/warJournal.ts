import { storylines, type Storyline } from '$lib/reading/storylines'
import type { WindowFilters } from './warPeople'

type Step = { href: string; number: number; title: string; recap: string }
type Copy = { fr: string; en: string }
type Edition = {
  heading?: Copy
  summary?: Copy
  first?: number
  reference?: Copy
  topic?: Copy
  actor?: string
  person?: Copy
  role?: Copy
  place?: Copy
  brief?: Copy
}
const room1014 = {
  topic: { fr: 'Chambre 1014', en: 'Room 1014' },
  person: { fr: 'Kurapika', en: 'Kurapika' },
  actor: 'kurapika',
  role: { fr: 'Garde du corps de Woble', en: 'Woble’s bodyguard' },
  place: { fr: 'Pont 1 · Chambre 1014', en: 'Tier 1 · Room 1014' },
}
const borksen = { actor: 'borksen', person: { fr: 'Borksen', en: 'Borksen' } }
const hideout = { fr: 'Repaire des Heil-Ly', en: 'Heil-Ly hideout' }

// Keep editorial copy on the server. Select it only after the spoiler and date filters.
const editions: Record<string, Edition> = {
  '/events/ch-412-kurapika-postpones-the-second-nen-class': {
    ...room1014,
    first: 411,
    heading: { fr: 'Kurapika reporte le cours de Nen', en: 'Kurapika postpones the Nen class' },
    summary: {
      fr: 'Les gardes des autres princes protestent quand Kurapika leur annonce que Woble ne remplit pas les conditions du rituel de succession. Il leur laisse jusqu’à 10 heures pour décider s’ils veulent poursuivre le cours.',
      en: 'The other princes’ guards protest when Kurapika tells them Woble does not qualify for the succession ritual. He gives them until 10 a.m. to decide whether to continue their training.',
    },
  },
  '/events/ch-411-kurapika-opens-the-second-nen-class': {
    ...room1014,
    heading: {
      fr: 'Kurapika remet en cause la participation de Woble',
      en: 'Kurapika questions Woble’s eligibility',
    },
    reference: { fr: 'Woble et le rituel', en: 'Woble and the ritual' },
  },
  '/events/ch-410-borksen-accepts-morena-s-offer': {
    ...borksen,
    heading: { fr: 'Borksen rejoint les Heil-Ly', en: 'Borksen joins the Heil-Ly' },
    summary: {
      fr: 'En trichant au jeu de Morena, Borksen déclenche un pouvoir de Manipulation. Il ne lui reste que deux cartes, « Oui » et « Non ». Elle choisit « Oui ».',
      en: 'By cheating at Morena’s game, Borksen triggers a Manipulation ability. Only two cards remain, “Yes” and “No”. She chooses “Yes”.',
    },
    topic: { fr: 'Les Heil-Ly', en: 'The Heil-Ly' },
    role: { fr: 'Partenaire de jeu de Morena', en: 'Morena’s opponent' },
    place: hideout,
  },
  '/events/ch-410-three-soldiers-vanish-in-room-3101': {
    heading: {
      fr: 'Trois soldats disparaissent dans la chambre 3101',
      en: 'Three soldiers vanish in Room 3101',
    },
    topic: { fr: 'Chambre 3101', en: 'Room 3101' },
    person: { fr: 'L’armée de Kakin', en: 'Kakin’s army' },
    role: { fr: 'Trois soldats portés disparus', en: 'Three soldiers missing' },
    place: { fr: 'Pont 3 · Chambre 3101', en: 'Tier 3 · Room 3101' },
    brief: {
      fr: 'La disparition de trois soldats entraîne l’armée dans la guerre des mafias.',
      en: 'The disappearance of three soldiers draws the army into the mafia war.',
    },
  },
  '/events/ch-409-borksen-fulfills-a-condition-of-contagion': {
    ...borksen,
    role: { fr: 'Une carte de réponse', en: 'An answer card' },
    place: { fr: 'Entre les ponts 2 et 3', en: 'Between tiers 2 and 3' },
    reference: { fr: 'Une carte en échange', en: 'A card in exchange' },
  },
  '/events/ch-408-morena-reveals-her-goal-and-origins': {
    heading: { fr: 'Morena explique le pouvoir de Contagion', en: 'Morena explains Contagion' },
    actor: 'morena-prudo',
    person: { fr: 'Morena Prudo', en: 'Morena Prudo' },
    role: { fr: 'Cheffe des Heil-Ly', en: 'Leader of the Heil-Ly' },
    place: hideout,
    reference: { fr: 'Contagion', en: 'Contagion' },
  },
  '/events/ch-407-morena-begins-her-negotiation-game-with-borksen': {
    ...borksen,
    heading: { fr: 'Morena propose une partie à Borksen', en: 'Morena invites Borksen to play' },
    role: { fr: 'Recrue convoitée par les Heil-Ly', en: 'Potential Heil-Ly recruit' },
    place: { fr: 'Repaire de Morena', en: 'Morena’s hideout' },
    reference: { fr: 'L’offre de Morena', en: 'Morena’s offer' },
  },
  '/events/ch-406-the-spiders-find-the-waste-route-between-the-tiers': {
    heading: {
      fr: 'Nobunaga découvre la filière des déchets',
      en: 'Nobunaga uncovers the waste route',
    },
    person: { fr: 'Nobunaga et Tajao', en: 'Nobunaga and Tajao' },
    topic: { fr: 'Ponts 4 et 5', en: 'Tiers 4 and 5' },
    reference: { fr: 'La filière des déchets', en: 'The waste route' },
  },
  '/events/ch-405-dogman-abducts-borksen': {
    person: { fr: 'Dogman et Sodom', en: 'Dogman and Sodom' },
    topic: { fr: 'Cortège de Halkenburg', en: 'Halkenburg’s procession' },
    role: { fr: 'Membres des Heil-Ly', en: 'Heil-Ly members' },
  },
}

export function journalEntry(step: Step, story: Storyline, { locale, since }: WindowFilters) {
  const edition = editions[step.href] ?? {}
  const first = edition.first ?? step.number
  const text = (copy?: Copy, fallback = '') => copy?.[locale] ?? fallback
  return {
    heading: text(edition.heading, step.title),
    first: Math.max(since, first),
    summary: since > first ? step.recap : text(edition.summary, step.recap),
    topic: text(edition.topic, storylines[story][locale]),
    reference: text(edition.reference, step.title),
    person: text(edition.person),
    actor: edition.actor,
    role: text(edition.role),
    place: text(edition.place),
    brief: text(edition.brief),
  }
}
