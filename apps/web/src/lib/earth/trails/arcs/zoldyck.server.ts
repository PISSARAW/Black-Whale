import { arc, guide, point } from '../define.server'
export const arc221 = arc(
  'arc-zoldyck',
  ['Zoldyck Family', 'Famille Zoldik'],
  [
    guide(
      point(36, 43, 'stop'),
      'Locate the estate on Kukuroo Mountain.',
      'Situe le domaine sur le mont Kukuru.',
    ),
    guide(
      point(38, 43, 'stop'),
      'Approach the Testing Gate from the public side.',
      'Approche la Porte des épreuves depuis l’extérieur.',
    ),
    guide(
      point(39, 43, 'stop'),
      'Follow the guarded approach inside the estate.',
      'Suis le chemin surveillé à l’intérieur du domaine.',
    ),
    guide(
      point(40, 43, 'stop'),
      'Stop where the visitors wait for Killua.',
      'Arrête-toi là où les visiteurs attendent Kirua.',
    ),
    guide(
      point(41, 43, 'context'),
      'Switch to the family’s side of the story. The visitors’ trail ends earlier.',
      'Passe du côté de la famille. Le parcours des visiteurs s’arrête plus tôt.',
    ),
  ],
)
