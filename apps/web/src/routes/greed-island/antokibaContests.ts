import type { PlayableContest } from './course'

type Contest = {
  month: string
  contest: string
  prize: string
  chapter?: 129 | 150
  playable: PlayableContest
  note?: string
}

export const contestChapters = {
  129: 'https://www.viz.com/shonenjump/hunter-x-hunter-chapter-129/chapter/10310',
  150: 'https://www.viz.com/shonenjump/hunter-x-hunter-chapter-150/chapter/10331',
}

export const antokibaContests: Contest[] = [
  {
    month: 'Janvier',
    contest: 'Tir à la corde à deux',
    prize: 'Collier du Paladin',
    chapter: 150,
    playable: 'january',
  },
  {
    month: 'Février',
    contest: 'Bataille de boules de neige ?',
    prize: 'Balance d’or',
    playable: 'february',
    note: 'Interprétation de l’anime de 2011. Le mot déchiffré, « yukigatsusen », diffère du terme japonais usuel.',
  },
  {
    month: 'Mars',
    contest: 'Concours de mangeurs de haricots ?',
    prize: 'Fortifiant capillaire du doyen',
    playable: 'march',
    note: 'La lecture de « mamehayagui » dans l’anime de 2011 reste incertaine, tout comme le type de haricots.',
  },
  {
    month: 'Avril',
    contest: 'Jeu de la boîte de conserve (kankeri)',
    prize: 'Livre de vie',
    playable: 'april',
  },
  { month: 'Mai', contest: 'Baseball', prize: 'Coussin à faveurs', playable: 'may' },
  {
    month: 'Juin',
    contest: 'Course sur échasses de bambou ?',
    prize: 'Saphir solitaire',
    playable: 'june',
    note: 'Ligne masquée par la foule au premier plan. Le quiz final en montre davantage, mais la lecture de juin reste partielle.',
  },
  {
    month: 'Juillet',
    contest: 'Casse-pastèque (suikawari)',
    prize: 'Horloge d’humeur',
    playable: 'july',
  },
  { month: 'Août', contest: 'Natation', prize: 'Télécommande capricieuse', playable: 'august' },
  {
    month: 'Septembre',
    contest: 'Pierre-feuille-ciseaux',
    prize: 'Épée de Vérité',
    chapter: 129,
    playable: 'september',
  },
  {
    month: 'Octobre',
    contest: 'Bilboquet japonais (kendama)',
    prize: 'Sauterelles de perle',
    playable: 'october',
  },
  {
    month: 'Novembre',
    contest: 'Calcul au boulier (soroban)',
    prize: 'Questionnaire universel',
    playable: 'november',
  },
  {
    month: 'Décembre',
    contest: 'Traîneau à rennes',
    prize: 'Bonbons du perroquet',
    playable: 'december',
    note: 'Ligne masquée dans le premier plan. Cette lecture vient d’une vue plus dégagée lors du quiz final.',
  },
]
