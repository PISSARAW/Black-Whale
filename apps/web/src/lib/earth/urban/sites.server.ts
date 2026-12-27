import type { Atlas } from '../types'
import { divisions } from './divisions.server'
const cities = [
  [23, 6, 'Zaban'],
  [32, 148, 'Beeskafmarro'],
  [47, 71, 'Yorknew City'],
  [60, 102, 'Meteor City'],
  [65, Infinity, 'Nancha City'],
  [68, 185, 'Antokiba'],
  [69, 185, 'Rubicuta'],
  [70, 185, 'Masadora'],
  [73, 185, 'Dorias'],
  [74, 185, 'Aiai'],
  [75, 185, 'Bunzen'],
  [76, 185, 'Soufrabi'],
  [80, 185, 'Limeiro'],
  [97, 318, 'Peijin'],
  [103, 339, 'Swardani City'],
  [106, 339, 'Parasta'],
  [133, 199, 'Doli City'],
  [135, 218, 'Ininge City'],
  [136, 217, 'Pata City'],
  [137, 218, 'Quen City'],
  [138, 218, 'Quant City'],
  [139, 218, 'Setl City'],
  [143, 235, 'Luonton City'],
  [144, 243, 'Mandai City'],
  [145, 234, 'Taba City'],
  [173, Infinity, 'Shanha City'],
  [175, Infinity, 'Glam Gas Land'],
  [178, Infinity, 'Sunaka'],
] as const
function parentOf(n: number) {
  if (n === 175) return 'he-005'
  if (n >= 133 && n <= 139) return 'he-085'
  if (n >= 143 && n <= 145) return 'he-088'
  return n === 97 ? 'he-088' : n >= 68 && n <= 80 ? 'he-066' : undefined
}
export function directory(a: Atlas, cap: number) {
  const items = divisions(a, cap)
  for (const [n, gate, label] of cities) {
    if (cap < gate) continue
    const id = 'he-' + String(n).padStart(3, '0')
    const parent = parentOf(n)
    const pin = a.pins.find((p) => p.id === id)
    items.push({ id, kind: 'city', name: pin?.label ?? label, focus: pin?.id ?? parent, parent })
  }
  if (a.pins.some((p) => p.id === 'he-063'))
    items.push({ id: 'he-063', name: 'Lukso', kind: 'district', focus: 'he-063' })
  return items
}
