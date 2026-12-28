import { earlier, point as p, trip, event } from './define.server'
const duel = event(p(45, 351), 'ch-351-hisoka-and-chrollo-begin-their-death-match')
export const rivals = [
  trip(
    'hisoka',
    ['Hisoka', 'Hisoka'],
    [
      p(25, 9),
      p(26, 9),
      p(30, 39),
      p(45, 63),
      p(47, 119),
      p(76, 185),
      duel,
      event(p(115, 405), 'ch-405-the-real-hisoka-appears-at-the-tier-1-casino'),
    ],
  ),
  trip(
    'chrollo',
    ['Chrollo', 'Chrollo'],
    [
      p(47, 119),
      p(59, 119),
      duel,
      event(p(115, 366), 'ch-366-chrollo-orders-the-hunt-for-hisoka'),
      earlier(p(60, 397)),
      earlier(p(61, 397)),
    ],
  ),
  trip(
    'illumi',
    ['Illumi', 'Irumi'],
    [
      p(30, 39),
      p(31, 39),
      p(41, 339, 'context'),
      event(p(115, 377), 'ch-377-the-phantom-troupe-divides-the-search-for-hisoka'),
    ],
  ),
]
