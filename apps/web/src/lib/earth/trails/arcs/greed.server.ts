import { arc, guide, point } from '../define.server'
export const arc224 = arc(
  'arc-greed',
  ['Greed Island', 'Greed Island'],
  [
    guide(
      point(152, 126, 'stop'),
      'Start outside the game at Battera’s castle.',
      'Commence hors du jeu au château de Battera.',
    ),
    guide(
      point(67, 185, 'stop'),
      'Enter the island through its starting point.',
      'Entre sur l’île par la zone de départ.',
    ),
    guide(
      point(68, 185, 'stop'),
      'Find Antokiba, the first urban stop.',
      'Repère Antokiba, première étape urbaine.',
    ),
    guide(
      point(71, 185, 'stop'),
      'Cross the Badlands and compare Biscuit’s training route.',
      'Traverse les terres arides et compare le parcours d’entraînement de Biscuit.',
    ),
    guide(
      point(70, 185, 'stop'),
      'Locate the town associated with spell cards.',
      'Repère la ville des cartes de sorts.',
    ),
    guide(
      point(76, 185, 'stop'),
      'At Soufrabi, follow the search for the coastal card.',
      'À Soufrabi, suis la quête de la carte du littoral.',
    ),
    guide(
      point(80, 185, 'stop'),
      'Enter Limeiro and find the castle.',
      'Entre à Limeiro et retrouve le château.',
    ),
    guide(
      point(81, 185, 'stop'),
      'End the tour at the castle linked to the game’s creators.',
      'Achève la visite au château lié aux créateurs du jeu.',
    ),
  ],
)
