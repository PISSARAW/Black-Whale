import { fieldwork } from './audit/ants.server'
import { earlier, point as p, trip } from './define.server'
export const mentors = [
  trip(
    'biscuit',
    ['Biscuit', 'Biscuit'],
    [
      p(71, 185),
      p(70, 185),
      p(76, 185),
      {
        ...p(133, 218, 'context'),
        sourceChapter: 201,
        note: [
          'The training period is associated with Doli. Exact lodging unknown.',
          'La période d’entraînement est associée à Doli. Hébergement exact inconnu.',
        ],
      },
      p(115, 366),
    ],
  ),
  trip(
    'kite',
    ['Kite', 'Kaito'],
    [earlier(p(14, 1)), ...fieldwork(), { ...p(92, 318), sourceChapter: 198 }],
  ),
  trip(
    'meruem',
    ['Meruem', 'Meruem'],
    [
      { ...p(91, 318), sourceChapter: 213 },
      { ...p(88, 318), sourceChapter: 216 },
      { ...p(98, 318), sourceChapter: 216 },
      { ...p(101, 318), sourceChapter: 246 },
      p(102, 318),
      p(98, 318),
    ],
  ),
]
