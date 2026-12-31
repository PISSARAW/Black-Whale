import { archive } from './audit/archive.server'
import { beyondHistory, expeditions } from './clues/expeditions.server'
import { islandHistory } from './clues/family.server'
import { point as p, trip, event } from './define.server'
const lake = p(109, 344, 'context'),
  gate = p(121, 344, 'planned')
const announcement = event(
  p(8, 346, 'context'),
  'ch-340-kakin-announces-the-dark-continent-expedition',
)
export const association = [
  trip(
    'ging',
    ['Ging', 'Ging'],
    [
      ...islandHistory,
      { ...p(104, 339), sourceChapter: 319 },
      { ...p(108, 339), sourceChapter: 338 },
      lake,
      gate,
    ],
  ),
  trip(
    'pariston',
    ['Pariston', 'Pariston'],
    [{ ...p(104, 339), sourceChapter: 319 }, lake, p(121, 347, 'planned')],
  ),
  trip(
    'beyond',
    ['Beyond Netero', 'Beyond Netero'],
    [
      beyondHistory,
      announcement,
      archive(104, 'ch-341-beyond-surrenders-to-the-zodiacs', {
        en: 'Beyond surrenders to the Zodiacs. Headquarters is a reference, not a confirmed cell.',
        fr: 'Beyond se rend aux Zodiaques. Le siège sert de repère, le lieu de détention reste inconnu.',
        kind: 'context',
      }),
      event(p(115, 412), 'ch-412-beyond-meets-judge-cleapatro'),
      p(110, 412, 'planned'),
    ],
  ),
  trip(
    'netero',
    ['Isaac Netero', 'Isaac Netero'],
    [
      p(31, 39),
      p(84, 318),
      { ...p(98, 318), sourceChapter: 268 },
      { ...p(102, 318), sourceChapter: 298 },
      ...expeditions,
    ],
  ),
]
