import { lookout } from './passengers/spiders.server'
import { archive } from './audit/archive.server'
import { account } from './clues/reviewed.server'
import { guide, tower, earlier, point as p, trip, event } from './define.server'
const duel = event(p(45, 351), 'ch-351-hisoka-and-chrollo-begin-their-death-match')
export const rivals = [
  trip(
    'hisoka',
    ['Hisoka', 'Hisoka'],
    [
      p(25, 9),
      p(26, 9),
      p(30, 39),
      tower(
        guide(
          p(44, 47),
          'Hisoka blocks the way to floor 200.',
          'Hisoka bloque le passage au 200e étage.',
        ),
        'exam-year',
      ),
      tower(
        account(
          {
            id: 'arena-first-kastro',
            chapter: 52,
            medium: 'record',
            text: 'Hisoka vs Kastro at Heavens Arena 2 years earlier.',
          },
          'hisoka',
          44,
          [
            'First fight against Kastro, recalled before the rematch.',
            'Premier combat contre Kastro, évoqué avant la revanche.',
          ],
        ),
        'first-kastro',
      ),
      tower(guide(p(44, 52), 'Rematch against Kastro.', 'Revanche contre Kastro.'), 'exam-year'),
      tower(guide(p(45, 63), 'Fight against Gon.', 'Combat contre Gon.'), 'exam-year'),
      p(47, 119),
      p(76, 185),
      tower(duel, 'chrollo'),
      tower(
        archive(
          45,
          'ch-356-chrollo-kills-hisoka',
          'The explosions end the match.',
          'Les explosions mettent fin au combat.',
        ),
        'chrollo',
      ),
      event(p(115, 405), 'ch-405-the-real-hisoka-appears-at-the-tier-1-casino'),
      archive(
        115,
        'ch-420-tserriednich-encounters-hisoka-in-the-vip-casino',
        'Hisoka is seen in the casino. The prediction is not a second encounter.',
        'Hisoka est au casino. La prédiction ne constitue pas une deuxième rencontre.',
      ),
    ],
  ),
  trip(
    'chrollo',
    ['Chrollo', 'Chrollo'],

    [
      p(47, 119),
      p(59, 119),
      tower(duel, 'hisoka'),
      tower(
        archive(
          45,
          'ch-356-chrollo-kills-hisoka',
          'Chrollo wins the duel in the same arena.',
          'Chrollo remporte le duel dans la même arène.',
        ),
        'hisoka',
      ),
      event(p(115, 366), 'ch-366-chrollo-orders-the-hunt-for-hisoka'),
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
          'The children perform in the church.',
          'Les enfants jouent dans l’église.',
        ),
      ),
      earlier(
        archive(
          60,
          'ch-397-sarasa-s-murder-shapes-the-phantom-troupe',
          'Sarasa’s death shapes the future Troupe. The marker covers the city.',
          'La mort de Sarasa marque la future Brigade. Le repère couvre la ville.',
        ),
      ),
      archive(
        115,
        'ch-406-chrollo-searches-the-funeral-procession',
        'Chrollo searches the funeral procession on Tier 3.',
        'Chrollo explore le cortège funéraire au pont 3.',
      ),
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
      lookout,
    ],
  ),
]
