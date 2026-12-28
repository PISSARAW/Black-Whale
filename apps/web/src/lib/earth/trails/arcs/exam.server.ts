import { arc, guide, point } from '../define.server'
export const arc220 = arc(
  'arc-exam',
  ['Hunter Exam', 'Examen Hunter'],
  [
    guide(
      point(16, 1, 'stop'),
      'Start at Mito’s house. Find the harbour on Whale Island.',
      'Pars de la maison de Mito. Repère le port sur l’île de la Baleine.',
    ),
    guide(
      point(15, 1, 'stop'),
      'Leave the island with Gon. The sea crossing is schematic.',
      'Quitte l’île avec Gon. La traversée est schématique.',
    ),
    guide(
      point(19, 3, 'stop'),
      'At Dolle, switch from sea travel to the inland trail.',
      'À Dôllé, quitte la mer pour le sentier de l’intérieur.',
    ),
    guide(
      point(21, 4, 'stop'),
      'Pause at the village where the applicants face a choice.',
      'Arrête-toi au village où les candidats doivent faire un choix.',
    ),
    guide(
      point(22, 4, 'stop'),
      'The Kiriko house marks the end of the forest approach.',
      'La maison des Kiriko clôt l’approche en forêt.',
    ),
    guide(
      point(25, 7, 'stop'),
      'Enter the tunnel and follow the first phase underground.',
      'Entre dans le tunnel pour suivre la première épreuve sous terre.',
    ),
    guide(
      point(26, 9, 'stop'),
      'The tunnel opens onto the wetlands. Compare the two environments.',
      'Le tunnel débouche sur les marais. Compare les deux milieux.',
    ),
    guide(
      point(27, 12, 'stop'),
      'Find the park used for the cooking trial.',
      'Repère le parc où se déroule l’épreuve culinaire.',
    ),
    guide(
      point(29, 21, 'stop'),
      'The next challenge runs down the tower instead of across the map.',
      'Le défi suivant consiste à descendre la tour.',
    ),
    guide(
      point(30, 30, 'stop'),
      'On Zevil Island the candidates become one another’s targets.',
      'Sur l’île de Zebiru, les candidats deviennent les cibles les uns des autres.',
    ),
    guide(
      point(31, 39, 'stop'),
      'Finish at the hotel and compare the finalists’ routes.',
      'Termine à l’hôtel et compare les parcours des finalistes.',
    ),
  ],
)
