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
