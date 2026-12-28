import { archive } from './audit/archive.server'
import { earlier, point as p, group, event } from './define.server'
const ocean = p(109, 344, 'context'),
  ship = event(p(115, 359), 'ch-359-ship-departs')
export const groups = [
  group(
    'troupe',
    ['Phantom Troupe', 'Brigade Fantôme'],
    [
      p(47, 119),
      p(59, 119),
      {
        ...p(60, 224),
        sourceChapter: 224,
        note: [
          'A detachment returns to Meteor City. Chrollo is not placed with it.',
          'Une partie de la Brigade revient à Meteor City. La présence de Chrollo n’est pas établie.',
        ],
      },
      { ...p(162, 224), sourceChapter: 225 },
      archive(
        115,
        'ch-371-the-phantom-troupe-subdues-the-buor-men',
        'Franklin, Phinks, Feitan and Nobunaga question the mafia.',
        'Franklin, Phinks, Feitan et Nobunaga interrogent les mafieux.',
      ),
      event(p(115, 377), 'ch-377-the-phantom-troupe-divides-the-search-for-hisoka'),
      archive(
        115,
        'ch-395-the-phantom-troupe-probes-room-3101',
        'Nobunaga, Phinks and Feitan investigate room 3101.',
        'Nobunaga, Phinks et Feitan enquêtent sur la chambre 3101.',
      ),
      earlier({ ...p(62, 397), sourceChapter: 395 }),
      earlier(
        archive(
          60,
          'ch-396-the-future-spiders-perform-in-meteor-city',
          'The children organise a screening in Meteor City.',
          'Les enfants organisent une projection à Meteor City.',
        ),
      ),
      earlier(
        archive(
          61,
          'ch-396-the-future-spiders-perform-in-meteor-city',
          'The children stage the show.',
          'Les enfants donnent leur spectacle.',
        ),
      ),
      archive(
        115,
        'ch-399-hinrigh-and-nobunaga-enter-the-heil-ly-hideout',
        'Nobunaga is sent back to room 3101.',
        'Nobunaga est renvoyé dans la chambre 3101.',
      ),
    ],
  ),
  group(
    'zoldyck',
    ['Zoldyck family', 'Famille Zoldik'],
    [p(36, 43), p(41, 43), p(47, 119), p(43, 324), p(105, 339)],
  ),
  group(
    'zodiacs',
    ['Zodiacs', 'Zodiaques'],
    [p(104, 339), p(111, 341, 'context'), ocean, ship, p(120, 359, 'planned')],
  ),
  group(
    'ants',
    ['Chimera Ants', 'Fourmis-Chimères'],
    [p(130, 186), p(84, 190), p(91, 318), p(98, 318), p(101, 318)],
  ),
  group(
    'kakin-army',
    ['Kakin army', 'Armée de Kakin'],
    [p(8, 346, 'context'), p(114, 359), ship, p(116, 366, 'context')],
  ),
  group(
    'v5',
    ['V5', 'V5'],
    [
      p(111, 342, 'context'),
      p(112, 342, 'context'),
      earlier(p(126, 344)),
      earlier(p(127, 344)),
      p(8, 346, 'context'),
    ],
  ),
  group(
    'beyond-team',
    ['Beyond’s team', 'Équipe de Beyond'],
    [p(8, 347, 'context'), p(109, 347, 'context'), p(121, 347, 'planned'), p(110, 347, 'planned')],
  ),
]
