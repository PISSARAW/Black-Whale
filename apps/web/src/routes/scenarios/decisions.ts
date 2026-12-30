import {
  directed,
  hunt,
  troupe,
  type Actor,
  type Model,
  type Row,
  type Tie,
} from '$lib/scenarios/model'

type Copy = [question: string, keep: string, cut: string, reference: string]
const decisions: Record<string, { fr: Copy; en: Copy }> = {
  [hunt]: {
    fr: [
      'Et si la Brigade cessait de traquer les Heil-Ly ?',
      'Poursuivre',
      'Se retirer',
      'Par rapport à la traque en cours',
    ],
    en: [
      'What if the Troupe stopped hunting Heil-Ly?',
      'Keep hunting',
      'Withdraw',
      'Compared with the ongoing hunt',
    ],
  },
  'xiyu-spiders-hunt': {
    fr: [
      'Et si les Xi-Yu cessaient d’aider la Brigade ?',
      'Coopérer',
      'Se retirer',
      'Par rapport à l’entraide actuelle',
    ],
    en: [
      'What if Xi-Yu stopped helping the Troupe?',
      'Cooperate',
      'Withdraw',
      'Compared with their joint effort',
    ],
  },
  'mafia-spiders-proxy-war': {
    fr: [
      'Et si les Cha-R lâchaient la Brigade ?',
      'Coopérer',
      'Se retirer',
      'Par rapport à l’accord en vigueur',
    ],
    en: [
      'What if Cha-R abandoned the Troupe?',
      'Cooperate',
      'Withdraw',
      'Compared with the current deal',
    ],
  },
  'char-heilly-war': {
    fr: [
      'Et si les Cha-R faisaient une trêve avec Morena ?',
      'Combattre',
      'Faire trêve',
      'Par rapport au conflit en cours',
    ],
    en: [
      'What if Cha-R called a truce with Morena?',
      'Fight',
      'Call a truce',
      'Compared with the ongoing conflict',
    ],
  },
  'xiyu-heilly-war': {
    fr: [
      'Et si les Xi-Yu laissaient les Heil-Ly agir ?',
      'Intervenir',
      'S’abstenir',
      'Par rapport aux recherches en cours',
    ],
    en: [
      'What if Xi-Yu let Heil-Ly carry on?',
      'Intervene',
      'Stand back',
      'Compared with the ongoing search',
    ],
  },
  'benjamin-luzurus-martial-law': {
    fr: [
      'Et si Benjamin épargnait la garde de Luzurus ?',
      'Intervenir',
      'Renoncer',
      'Par rapport à la loi martiale',
    ],
    en: [
      'What if Benjamin spared Luzurus’s guards?',
      'Intervene',
      'Stand down',
      'Compared with martial law',
    ],
  },
  'benjamin-tserriednich-rivalry': {
    fr: [
      'Et si Benjamin renonçait à éliminer Tserriednich ?',
      'Affronter',
      'Renoncer',
      'Par rapport à la rivalité actuelle',
    ],
    en: [
      'What if Benjamin spared Tserriednich?',
      'Confront',
      'Stand down',
      'Compared with their rivalry',
    ],
  },
  'tubeppa-woble-pact': {
    fr: [
      'Et si Tubeppa rompait le pacte avec Woble ?',
      'Maintenir',
      'Rompre',
      'Par rapport au pacte en vigueur',
    ],
    en: [
      'What if Tubeppa broke the pact with Woble?',
      'Keep pact',
      'Break pact',
      'Compared with the current pact',
    ],
  },
  'justice-fugetsu-protection': {
    fr: [
      'Et si la Justice laissait Fugetsu circuler librement ?',
      'Escorter',
      'Laisser faire',
      'Par rapport à l’escorte actuelle',
    ],
    en: [
      'What if the Justice Bureau let Fugetsu move freely?',
      'Escort',
      'Let her go',
      'Compared with the current escort',
    ],
  },
  'kacho-fugetsu-escape': {
    fr: [
      'Et si Kacho et Fugetsu se séparaient ?',
      'Rester liées',
      'Se séparer',
      'Par rapport à leur alliance',
    ],
    en: [
      'What if Kacho and Fugetsu parted ways?',
      'Stay together',
      'Split up',
      'Compared with their alliance',
    ],
  },
}

export function ordered(ties: Tie[]) {
  const order = Object.keys(decisions)
  return [...ties].sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id))
}

export function actorName(actor: Actor) {
  return actor.name.replace(/^Famille | Family$| Hui Guo Rou$/g, '')
}

export function relationship(t: Tie, actors: Actor[]) {
  const name = (id: string) => actorName(actors.find((a) => a.id === id)!)
  return [name(t.from), directed(t) ? '→' : '↔', name(t.to)].join(' ')
}

export function storyText(t: Tie, fr: boolean) {
  const [question, keep, cut, reference] =
    decisions[t.id]?.[fr ? 'fr' : 'en'] ??
    (fr
      ? ['Et si ce lien disparaissait ?', 'Maintenir', 'Retirer', t.label]
      : ['What if this link disappeared?', 'Keep', 'Remove', t.label])
  return { question, keep, cut, reference }
}

export function firstTie(source: string, ties: Tie[]) {
  return ties.find((t) => t.from === source) ?? ties.find((t) => t.to === source)
}

export function connected(source: string, ties: Tie[]) {
  const ids = new Set([source])
  for (const id of ids) {
    for (const t of ties) {
      if (t.from === id) ids.add(t.to)
      if (t.to === id) ids.add(t.from)
    }
  }
  return ids
}

export function signed(n: number) {
  return n > 0 ? '+' + n : n < 0 ? '−' + Math.abs(n) : '0'
}
export function tone(n: number) {
  return n > 0 ? 'gain' : n < 0 ? 'loss' : 'neutral'
}
export function interpretation(row: Row, step: number, fr: boolean) {
  const a = row.baseline[step],
    b = row.values[step]
  const lang = fr ? 0 : 1
  if (!step) return ['Avant la décision', 'Before the decision'][lang]
  if (a === b) return ['Aucun changement', 'No change'][lang]
  if (!b)
    return a < 0
      ? ['Opposition levée', 'No opposition'][lang]
      : ['Soutien perdu', 'Support lost'][lang]
  if (b < 0)
    return a < b
      ? ['Opposition réduite', 'Less opposition'][lang]
      : ['Opposition accrue', 'More opposition'][lang]
  return a < b
    ? ['Soutien renforcé', 'More support'][lang]
    : ['Soutien affaibli', 'Less support'][lang]
}

function isWithdrawal(model: Model) {
  return (
    model.omitted === hunt && model.source === troupe && model.stance > 0 && model.response === 0.5
  )
}

const readings: Record<string, [string, string]> = {
  'mafia-heilly': [
    'La Brigade se retire. Les Heil-Ly restent aux prises avec les Cha-R et les Xi-Yu.',
    'The Troupe withdraws. Heil-Ly still faces Cha-R and Xi-Yu.',
  ],
  'mafia-xiyu': [
    'Les Xi-Yu perdent une partie de l’appui de la Brigade dans la traque de Morena.',
    'Xi-Yu loses some of the Troupe’s support in the hunt for Morena.',
  ],
  'mafia-char': [
    'Les Cha-R continuent de combattre les Heil-Ly, sans la Brigade à leurs côtés.',
    'Cha-R keeps fighting Heil-Ly without the Troupe by its side.',
  ],
}

export function reading(row: Row, model: Model, fr: boolean) {
  const step = model.steps
  if (!step)
    return fr ? 'La décision n’a pas encore eu d’effet.' : 'The decision has not taken effect yet.'
  if (row.values[step] === row.baseline[step])
    return fr
      ? 'La position de ce camp est identique à la référence.'
      : 'This camp’s position matches the baseline.'
  if (isWithdrawal(model) && readings[row.id]) return readings[row.id][fr ? 0 : 1]
  return fr
    ? 'L’influence se transmet par les liens encore actifs à cette étape.'
    : 'Influence spreads through the links still active at this step.'
}
