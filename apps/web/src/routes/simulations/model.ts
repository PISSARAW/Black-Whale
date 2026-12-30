import type { PageData } from './$types'
export type Lab = PageData & {
  branch: NonNullable<PageData['branch']>
  history: NonNullable<PageData['history']>
}
export type Snapshot = Pick<Lab, 'markers' | 'effects' | 'tier'>
export type Person = Lab['people'][number]
export type Entity = Lab['branch']['snapshot']['entities'][number]
export type Marker = Lab['markers'][number]
export type Panel = 'ability' | 'move' | 'morena' | 'effects' | 'people' | 'timeline' | 'none'
export type Saved = { id: string; fork: string; expires: number; index: number; name: string }
const storageKey = 'black-whale:labo:v1'
export function savedBranches(data: PageData): Saved[] {
  try {
    const saved: Saved[] = JSON.parse(localStorage.getItem(storageKey) ?? '[]')
    return saved.filter(
      (s) => s.expires > Date.now() && data.events.some((event) => event.id === s.fork),
    )
  } catch {
    return []
  }
}
export function remember(data: Lab, name?: string) {
  const { history, branch } = data
  if (history.shared) return
  try {
    const id = branch.branch.id
    const saved: Saved[] = JSON.parse(localStorage.getItem(storageKey) ?? '[]')
    const old = saved.find((s) => s.id === id)
    const item = {
      id,
      fork: history.fork,
      expires: history.expires,
      index: history.steps.length - 1,
      name: name ?? old?.name ?? '',
    }
    localStorage.setItem(
      storageKey,
      JSON.stringify(
        [item, ...saved.filter((s) => s.id !== id && s.expires > Date.now())].slice(0, 40),
      ),
    )
  } catch {
    /* Private browsing can disable local storage. The editing URL still works. */
  }
}
export function savedName(s: Saved, fr: boolean) {
  return (
    s.name ||
    (fr ? 'Version du ' : 'Version from ') +
      new Date(s.expires - 86400000).toLocaleTimeString(fr ? 'fr-FR' : 'en-GB', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })
  )
}
const faces: Record<string, string> = {
  hisoka: 'hisoka',
  kurapika: 'kurapika',
  'prince-benjamin': 'benjamin',
  'prince-camilla': 'camilla',
  'biscuit-krueger': 'biscuit',
  'chrollo-lucilfer': 'chrollo',
  'morena-prudo': 'morena',
  'phinks-magcub': 'phinks',
  leorio: 'leorio',
  theta: 'theta',
  'prince-tserriednich': 'tserriednich',
  illumi: 'illumi',
  'prince-halkenburg': 'halkenburg',
  'hinrigh-biganduffno': 'hinrigh',
  gon: 'gon',
}
export function portrait(slug?: string) {
  const face = slug && Object.hasOwn(faces, slug) ? faces[slug] : null
  return face ? '/nen-academy/clash/' + face + '-thumb.webp' : null
}

export function describeStep(data: Lab, index: number, fr: boolean) {
  const step = data.history.steps[index]
  if (!step?.who) return word(step?.type ?? 'CANON', fr)
  const target = step.to
    ? nameOf(data, step.to)
    : data.locations.find((l) => l.id === step.place)?.name
  return [nameOf(data, step.who), target].filter(Boolean).join(' → ')
}

export function nameOf(data: Lab, ref: string | null) {
  const who = data.people.find((p) => p.id === ref || p.slug === ref)
  return (
    who?.name ??
    data.branch.snapshot.entities
      .find((e) => e.id === ref)
      ?.label.replace(/ (Body|Consciousness)$/, '') ??
    '—'
  )
}
export function actorKey(data: Lab, ref: string) {
  return data.people.find((p) => p.id === ref || p.slug === ref)?.id ?? ref
}
const labels: Record<string, [string, string]> = {
  CHARACTER: ['Personnage', 'Character'],
  BODY: ['Corps', 'Body'],
  CONSCIOUSNESS: ['Conscience', 'Consciousness'],
  OBJECT: ['Objet', 'Object'],
  LOCATION: ['Lieu', 'Location'],
  COHORT: ['Groupe', 'Group'],
  NEN_ENTITY: ['Entité de Nen', 'Nen entity'],
  AURA_ENTITY: ['Aura', 'Aura'],
  ELASTIC_BINDING: ['Liaison élastique', 'Elastic binding'],
  ADHESIVE_BINDING: ['Adhérence', 'Adhesion'],
  CONTROL_LINK: ['Manipulation', 'Control link'],
  PERCEPTION_MASK: ['Dissimulation', 'Concealment'],
  PORTAL: ['Portail', 'Portal'],
  CURSE: ['Malédiction', 'Curse'],
  AURA_MODIFIER: ['Modification d’aura', 'Aura change'],
  ABILITY_GRANT: ['Capacité accordée', 'Ability grant'],
  CONSTRAINT: ['Contrainte', 'Constraint'],
  CUSTOM: ['Effet de Nen', 'Nen effect'],
  ACTIVE: ['Actif', 'Active'],
  ENDED: ['Terminé', 'Ended'],
  DORMANT: ['En veille', 'Dormant'],
  TRIGGERED: ['Déclenché', 'Triggered'],
  CANON: ['Point de départ', 'Starting point'],
  ENTITY_MOVED: ['Déplacement', 'Move'],
  EFFECT_CREATED: ['Effet créé', 'New effect'],
  EFFECT_ENDED: ['Fin de l’effet', 'Effect ended'],
  EFFECT_STATE_CHANGED: ['Changement d’état', 'State changed'],
  EFFECT_ATTRIBUTE_CHANGED: ['Effet modifié', 'Effect changed'],
  KNOWLEDGE_GRANTED: ['Information acquise', 'Knowledge acquired'],
  'Actor can use Nen': ['Le personnage maîtrise le Nen', 'Actor can use Nen'],
  'Actor is conscious': ['Le personnage est conscient', 'Actor is conscious'],
}
export function word(key: string, fr: boolean) {
  return (
    labels[key]?.[fr ? 0 : 1] ??
    (/^[A-Z_]+$/.test(key) ? key[0] + key.slice(1).toLowerCase().replaceAll('_', ' ') : key)
  )
}
export function searchKey(s: string) {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}
export function pointFor(view: Snapshot, id: string) {
  return view.markers.find((m) => m.id === id) ?? view.markers.find((m) => m.owner === id)
}
export function deckName(slug: string, fr: boolean) {
  if (slug === 'overview') return fr ? 'Navire' : 'Ship'
  return (fr ? 'Pont ' : 'Deck ') + slug.replace('tier-', '').replace('-', '').toUpperCase()
}
export const decks = [
  'overview',
  'tier-1',
  'tier-1-b',
  'tier-1-c',
  'tier-2',
  'tier-3',
  'tier-3-b',
  'tier-3-c',
  'tier-4',
  'tier-4-b',
  'tier-5',
  'tier-5-b',
]
export function gallery(data: PageData, fr: boolean) {
  const chapters = data.events.map((e) => e.chapter.number)
  const max = Math.max(...chapters)
  const tr = (french: string, english: string) => (fr ? french : english)
  const options = [
    {
      title: tr('Hisoka contre la Brigade', 'Hisoka vs the Troupe'),
      text: tr(
        'Et si Hisoka tendait un piège à Chrollo dans le réfectoire ?',
        'What if Hisoka laid a trap for Chrollo in the dining hall?',
      ),
      image: 'central-dining-hall-troupe',
      pose: 'hisoka-gum',
      ability: 'bungee-gum',
      target: 'chrollo-lucilfer',
      min: 377,
      deck: 'tier-5',
      panel: 'ability',
    },
    {
      title: tr('Protéger Woble', 'Protect Woble'),
      text: tr('Et si Kurapika quittait la suite 1014 ?', 'What if Kurapika left suite 1014?'),
      image: 'woble-wide',
      pose: 'kurapika-chain',
      ability: 'emperor-time',
      target: 'prince-woble',
      min: 359,
      deck: 'tier-1',
      panel: 'move',
    },
    {
      title: tr('Le jeu de Morena', 'Morena’s game'),
      text: tr(
        'Et si Morena proposait la partie à Hinrigh ?',
        'What if Morena offered Hinrigh a seat at the table?',
      ),
      image: 'heilly-table',
      pose: '',
      ability: 'contagion',
      target: 'hinrigh-biganduffno',
      min: 407,
      deck: 'tier-2',
      panel: 'morena',
    },
    {
      title: tr('Guerre de succession', 'Succession War'),
      text: tr(
        'Et si Benjamin se rapprochait de Camilla ?',
        'What if Benjamin moved closer to Camilla?',
      ),
      image: 'benjamin-living-guards',
      pose: 'benjamin-ten',
      ability: 'benjamin-baton',
      target: 'prince-camilla',
      min: 363,
      deck: 'tier-1',
      panel: 'move',
    },
    {
      title: tr('Incident sur le pont 3', 'Incident on deck 3'),
      text: tr(
        'Et si Phinks retrouvait Hisoka avant les autres ?',
        'What if Phinks found Hisoka first?',
      ),
      image: 'standard-three',
      pose: 'phinks-punch',
      ability: 'ripper-cyclotron',
      target: 'hisoka',
      min: 377,
      deck: 'tier-3-c',
      panel: 'ability',
    },
  ]
  const visible = options.filter(
    (o) =>
      max >= o.min &&
      data.people.some((p) => p.slug === o.target) &&
      data.abilities.some((a) => a.id === o.ability && a.owner),
  )
  return [
    ...visible,
    {
      title: tr('Scène libre', 'Free scene'),
      text: tr(
        'Choisis un instant du voyage et place les passagers à bord.',
        'Choose a moment in the voyage and place the passengers on board.',
      ),
      image: 'first-class',
      pose: '',
      ability: data.selection.abilityId,
      target: '',
      min: 0,
      deck: 'overview',
      panel: 'ability',
    },
  ]
}
