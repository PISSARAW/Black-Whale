import { bomberCanScout, bomberStage, sideDuelProgress } from './cards/bomberStory'
import { owned, type Book } from './cards/book'
import { spells } from './cards/catalogue'
import { collectionCount } from './cards/quiz'
import { hasCleared, selectedRewards } from './cards/rewardCase'
import { forestChallengeAt, forestLead } from './cards/quests/sorenForest'
import { nextBiscuitLesson } from './biscuitTraining'
import type { TourCharacterId } from './tourCharacters'

type StoryScene = {
  site: string
  title: string
  prompt: string
  action: string
  result: string
  wrong?: [choice: string, response: string]
}

const scenes = {
  eta: {
    site: '32',
    title: 'L’accueil d’Eta',
    prompt:
      'Dis « Book » pour appeler ton classeur et « Gain » pour matérialiser une carte. Quand un objet devient une carte, tu as 60 secondes pour la ranger. Remplis les 99 poches numérotées de 001 à 099 pour déclencher la dernière épreuve.',
    action: 'Écouter les règles d’Eta',
    result:
      'Eta te laisse rejoindre la prairie de Shiso. Antokiba est la première étape du parcours.',
  },
  alliance: {
    site: '63',
    title: 'L’alliance contre Genthru',
    prompt:
      'Les équipes comparent leurs classeurs. Pour ralentir Genthru, elles cherchent une carte rare qui lui manque encore. Une piste mène aux pirates de Soufrabi.',
    action: 'Suivre la piste de la Parcelle de littoral',
    result: 'À Soufrabi, il faut rassembler quinze joueurs pour lancer l’événement des pirates.',
  },
  genthru: {
    site: '80',
    title: 'La fosse de Genthru',
    prompt:
      'Biscuit et Killua affrontent Bara et Sub à l’écart. Dans la clairière, le sol dissimule une fosse et ton groupe a préparé un gros rocher sous forme de carte.',
    action: 'Attirer Genthru sur la fosse et matérialiser le rocher',
    result:
      'Le sol cède. La matérialisation du rocher au-dessus de la fosse décide de l’affrontement. La course aux cartes continue jusqu’à la dernière épreuve.',
    wrong: [
      'Affronter Genthru loin de la fosse',
      'Genthru garde l’avantage. Ramène-le vers le terrain préparé.',
    ],
  },
} satisfies Record<string, StoryScene>

export type StorySceneId = keyof typeof scenes
export type StoryObjective = {
  title: string
  instruction: string
  site?: string
  competition?: boolean
}

const flag = (id: StorySceneId | 'sale' | 'pack' | 'littoral' | 'contest') => `histoire:${id}`

export function recordStory(book: Book, id: Parameters<typeof flag>[0]) {
  const marker = flag(id)
  if (!book.flags.includes(marker)) book.flags.push(marker)
}

function sceneDone(book: Book, id: StorySceneId) {
  return book.flags.includes(flag(id))
}

function hasEncounteredCard(book: Book, id: string) {
  return [
    ...owned(book),
    ...book.pending,
    ...book.material.filter(({ expired, used }) => !expired && !used),
  ].some((copy) => copy.id === id && copy.original !== '1020')
}

export function storyScenesAt(book: Book, site: string) {
  const ids = Object.keys(scenes) as StorySceneId[]
  return ids
    .filter((id) => scenes[id].site === site)
    .map((id) => {
      const scene: StoryScene = scenes[id]
      return { ...scene, id, done: sceneDone(book, id), available: sceneAvailable(book, id) }
    })
}

function sceneAvailable(book: Book, id: StorySceneId) {
  switch (id) {
    case 'genthru':
      return hasEncounteredCard(book, '002') || book.flags.includes(flag('littoral'))
    default:
      return true
  }
}

export function playStoryScene(
  book: Book,
  id: StorySceneId,
  { site, correct }: { site: string; correct: boolean },
) {
  const scene: StoryScene = scenes[id]
  if (scene.site !== site || sceneDone(book, id) || !sceneAvailable(book, id)) return ''
  if (id === 'genthru') return 'La confrontation se joue dans la clairière.'
  if (!correct) return (scene as StoryScene).wrong?.[1] ?? ''
  recordStory(book, id)
  return scene.result
}

function sceneObjective(id: StorySceneId, instruction: string): StoryObjective {
  return { title: scenes[id].title, instruction, site: scenes[id].site }
}

function bomberObjective(book: Book): StoryObjective | undefined {
  const phase = bomberStage(book)
  if (phase === 'alliance' || phase === 'compte')
    return {
      title: 'L’alliance de Nickes',
      instruction: 'Retourne au repaire de Nickes pour suivre le sort de son alliance.',
      site: '40',
    }
  if (phase === 'trahison' && bomberCanScout(book))
    return {
      title: 'La surveillance de Goreinu',
      instruction: 'Utilise la longue-vue au poste d’observation près de Shiso.',
      site: '77',
    }
  if (phase !== 'poursuite') return
  if (sideDuelProgress(book, '82') < 2)
    return {
      title: 'Biscuit contre Bara',
      instruction: 'Rejoins la plage de Soufrabi pour affronter Bara.',
      site: '82',
    }
  if (sideDuelProgress(book, '83') < 2)
    return {
      title: 'Killua contre Sub',
      instruction: 'Retrouve Sub au hameau sur pilotis.',
      site: '83',
    }
}

export function storyObjective(
  book: Book,
  inRoom: boolean,
  {
    worldQuiz = false,
    character = 'biscuit-krueger',
  }: { worldQuiz?: boolean; character?: TourCharacterId } = {},
): StoryObjective {
  const collected = collectionCount(book)
  const hasCoast = () => hasEncounteredCard(book, '002') || book.flags.includes(flag('littoral'))
  const coast = hasCoast()
  const rewardObjective = (): StoryObjective | undefined => {
    if (book.carry.length === 3)
      return {
        title: 'Greed Island terminé',
        instruction:
          'Elena a validé ton coffret. Tu peux matérialiser les récompenses hors de l’île.',
      }
    if (hasCleared(book))
      return selectedRewards(book).length === 3
        ? {
            title: 'Le départ avec Elena',
            instruction:
              'Présente le coffret à Elena au port pour emporter tes trois cartes hors de l’île.',
            site: '54',
          }
        : {
            title: 'Les trois récompenses',
            instruction:
              'Dans l’aile des récompenses de Limeiro, choisis trois cartes pour le coffret.',
            site: '87',
          }
    if (hasEncounteredCard(book, '110'))
      return hasEncounteredCard(book, '000')
        ? {
            title: 'La Bénédiction du souverain',
            instruction:
              'Range la carte 000 dans la dernière poche imposée. Réunis les cartes 001–099 si le quiz s’est déclenché dans le salon avant la fin de ta collecte.',
          }
        : {
            title: 'L’invitation du souverain',
            instruction:
              'Range l’invitation 110, puis présente-la au château de Limeiro. Dwun et List te remettront la carte 000.',
            site: '85',
          }
  }
  const quizObjective = (): StoryObjective | undefined => {
    if (worldQuiz || collected === 99 || book.flags.includes('quiz-vainqueur'))
      return {
        title: 'Le quiz mondial',
        instruction:
          'Ouvre Compétition dans le classeur pour répondre aux 100 questions ou récupérer ton invitation si tu as gagné.',
        competition: true,
      }
  }
  const arrivalObjective = (): StoryObjective | undefined => {
    if (!sceneDone(book, 'eta'))
      return sceneObjective('eta', 'Monte dans la tour de Shiso pour écouter Eta.')
    if (!book.flags.includes(flag('sale')) && !hasEncounteredCard(book, '1217') && !book.jenny)
      return {
        title: 'Antokiba · Le Galgaida',
        instruction:
          'Termine le plat au Caveau de Riquewihr, puis range la carte 1217 dans le classeur.',
        site: '34',
      }
    if (!book.flags.includes(flag('sale')) && !book.jenny && hasEncounteredCard(book, '1217'))
      return {
        title: 'Antokiba · Le comptoir',
        instruction:
          'Range le Galgaida dans les poches libres, puis vends-le pour financer les sorts.',
        site: '39',
      }
  }
  const trainingObjective = (): StoryObjective | undefined => {
    if (!book.flags.includes(flag('contest')) && !hasEncounteredCard(book, '083'))
      return {
        title: 'Antokiba · Le concours de septembre',
        instruction:
          'Consulte le tableau des concours et inscris-toi au tournoi de pierre-feuille-ciseaux. L’Épée de vérité est en jeu.',
        site: '33',
      }
    const bombers = bomberObjective(book)
    if (bombers) return bombers
    const training = nextBiscuitLesson(book, character)
    if (training)
      return { title: training.title, instruction: training.instruction, site: training.site }
    if (coast && !sceneDone(book, 'genthru'))
      return sceneObjective(
        'genthru',
        'Rejoins la fosse du duel afin de jouer la confrontation avec Genthru.',
      )
  }
  const collectionObjective = (): StoryObjective | undefined => {
    if (book.flags.includes('razor') && !coast)
      return {
        title: 'La Parcelle de littoral',
        instruction:
          'Depuis le phare, rejoins la grotte et attends la marée du matin pour convertir l’entrée en carte 002.',
        site: '68',
      }
    const forestSite = forestLead(book)
    if (forestSite)
      return {
        title: 'Soren et la Parcelle de forêt',
        instruction:
          forestSite === '94'
            ? 'Une rumeur dit qu’un ancien connaît la piste de la 001. Va l’écouter au village.'
            : forestChallengeAt(book, forestSite)
              ? 'Soren a suivi la même piste jusqu’au seuil. Va lui parler de la carte 001.'
              : 'À la lisière du Jardin du dieu de la montagne, retrouve l’empreinte décrite par l’ancien.',
        site: forestSite,
      }
    if (
      !book.flags.includes(flag('pack')) &&
      !spells.some(({ id }) => hasEncounteredCard(book, id))
    )
      return {
        title: 'La boutique de sorts',
        instruction:
          'Achète un premier paquet à Masadora. Un Galgaida vendu rapporte 30 000 J si tu as besoin de financer l’achat.',
        site: '50',
      }
  }
  const villageObjective = (): StoryObjective | undefined => {
    if (!hasEncounteredCard(book, '075') && !book.flags.includes('alexandrite')) {
      if (!book.flags.includes('aide-village'))
        return {
          title: 'Le hameau des villageois malades',
          instruction:
            'Apporte de l’argent et des vêtements aux villageois. Cette expédition chiffre le don à 80 000 J.',
          site: '15',
        }
      if (!book.equipped.includes('084') && !hasEncounteredCard(book, '084'))
        return {
          title: 'Le Collier du Paladin',
          instruction:
            'Le concours de janvier à Antokiba décerne le collier 084. Il peut dissiper la malédiction des villageois.',
          site: '33',
        }
      return {
        title: 'L’Alexandrite de la chance',
        instruction:
          'Reviens au hameau. Range les villageois malades sous forme de carte, matérialise et équipe le collier, puis dissipe leur malédiction.',
        site: '15',
      }
    }
  }
  const coastObjective = (): StoryObjective => {
    if (!coast && !sceneDone(book, 'alliance'))
      return sceneObjective(
        'alliance',
        'Explore l’île, gagne les concours, échange des cartes et apprends à protéger ton classeur. Une réunion des équipes se prépare près de Masadora.',
      )
    if (!coast)
      return {
        title: 'Les pirates de Soufrabi',
        instruction:
          'Rassemble quinze joueurs pour lancer les épreuves des pirates, puis bats Razor.',
        site: '67',
      }
    return {
      title: 'La dernière ligne droite',
      instruction: `${collected}/99 cartes réunies. Complète les poches 001–099 grâce aux quêtes, aux échanges et aux sorts. Le premier classeur complet déclenche le quiz${inRoom ? ' pour tout le salon' : ''}.`,
      competition: inRoom,
    }
  }
  return (
    rewardObjective() ??
    quizObjective() ??
    arrivalObjective() ??
    trainingObjective() ??
    collectionObjective() ??
    villageObjective() ??
    coastObjective()
  )
}
