import type { HideoutClue, Site } from '../hideout'

export type Mode = 'board' | 'plan' | 'compare' | 'notes'
export type Point = { x: number; y: number }
export type Cast = {
  source?: { title: string; test: string; author: string; href: string }
  id: string
  name: string
  role: string
  refs: number[]
}
export type Clue = { chapter: number; title: string; detail: string; event?: string } & Pick<
  HideoutClue,
  'excludes' | 'suggests'
>
export type Theory = {
  title: string
  reasoning: string
  support: number[]
  against: number[]
  decisive?: number
  site?: Site
}
export type File = {
  key: string
  name: string
  question: string
  intro: string
  resolved: boolean
  clues: Clue[]
  people: Cast[]
  suspects: Cast[]
  room: string
  photo: string
  theories: Theory[]
  further?: string
  cutaway?: Plan
  plan: Plan
}
export type XY = [number, number]
export type Plan = {
  hull: XY[]
  doors: { at: XY; width: number }[]
  tier: string
  location: string
  outline: string
  view: string
  rooms: {
    vertices: XY[]
    path: string
    key: string
    name: string
    x: number
    y: number
    refs: number[]
  }[]
  fittings: {
    kind: string
    height: number
    x: number
    y: number
    w: number
    h: number
    angle: number
  }[]
}
export function two(n: number) {
  return String(n).padStart(2, '0')
}
export function toggle<T>(list: T[], key: T) {
  return list.includes(key) ? list.filter((k) => k !== key) : [...list, key]
}
export function assess(theory: Theory, active: number[]) {
  const has = (n: number) => active.includes(n)
  if (theory.against.some(has)) return 'excluded'
  if (theory.decisive !== undefined && has(theory.decisive)) return 'proven'
  return theory.support.some(has) ? 'supported' : 'open'
}
