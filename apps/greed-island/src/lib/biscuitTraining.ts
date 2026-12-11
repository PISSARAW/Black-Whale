import {
  createNenTechniqueState,
  transitionNen,
} from '../../../../packages/nen-engine/src/techniques'
import type { Book } from './cards/book'
import type { TourCharacterId } from './tourCharacters'

type Choice = 'feinte' | 'attaque' | 'poing' | 'garde' | 'pierre' | 'papier' | 'ciseaux'
type Beat = {
  cue: string
  duration: number
  window: readonly [number, number]
  choice?: Choice
  share?: number
}
type Lesson = {
  id: string
  site: string
  title: string
  instruction: string
  result: string
  gonOnly?: true
} & (
  | { kind: 'visit' }
  | { kind: 'capture'; creatures: readonly string[] }
  | { kind: 'read' | 'shape'; digits: readonly number[] }
  | { kind: 'timing'; control: string; action: string; beats: readonly Beat[] }
)

export const digits = [
  'abcdef',
  'bc',
  'abdeg',
  'abcdg',
  'bcfg',
  'acdfg',
  'acdefg',
  'abc',
  'abcdefg',
  'abcdfg',
]
export const choiceLabels: Record<Choice, string> = {
  feinte: 'Feinter',
  attaque: 'Attaquer avec ton partenaire',
  poing: 'Poing',
  garde: 'Tronc',
  pierre: 'Pierre',
  papier: 'Feuille',
  ciseaux: 'Ciseaux',
}

const timing = (
  cue: string,
  duration: number,
  { window, extra }: { window: Beat['window']; extra?: Pick<Beat, 'choice' | 'share'> },
): Beat => ({ cue, duration, window, ...extra })

// Manga ch. 137–146. The second Emission session comes after Soufrabi (ch. 171).
const lessons: readonly Lesson[] = [
  {
    id: 'repere-gyo',
    kind: 'capture',
    site: '16',
    title: 'Biscuit · Le leurre du Rat télécommande',
    instruction:
      'Repère la créature qui commande le leurre dans la zone rocheuse. Utilise le Gyô, puis interviens avant qu’elle ne s’échappe.',
    creatures: ['711'],
    result:
      'Tu as trouvé le Rat télécommande derrière son leurre. Rejoins Biscuit dans la cuvette de Binolt.',
  },
  {
    id: 'binolt',
    kind: 'timing',
    site: '41',
    title: 'Biscuit · L’épreuve de Binolt',
    instruction:
      'Lis les mouvements de Binolt et alterne les attaques avec ton partenaire. Agis quand le repère entre dans la zone claire.',
    control: 'Reprendre position',
    action: 'Exécuter le mouvement',
    beats: [
      timing('Il te fait face. Une feinte donnera une ouverture à ton partenaire.', 2600, {
        window: [48, 78],
        extra: { choice: 'feinte' },
      }),
      timing('Il se tourne vers ton partenaire. Profite de l’ouverture.', 2350, {
        window: [45, 72],
        extra: {
          choice: 'attaque',
        },
      }),
      timing('Les ciseaux repassent devant toi. Attire-les avant la dernière attaque.', 2200, {
        window: [52, 79],
        extra: { choice: 'feinte' },
      }),
      timing('Sa garde s’ouvre. Coordonne l’attaque finale.', 2050, {
        window: [49, 74],
        extra: {
          choice: 'attaque',
        },
      }),
    ],
    result: 'Binolt se rend. Reprends la route de Masadora avec Biscuit.',
  },
  {
    id: 'masadora',
    kind: 'visit',
    site: '51',
    title: 'Biscuit · Première arrivée à Masadora',
    instruction:
      'Retrouve Biscuit sur le parvis. Pour le retour, elle demande de traverser le relief en ligne droite, à la pelle.',
    result: 'Retourne à la paroi des galeries pour apprendre le Shû.',
  },
  {
    id: 'shu',
    kind: 'timing',
    site: '45',
    title: 'Biscuit · Le Shû et la pelle',
    instruction:
      'Étends ton aura à la pelle. Frappe dans la zone claire, quand la lame est enveloppée de manière stable.',
    control: 'Envelopper la pelle',
    action: 'Creuser',
    beats: [
      timing('Ouvre une entaille.', 2700, { window: [40, 76] }),
      timing('Élargis la galerie sans émousser la pelle.', 2450, {
        window: [44, 75],
      }),
      timing('Traverse la dernière couche de roche.', 2250, {
        window: [49, 76],
      }),
    ],
    result: 'Grâce au Shû, la pelle tient jusqu’au débouché de la galerie.',
  },
  {
    id: 'rope',
    kind: 'timing',
    site: '46',
    title: 'Biscuit · Les blocs suspendus',
    instruction:
      'Tiens le brin, puis bondis lorsque la corde cède. La zone claire indique le moment de l’esquive.',
    control: 'Prendre la corde',
    action: 'Bondir',
    beats: [
      timing('Le premier bloc tient encore.', 2800, { window: [64, 87] }),
      timing('La seconde corde cède plus tôt.', 2100, { window: [47, 74] }),
    ],
    result: 'Tu réagis au relâchement des cordes. Suis Biscuit jusqu’au parvis de Masadora.',
  },
  {
    id: 'masadora-retour',
    kind: 'visit',
    site: '51',
    title: 'Biscuit · Retour à Masadora',
    instruction:
      'Rejoins le parvis après l’exercice nocturne. Biscuit demande de retraverser la zone rocheuse pour capturer ses créatures.',
    result: 'Retourne à la zone rocheuse et utilise le Gyô pour étudier les créatures.',
  },
  {
    id: 'creatures',
    kind: 'capture',
    site: '16',
    title: 'Biscuit · Observer et capturer',
    instruction:
      'Approche les créatures de la zone rocheuse, observe chacune avec le Gyô et adapte ton action à son point faible.',
    creatures: ['527', '585', '673', '697'],
    result:
      'Tu as capturé les autres créatures de la zone rocheuse. Biscuit passe à la concentration de l’aura.',
  },
  {
    id: 'ko',
    kind: 'timing',
    site: '46',
    title: 'Biscuit · Concentrer le Kô',
    instruction:
      'Concentre la totalité de ton aura au poing. Le reste du corps devient vulnérable pendant la frappe.',
    control: 'Concentrer l’aura',
    action: 'Frapper la cible',
    beats: [
      timing('Concentre toute l’aura dans le poing, puis frappe.', 2900, {
        window: [51, 84],
        extra: {
          choice: 'poing',
          share: 100,
        },
      }),
      timing('Recommence lorsque la concentration atteint son maximum.', 2400, {
        window: [52, 80],
        extra: {
          choice: 'poing',
          share: 100,
        },
      }),
    ],
    result: 'Tu concentres ton aura en un point. Biscuit va maintenant éprouver ta garde.',
  },
  {
    id: 'ken',
    kind: 'timing',
    site: '46',
    title: 'Biscuit · Tenir le Ken',
    instruction:
      'Maintiens le Ren autour de tout le corps. Attends l’impact de Biscuit avant de verrouiller ta garde.',
    control: 'Maintenir le Ken',
    action: 'Encaisser le Kô',
    beats: [
      timing('Tiens ta garde pendant que Biscuit prépare son premier coup.', 3100, {
        window: [69, 92],
      }),
      timing('Maintiens la couverture malgré une préparation plus longue.', 4300, {
        window: [74, 94],
      }),
      timing('Reste couvert jusqu’au dernier coup.', 3500, {
        window: [71, 92],
      }),
    ],
    result:
      'Tu as maintenu le Ken sur les trois impacts. Passe aux échanges avec répartition de l’aura.',
  },
  {
    id: 'ryu',
    kind: 'timing',
    site: '46',
    title: 'Biscuit · Échanger avec le Ryû',
    instruction:
      'Déplace l’aura entre ton poing et le reste du corps selon le coup à jouer. Valide la répartition à l’ouverture.',
    control: 'Se mettre en garde',
    action: 'Jouer l’échange',
    beats: [
      timing('Attaque de base · moitié au poing, moitié au corps.', 3800, {
        window: [45, 86],
        extra: { share: 50 },
      }),
      timing('Ouverture · envoie 70 % de ton aura au poing.', 3500, {
        window: [47, 85],
        extra: { share: 70 },
      }),
      timing('Contre de Biscuit · garde 80 % sur le corps.', 3300, {
        window: [43, 82],
        extra: { share: 20 },
      }),
    ],
    result: 'Tu changes la répartition de l’aura entre l’attaque et la défense.',
  },
  {
    id: 'gyo',
    kind: 'read',
    site: '16',
    title: 'Biscuit · Lire les chiffres au Gyô',
    instruction:
      'Active le Gyô. Lis le chiffre que Biscuit forme brièvement avec son aura, puis indique ce que tu as vu.',
    digits: [4, 7, 2, 9],
    result:
      'Tu distingues les chiffres de Biscuit même quand elle les montre brièvement. Biscuit commence les exercices par type avec le Renforcement.',
  },
  {
    id: 'renforcement',
    kind: 'timing',
    site: '16',
    title: 'Biscuit · Briser les pierres',
    instruction:
      'Enveloppe la pierre tenue en main avec le Shû, puis concentre l’aura au point d’impact pour casser la pierre cible.',
    control: 'Renforcer la pierre tenue',
    action: 'Frapper la pierre cible',
    beats: [
      timing('Brise la première pierre sans casser celle que tu tiens.', 2300, {
        window: [46, 79],
      }),
      timing('Reviens à la bonne concentration avant le deuxième impact.', 2150, {
        window: [47, 78],
      }),
      timing('Termine la série sur la dernière pierre.', 2000, {
        window: [49, 78],
      }),
    ],
    result:
      'La pierre tenue résiste à chaque impact. Biscuit te fait reprendre les chiffres au Gyô entre les séries.',
  },
  {
    id: 'jajanken',
    kind: 'timing',
    site: '16',
    title: 'Biscuit · Les trois gestes du Jajanken',
    instruction:
      'Avec Gon, transforme les trois gestes en techniques de Nen. Choisis la forme adaptée, puis relâche ton aura au bon moment.',
    gonOnly: true,
    control: 'Charger le Jajanken',
    action: 'Libérer l’aura',
    beats: [
      timing('Un bloc à bout portant · concentre le Renforcement dans le poing.', 3100, {
        window: [56, 87],
        extra: {
          choice: 'pierre',
        },
      }),
      timing('Une cible éloignée · projette l’aura en Émission.', 3200, {
        window: [57, 86],
        extra: {
          choice: 'papier',
        },
      }),
      timing('Une cible à couper · donne une arête à l’aura par la Transformation.', 3200, {
        window: [58, 88],
        extra: { choice: 'ciseaux' },
      }),
    ],
    result:
      'Gon a travaillé Pierre, Feuille et Ciseaux. L’Émission nécessitera encore de la pratique.',
  },
  {
    id: 'transformation',
    kind: 'shape',
    site: '49',
    title: 'Biscuit · Donner une forme à l’aura',
    instruction:
      'Reproduis les chiffres de 0 à 9 en allumant les segments d’aura. Valide chaque forme quand elle correspond au modèle.',
    digits: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
    result: 'Tu sais donner dix formes successives à ton aura.',
  },
]

const advancedEmission: Lesson = {
  id: 'emission',
  kind: 'timing',
  site: '78',
  title: 'Biscuit · La main flottante',
  instruction:
    'Après Soufrabi, Biscuit prépare Gon à affronter Genthru. En appui sur la main, maintiens la poussée d’aura, puis stabilise la décharge.',
  gonOnly: true,
  control: 'Prendre appui',
  action: 'Stabiliser la poussée',
  beats: [
    timing('Décolle la paume du sol.', 3300, { window: [64, 89] }),
    timing('Garde l’équilibre plus longtemps pour tenir la poussée.', 4100, {
      window: [72, 93],
    }),
    timing('Relâche l’aura en une impulsion nette.', 3000, {
      window: [62, 89],
    }),
  ],
  result: 'Gon contrôle la poussée d’aura. Rejoins le terrain préparé pour Genthru.',
}

const fieldKey = (id: string) => `biscuit:${id}`
export function lessonProgress(book: Book, lesson: Lesson) {
  const count = Number(book.field.fields[fieldKey(lesson.id)] ?? 0)
  return Number.isInteger(count) && count >= 0 ? Math.min(count, lessonLength(lesson)) : 0
}

export function lessonLength(lesson: Lesson) {
  switch (lesson.kind) {
    case 'visit':
      return 1
    case 'timing':
      return lesson.beats.length
    case 'read':
    case 'shape':
      return lesson.digits.length
    case 'capture':
      return lesson.creatures.length
  }
}

function track(book: Book, character: TourCharacterId) {
  const course = lessons.filter(({ gonOnly }) => !gonOnly || character === 'gon-freecss')
  if (
    character === 'gon-freecss' &&
    (book.flags.includes('histoire:littoral') ||
      [...book.specified, ...book.free, ...book.pending].some(
        ({ id, original }) => id === '002' && original !== '1020',
      ))
  ) {
    return [...course, advancedEmission]
  }
  return course
}

export function nextBiscuitLesson(book: Book, character: TourCharacterId) {
  return track(book, character).find(
    (lesson) => lessonProgress(book, lesson) < lessonLength(lesson),
  )
}

export type BiscuitLesson = Lesson
export type TrialInput = {
  elapsed?: number
  choice?: Choice
  share?: number
  digit?: number
  segments?: string
  creature?: string
}

function validatesRyu(
  state: ReturnType<typeof createNenTechniqueState>,
  beat: Beat,
  share?: number,
) {
  return (
    share !== undefined &&
    Number.isFinite(share) &&
    share >= 0 &&
    share <= 100 &&
    Math.abs(share - (beat.share ?? 0)) <= 5 &&
    transitionNen(state, {
      type: 'RYU',
      distribution: { rightArm: share, torso: 100 - share },
    }).accepted
  )
}

function withinBeat(beat: Beat, input: TrialInput) {
  const { elapsed, choice } = input
  if (elapsed === undefined || !Number.isFinite(elapsed)) return false
  const phase = (elapsed * 100) / beat.duration
  return (
    phase >= beat.window[0] && phase <= beat.window[1] && (!beat.choice || beat.choice === choice)
  )
}

function validatesTiming(lesson: Lesson & { kind: 'timing' }, beat: Beat, input: TrialInput) {
  if (!withinBeat(beat, input)) return false
  const { share } = input
  const state = createNenTechniqueState()
  switch (lesson.id) {
    case 'shu':
      return transitionNen(state, {
        type: 'SHU',
        objectId: 'pelle',
        on: true,
      }).state.shu.includes('pelle')
    case 'renforcement': {
      const wrapped = transitionNen(state, {
        type: 'SHU',
        objectId: 'pierre',
        on: true,
      }).state
      const strike = transitionNen(wrapped, {
        type: 'KO',
        zone: 'rightArm',
      }).state
      return strike.ko === 'rightArm' && strike.shu.includes('pierre')
    }
    case 'ko':
      return share === 100 && transitionNen(state, { type: 'KO', zone: 'rightArm' }).accepted
    case 'ken':
      return transitionNen(state, { type: 'KEN', on: true }).state.ken
    case 'ryu':
      return validatesRyu(state, beat, share)
    default:
      return true
  }
}

export function playBiscuitTrial(
  book: Book,
  character: TourCharacterId,
  { site, id, ...input }: TrialInput & { site: string; id: string },
) {
  const lesson = nextBiscuitLesson(book, character)
  if (!lesson || lesson.id !== id || lesson.site !== site) return ''
  const step = lessonProgress(book, lesson)
  const success = (() => {
    switch (lesson.kind) {
      case 'visit':
        return true
      case 'timing':
        return validatesTiming(lesson, lesson.beats[step], input)
      case 'read':
        return input.digit === lesson.digits[step]
      case 'shape':
        return input.segments === digits[lesson.digits[step]]
      case 'capture':
        return input.creature === lesson.creatures[step]
    }
  })()
  if (!success) return 'Biscuit te fait reprendre cet essai.'
  book.field.fields[fieldKey(id)] = String(step + 1)
  return step + 1 === lessonLength(lesson)
    ? lesson.result
    : 'Exercice réussi. Passe à l’essai suivant.'
}
