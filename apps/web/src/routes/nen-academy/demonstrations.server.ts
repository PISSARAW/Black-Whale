import { fighterDefinition } from '@black-whale/clash/roster'
import { fighterNenCategory } from '@black-whale/clash/auraColours'
import type { FighterId } from '@black-whale/clash/types'
import { names } from './model'

type Detail = [string, string, string, string, string]
const ten: Detail = [
  'ten',
  'Ten',
  'Ten',
  'L’aura reste au contact de la peau.',
  'Aura stays close to the skin.',
]
const zetsu: Detail = [
  'zetsu',
  'Zetsu',
  'Zetsu',
  'Les pores se ferment. La protection disparaît.',
  'The nodes close. The protective layer vanishes.',
]
const ren: Detail = [
  'ren',
  'Ren',
  'Ren',
  'Le débit augmente. La réserve se vide plus vite.',
  'Output rises. Reserves drain faster.',
]
const en: Detail = [
  'en',
  'En',
  'En',
  'Un pas dans le cercle suffit à trahir une présence.',
  'A foot inside the circle betrays an intruder.',
]
const drills: Detail[][] = [
  [zetsu, ten, ren],
  [
    ten,
    zetsu,
    ren,
    [
      'gum',
      'Hatsu',
      'Hatsu',
      'Bungee Gum colle à la cible et s’étire.',
      'Bungee Gum sticks to a target and stretches.',
    ],
  ],
  [
    ['gyo', 'Gyo', 'Gyo', 'L’aura se concentre dans les yeux.', 'Aura gathers around the eyes.'],
    en,
    [
      'ko',
      'Ko',
      'Ko',
      'Le poing reçoit toute l’aura. Le corps reste à découvert.',
      'The fist gets all the aura. The body is left exposed.',
    ],
  ],
  [],
  [
    [
      'guard',
      'Entraînement',
      'Practice',
      'Répète la garde avant de porter le coup.',
      'Practise guarding before striking.',
    ],
    [
      'punch',
      'Maîtrise',
      'Proficiency',
      'Peux-tu garder la même précision en mouvement ?',
      'Can you keep the same accuracy while moving?',
    ],
  ],
  [
    [
      'chain',
      'Condition',
      'Condition',
      'Chain Jail ne peut viser qu’un membre de la Brigade.',
      'Chain Jail may only target a Troupe member.',
    ],
    [
      'vow',
      'Serment',
      'Vow',
      'Judgment Chain lie le cœur de Kurapika à son serment.',
      'Judgment Chain binds Kurapika’s heart to his vow.',
    ],
  ],
  [
    [
      'rock',
      'Pierre',
      'Rock',
      'Le poing renforcé porte au corps à corps.',
      'The enhanced fist strikes at close range.',
    ],
    [
      'paper',
      'Feuille',
      'Paper',
      'La boule d’aura quitte la main et atteint la cible éloignée.',
      'The aura ball leaves the hand to reach a distant target.',
    ],
    [
      'scissors',
      'Ciseaux',
      'Scissors',
      'L’aura forme une lame au bout des doigts.',
      'Aura forms a blade at the fingertips.',
    ],
  ],
  [],
  [
    [
      'ten',
      'Témoin',
      'Witness',
      'La silhouette a disparu au bout du couloir.',
      'The figure vanished at the end of the hall.',
    ],
    [
      'en',
      'Vérification',
      'Test',
      'Étends En pour sonder le couloir hors de ta vue.',
      'Extend En to search the corridor beyond your line of sight.',
    ],
  ],
  [],
]

const presenters: FighterId[][] = [
  ['gon', 'kurapika', 'hisoka', 'biscuit'],
  ['hisoka'],
  ['biscuit', 'kurapika'],
  [],
  ['phinks'],
  ['kurapika'],
  ['gon'],
  [],
  ['theta', 'kurapika'],
  [],
]
const examples: Partial<Record<number, [FighterId, Detail][]>> = {
  3: [
    [
      'chrollo',
      [
        'ten',
        '',
        '',
        'Chrollo vole une capacité et la conserve dans son livre.',
        'Chrollo steals an ability and keeps it in his book.',
      ],
    ],
    [
      'gon',
      [
        'ten',
        '',
        '',
        'Gon renforce son poing pour frapper.',
        'Gon strengthens his fist to strike.',
      ],
    ],
    [
      'hisoka',
      [
        'ten',
        '',
        '',
        'Hisoka rend son aura élastique et collante.',
        'Hisoka makes his aura elastic and sticky.',
      ],
    ],
    [
      'kurapika',
      [
        'ten',
        '',
        '',
        'Kurapika donne une forme physique à ses chaînes.',
        'Kurapika gives his chains physical form.',
      ],
    ],
    [
      'illumi',
      [
        'ten',
        '',
        '',
        'Illumi dirige les mouvements de ses cibles.',
        'Illumi controls his targets’ movements.',
      ],
    ],
    [
      'leorio',
      [
        'ten',
        '',
        '',
        'Leorio projette un coup à distance.',
        'Leorio projects a punch at a distance.',
      ],
    ],
  ],
  7: [
    [
      'benjamin',
      [
        'ten',
        'Hôte',
        'Host',
        'La bête gardienne puise son aura chez le prince.',
        'The Guardian Spirit Beast draws aura from its prince.',
      ],
    ],
    [
      'halkenburg',
      [
        'ren',
        'Collectif',
        'Collective',
        'Les partisans réunissent leur aura autour du prince.',
        'Supporters pool their aura around the prince.',
      ],
    ],
    [
      'camilla',
      [
        'ten',
        'Après la mort',
        'After death',
        'La mort de Camilla déclenche sa capacité.',
        'Camilla’s death triggers her ability.',
      ],
    ],
  ],
  9: [
    [
      'hisoka',
      [
        'guard',
        'Double',
        'Double',
        'Face à Hisoka, Kastro doit créer et diriger sa copie.',
        'Facing Hisoka, Kastro must create and control his copy.',
      ],
    ],
    [
      'gon',
      [
        'rock',
        'Jajanken',
        'Jajanken',
        'Après la charge, Gon choisit un seul coup.',
        'After charging, Gon chooses a single attack.',
      ],
    ],
  ],
}
const anonymous: Record<number, Detail[]> = {
  3: [
    [
      'native',
      'Affinité',
      'Affinity',
      'La divination de l’eau révèle le type naturel.',
      'Water divination reveals the natural type.',
    ],
    [
      'practice',
      'Capacité',
      'Ability',
      'Une capacité peut combiner plusieurs catégories.',
      'An ability may combine several categories.',
    ],
  ],
  7: [
    [
      'host',
      'Hôte',
      'Host',
      'Le parasite puise son aura chez un hôte.',
      'A parasite draws aura from its host.',
    ],
    [
      'group',
      'Collectif',
      'Collective',
      'Plusieurs personnes apportent leur aura.',
      'Several people contribute aura.',
    ],
  ],
  9: [
    [
      'conjure',
      'Matérialiser',
      'Conjure',
      'Kastro crée une copie de son corps.',
      'Kastro creates a copy of his body.',
    ],
    [
      'control',
      'Manipuler',
      'Manipulate',
      'Il doit ensuite diriger ses gestes.',
      'He must then control its movements.',
    ],
  ],
}
const thresholds: Partial<Record<FighterId, number>> = {
  benjamin: 360,
  halkenburg: 386,
  camilla: 373,
}
const types = ['enhancer', 'transmuter', 'conjurer', 'specialist', 'manipulator', 'emitter']
const file = (id: FighterId, pose = 'thumb') => '/nen-academy/clash/' + id + '-' + pose + '.webp'

export function demonstrations(visible: readonly FighterId[] | null, cap: number, fr: boolean) {
  // Gon belongs to the island duel, outside the main Clash roster.
  const allowed = (id: FighterId) =>
    id === 'gon' ? cap >= 1 : visible === null || visible.includes(id)
  function view(id: FighterId | null, [pose, label, name, note, text]: Detail) {
    const fighter = id ? fighterDefinition(id).name : ''
    return {
      id,
      fighter,
      pose,
      src: id ? file(id, pose) : '',
      thumb: id ? file(id) : '',
      label: (fr ? label : name) || fighter,
      note: fr ? note : text,
    }
  }
  function comparison(index: number, entries: [FighterId, Detail][]) {
    const available = entries.filter(([id]) => allowed(id) && cap >= (thresholds[id] ?? 0))
    return available.map(([id, detail]) => {
      const option = view(id, detail)
      if (index === 3)
        option.note = names(fr)[types.indexOf(fighterNenCategory(id))] + ' · ' + option.note
      return option
    })
  }
  function groups(index: number) {
    const entries = examples[index]
    if (entries) {
      const options = comparison(index, entries)
      if (options.length && (index !== 9 || options.length === 2)) return [options]
      return [anonymous[index].map((detail) => view(null, detail))]
    }
    const ids: (FighterId | null)[] = presenters[index].filter(allowed)
    if (!ids.length) ids.push(null)
    return ids.map((id) => drills[index].map((detail) => view(id, detail)))
  }
  return {
    groups,
    field: allowed('kurapika')
      ? ['ten', 'en', 'gyo', 'ken'].map((pose) => file('kurapika', pose))
      : [],
    dojo: allowed('biscuit') ? file('biscuit', 'guard') : '',
    jajanken: allowed('gon') ? file('gon', 'rock') : '',
    portrait: (title: string) => {
      const id = portraits[title]
      if (id === 'morena') return cap >= 378 ? file(id) : ''
      return id && allowed(id) ? file(id) : ''
    },
  }
}
const portraits: Record<string, FighterId> = {
  Kakin: 'benjamin',
  'Emperor Time': 'kurapika',
  'Stealth Dolphin': 'kurapika',
  'Benjamin Baton': 'benjamin',
  Camilla: 'camilla',
  Contagion: 'morena',
  Halkenburg: 'halkenburg',
  'Parallel Future': 'tserriednich',
  Hinrigh: 'hinrigh',
  'Morena × Borksen': 'morena',
}
