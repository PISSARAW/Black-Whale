import { undecided, type ReadingIndex } from './model'

export const other: ReadingIndex = {
  'beyond-no-royal-child-1-fourth-prince': [
    undecided(
      [401],
      'Longhi ne désigne pas le quatrième prince. Son silence ne permet pas non plus d’exclure cette paternité.',
      'Longhi does not identify the fourth prince. Her silence cannot exclude that paternity either.',
    ).withObjection(
      'Un enfant dissimulé échapperait justement à une généalogie publique. Le silence sur le quatrième prince n’exclut donc rien.',
      'A concealed child would escape a public genealogy. Silence about the fourth prince excludes nothing.',
    ),
  ],
  'beyond-no-royal-child-1-all-princes': [
    undecided(
      [401],
      'Le soupçon de Longhi reste une déduction. Ni un enfant royal identifié ni quatorze exclusions ne sont établis.',
      'Longhi’s suspicion remains an inference. Neither an identified royal child nor fourteen exclusions are established.',
    ).withObjection(
      'Un seul prince issu de Beyond suffirait à invalider cette négation, même si Longhi se trompe sur le candidat qu’elle soupçonne.',
      'One prince descended directly from Beyond would defeat the universal negative even if Longhi suspects the wrong candidate.',
    ),
  ],
  'silent-majority-kurapika-1-operator-operator': [
    undecided(
      [369, 370],
      'Kurapika dirige le cours mais aucun ordre à la poupée ne lui est attribué.',
      'Kurapika leads class but no order to the doll is traced to him.',
    ).withObjection(
      'Provoquer une enquête au milieu de son propre cours compromet la protection que Kurapika cherche à organiser.',
      'Triggering an investigation during his own class undermines the protection Kurapika is organizing.',
    ),
  ],
  'silent-majority-kurapika-1-operator-guard': [
    undecided(
      [369, 370],
      'Satobi assiste au cours. Aucune commande ne relie le garde de Luzurus aux serpents.',
      'Satobi attends class. No command connects Luzurus’s guard to the snakes.',
    ).withObjection(
      'Le calme d’un garde entraîné peut traduire la discipline plutôt que la maîtrise de l’attaque.',
      'A trained guard’s composure could reflect discipline rather than control of the attack.',
    ),
  ],
  'silent-majority-kurapika-1-operator-range': [
    undecided(
      [369, 370],
      'Loberry voit la poupée et Barrigen subit l’attaque. Un cas ne suffit pas à localiser le centre du rayon.',
      'Loberry sees the doll and Barrigen suffers the attack. One case cannot locate the radius center.',
    ).withObjection(
      'Le rayon pourrait être centré sur l’utilisateur, la poupée servant uniquement à détourner les regards.',
      'Range might be centered on the user while the doll merely distracts observers.',
    ),
  ],
}
