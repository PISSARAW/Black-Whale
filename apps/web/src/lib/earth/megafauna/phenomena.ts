import { series } from './catalogue'
import type { XY } from '../types'
import { visible } from './sources'
function feature(n: number, fr: string, en: string, at: XY, path: string) {
  return { ...series('phenomenon', 'panorama', n, [[fr, en]])[0]!, at, path }
}
const features = [
  feature(
    1,
    'Vagues déferlantes',
    'Breakers',
    [0.501, 0.43],
    'M2 32Q18 0 29 17Q18 13 22 31Q44 -4 61 16Q40 12 52 32Z',
  ),
  feature(
    2,
    'Tourbillons',
    'Whirlpools',
    [0.58, 0.31],
    'M59 13C27 -9 -20 26 25 32C59 37 63 14 33 15L23 22Q60 22 32 28C-4 28 17 2 59 13Z',
  ),
]
export function phenomena(cap: number | null) {
  return visible('panorama', cap) ? [...features].sort((a, b) => a.id.localeCompare(b.id)) : []
}
features.push(
  feature(
    3,
    'Forêt de pointes',
    'Needle field',
    [0.8, 0.24],
    'M2 34L14 3L15 34L32 6L34 34L52 2L50 34Z',
  ),
  feature(4, 'Gouffre', 'Chasm', [0.46, 0.11], 'M3 9L61 8L44 24L21 36Z'),
  feature(
    6,
    'Quatre colonnes',
    'Four columns',
    [0.25, 0.126],
    'M6 37V7H16V37ZM20 37V3H30V37ZM34 37V4H44V37ZM48 37V9H58V37Z',
  ),
  feature(7, 'Volcan', 'Volcano', [0.14, 0.185], 'M6 34L25 14H40L59 34ZM32 12Q8 1 36 2L51 7Z'),
  feature(
    8,
    'Cratère',
    'Crater',
    [0.704, 0.148],
    'M3 19Q30 -1 61 19Q34 43 3 19ZM16 19Q30 11 48 19Q31 28 16 19Z',
  ),
  feature(11, 'Faille', 'Fault', [0.91, 0.37], 'M4 13L31 8L27 19L62 13L23 33L17 23Z'),
  feature(12, 'Orage', 'Storm', [0.703, 0.067], 'M29 2H50L33 17H47L15 39L25 22H13Z'),
  feature(
    14,
    'Constructions possibles',
    'Possible structures',
    [0.212, 0.19],
    'M5 34V15H20V6H38V20H56V34Z',
  ),
)
features.push(
  feature(
    5,
    'Arbre-Monde',
    'World Tree',
    [0.51, 0.055],
    'M22 39L28 17Q-4 19 9 9L34 1L58 7Q66 20 37 17L45 39Z',
  ),
  feature(
    9,
    'Champignons',
    'Mushrooms',
    [0.162, 0.24],
    'M5 21Q19 -12 32 21H22V37H15V21ZM33 17Q46 -9 61 17H51V30H43V17Z',
  ),
  feature(
    10,
    'Œufs possibles',
    'Possible eggs',
    [0.495, 0.154],
    'M9 29Q15 -11 29 23Q30 39 9 29ZM34 29Q39 0 54 24Q52 39 34 29Z',
  ),
  feature(
    13,
    'Palmeraie',
    'Palm grove',
    [0.294, 0.211],
    'M28 37L32 16L4 23L23 10L11 3L32 8L48 1L42 11L61 20L37 16L36 37Z',
  ),
)
