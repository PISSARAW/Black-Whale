import { arc, guide, point } from '../define.server'
export const arc222 = arc(
  'arc-arena',
  ['Heavens Arena', 'Tour Céleste'],
  [
    guide(
      point(44, 44, 'stop'),
      'Begin at the entrance. The next steps are floors in the same tower.',
      'Commence à l’entrée. Les prochaines étapes sont des étages de la même tour.',
    ),
    guide(
      point(45, 63, 'stop'),
      'Reach floor 200 and compare Gon’s and Hisoka’s journeys.',
      'Rejoins le 200e étage et compare les parcours de Gon et Hisoka.',
    ),
    guide(
      point(46, 63, 'context'),
      'Look up to the summit to understand the vertical scale. This is a reference point.',
      'Observe le sommet pour comprendre la hauteur de la tour. C’est un repère de contexte.',
    ),
  ],
)
