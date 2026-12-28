import { arc, guide, point } from '../define.server'
export const arc225 = arc(
  'arc-ants',
  ['Chimera Ants', 'Fourmis-Chimères'],
  [
    guide(
      point(130, 186, 'stop'),
      'Start with the Queen’s shelter and the first signs of the colony.',
      'Commence par le refuge de la reine et les premiers signes de la colonie.',
    ),
    guide(
      point(82, 188, 'stop'),
      'Switch to Kite’s fieldwork in Kakin. The marker is approximate.',
      'Rejoins la zone de recherche de Kaito à Kakin. Le repère est approximatif.',
    ),
    guide(
      point(84, 190, 'stop'),
      'Find NGL in the Mitene group of islands.',
      'Situe NGL dans l’archipel de Mitene.',
    ),
    guide(
      point(134, 201, 'context'),
      'Aguilor Café is a reference in Doli. The trial against Knuckle is not located inside it.',
      'Le café Aguilor sert de repère à Doli. Le combat contre Knuckle n’est pas localisé dans le café.',
    ),
    guide(
      { ...point(91, 318), sourceChapter: 213 },
      'Visit the royal nest and switch to Meruem’s route.',
      'Explore la fourmilière royale et retrouve le parcours de Meruem.',
    ),
    guide(
      point(60, 224),
      'Switch to the Spiders defending Meteor City.',
      'Retrouve les membres de la Brigade qui défendent Meteor City.',
    ),
    guide(
      point(162, 225),
      'Follow the group into Zazan’s stronghold.',
      'Suis le groupe dans le palais de Zazan.',
    ),
    guide(
      point(88, 318, 'stop'),
      'Cross the region to East Gorteau.',
      'Traverse la région en direction de Gorutô Est.',
    ),
    guide(
      point(99, 318, 'stop'),
      'Look at the selection square from the palace approach.',
      'Observe l’esplanade de la sélection en approchant du palais.',
    ),
    guide(
      { ...point(101, 318), sourceChapter: 246 },
      'Meruem plays Komugi before the invasion.',
      'Meruem joue contre Komugi avant l’assaut.',
    ),
    guide(
      { ...point(98, 318), sourceChapter: 264 },
      'Enter the royal complex and compare the assault routes.',
      'Entre dans le complexe royal et compare les parcours de l’assaut.',
    ),
    guide(
      { ...point(100, 318), sourceChapter: 267 },
      'The central stairs bring the groups into the same building.',
      'L’escalier central relie les secteurs du bâtiment où convergent les groupes.',
    ),
    guide(
      { ...point(102, 318), sourceChapter: 298 },
      'Follow Netero and Meruem away from the palace.',
      'Suis Netero et Meruem loin du palais.',
    ),
    guide(
      { ...point(98, 318), sourceChapter: 304 },
      'Meruem returns to the palace. The final game is not placed in the original Gungi room.',
      'Meruem revient au palais. La dernière partie n’est pas localisée dans la salle de gungi initiale.',
    ),
  ],
)
