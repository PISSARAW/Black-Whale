import { series } from './catalogue'
import type { XY } from '../types'
import { visible } from './sources'
function feature(
  n: number,
  { fr, en, at, path }: { fr: string; en: string; at: XY; path: string },
) {
  return {
    ...series({ group: 'phenomenon', plate: 'panorama', start: n, rows: [[fr, en]] })[0]!,
    at,
    path,
  }
}
const features = [
  feature(1, {
    fr: 'Vagues déferlantes',
    en: 'Breakers',
    at: [0.501, 0.43],
    path: 'M2 32Q18 0 29 17Q18 13 22 31Q44 -4 61 16Q40 12 52 32Z',
  }),
  feature(2, {
    fr: 'Tourbillons',
    en: 'Whirlpools',
    at: [0.58, 0.31],
    path: 'M59 13C27 -9 -20 26 25 32C59 37 63 14 33 15L23 22Q60 22 32 28C-4 28 17 2 59 13Z',
  }),
]
export function phenomena(cap: number | null) {
  return visible('panorama', cap) ? [...features].sort((a, b) => a.id.localeCompare(b.id)) : []
}
features.push(
  feature(3, {
    fr: 'Forêt de pointes',
    en: 'Needle field',
    at: [0.8, 0.24],
    path: 'M2 34L14 3L15 34L32 6L34 34L52 2L50 34Z',
  }),
  feature(4, { fr: 'Gouffre', en: 'Chasm', at: [0.46, 0.11], path: 'M3 9L61 8L44 24L21 36Z' }),
  feature(6, {
    fr: 'Quatre colonnes',
    en: 'Four columns',
    at: [0.25, 0.126],
    path: 'M6 37V7H16V37ZM20 37V3H30V37ZM34 37V4H44V37ZM48 37V9H58V37Z',
  }),
  feature(7, {
    fr: 'Volcan',
    en: 'Volcano',
    at: [0.14, 0.185],
    path: 'M6 34L25 14H40L59 34ZM32 12Q8 1 36 2L51 7Z',
  }),
  feature(8, {
    fr: 'Cratère',
    en: 'Crater',
    at: [0.704, 0.148],
    path: 'M3 19Q30 -1 61 19Q34 43 3 19ZM16 19Q30 11 48 19Q31 28 16 19Z',
  }),
  feature(11, {
    fr: 'Faille',
    en: 'Fault',
    at: [0.91, 0.37],
    path: 'M4 13L31 8L27 19L62 13L23 33L17 23Z',
  }),
  feature(12, {
    fr: 'Orage',
    en: 'Storm',
    at: [0.703, 0.067],
    path: 'M29 2H50L33 17H47L15 39L25 22H13Z',
  }),
  feature(14, {
    fr: 'Constructions possibles',
    en: 'Possible structures',
    at: [0.212, 0.19],
    path: 'M5 34V15H20V6H38V20H56V34Z',
  }),
)
features.push(
  feature(5, {
    fr: 'Arbre-Monde',
    en: 'World Tree',
    at: [0.51, 0.055],
    path: 'M22 39L28 17Q-4 19 9 9L34 1L58 7Q66 20 37 17L45 39Z',
  }),
  feature(9, {
    fr: 'Champignons',
    en: 'Mushrooms',
    at: [0.162, 0.24],
    path: 'M5 21Q19 -12 32 21H22V37H15V21ZM33 17Q46 -9 61 17H51V30H43V17Z',
  }),
  feature(10, {
    fr: 'Œufs possibles',
    en: 'Possible eggs',
    at: [0.495, 0.154],
    path: 'M9 29Q15 -11 29 23Q30 39 9 29ZM34 29Q39 0 54 24Q52 39 34 29Z',
  }),
  feature(13, {
    fr: 'Palmeraie',
    en: 'Palm grove',
    at: [0.294, 0.211],
    path: 'M28 37L32 16L4 23L23 10L11 3L32 8L48 1L42 11L61 20L37 16L36 37Z',
  }),
)
