import { arc, guide, point } from '../define.server'
export const arc226 = arc(
  'arc-election',
  ['Chairman Election', 'Élection'],
  [
    guide(
      point(104, 339, 'stop'),
      'Start at Hunter headquarters and compare the candidates’ journeys.',
      'Commence au siège de l’Association et compare les parcours des candidats.',
    ),
    guide(
      point(36, 339, 'stop'),
      'Leave the election to follow Killua back to the family estate.',
      'Quitte l’élection pour suivre Kirua au domaine familial.',
    ),
    guide(
      point(43, 339, 'stop'),
      'Locate the isolation room inside the estate.',
      'Repère la chambre d’isolement dans le domaine.',
    ),
    guide(
      { ...point(107, 339), sourceChapter: 328 },
      'Follow Killua and Alluka through Parasta airport.',
      'Suis Kirua et Alluka à l’aéroport de Parasta.',
    ),
    guide(
      point(105, 339, 'stop'),
      'Return to the city where Gon is hospitalized.',
      'Retourne dans la ville où Gon est hospitalisé.',
    ),
    guide(
      point(104, 339, 'stop'),
      'Revisit headquarters as the election reaches its conclusion.',
      'Reviens au siège pour le dénouement de l’élection.',
    ),
    guide(
      { ...point(108, 339), sourceChapter: 338 },
      'End at the World Tree. Compare the journeys of Gon and Ging.',
      'Termine à l’Arbre-Monde. Compare les parcours de Gon et de Ging.',
    ),
  ],
)
