import { initial, type Profile, type Step } from './model'
export const limits = {
  pool: 10000,
  output: 500,
  range: 100,
  seconds: 90,
  targets: 10,
  attack: 100,
}
export type Stats = Record<keyof typeof limits, number>
export const arenaIds = ['ryu', 'in-gyo', 'guard', 'ko']
export type Draft = {
  title: string
  steps: Step[]
  condition: string
  counter: string
  vow: string
  branch: number
  stats: Stats
  profile: Profile
}
export type Notebook = {
  profile: Profile
  done: number[]
  missions: number[]
  perfect: number[]
  arena: string[]
  drafts: Draft[]
}
export function emptyBook(): Notebook {
  return { profile: initial(), done: [], missions: [], perfect: [], arena: [], drafts: [] }
}
type Fields = Record<string, unknown>
function record(x: unknown): x is Fields {
  return !!x && typeof x === 'object' && !Array.isArray(x)
}
function integer(x: unknown, min: number, max: number): x is number {
  return typeof x === 'number' && Number.isInteger(x) && x >= min && x <= max
}
function line(x: unknown, max: number): x is string {
  return typeof x === 'string' && x.length <= max
}
export function validProfile(x: unknown): x is Profile {
  return (
    record(x) &&
    integer(x.native, 0, 5) &&
    integer(x.lean, -50, 50) &&
    Array.isArray(x.levels) &&
    x.levels.length === 6 &&
    x.levels.every((n) => integer(n, 0, 4))
  )
}
function validStats(x: unknown): x is Stats {
  return (
    record(x) &&
    Object.entries(limits).every(([key, max]) =>
      integer(x[key], ['range', 'attack'].includes(key) ? 0 : 1, max),
    )
  )
}
function validSteps(x: unknown): x is Step[] {
  return (
    Array.isArray(x) &&
    x.length > 0 &&
    x.length <= 10 &&
    x.every(
      (s) => record(s) && line(s.effect, 120) && integer(s.type, 0, 5) && integer(s.branch, 0, 3),
    )
  )
}
export function validDraft(x: unknown): x is Draft {
  return (
    record(x) &&
    line(x.title, 80) &&
    line(x.condition, 400) &&
    line(x.counter, 400) &&
    line(x.vow, 400) &&
    integer(x.branch, 1, 3) &&
    validSteps(x.steps) &&
    validStats(x.stats) &&
    validProfile(x.profile)
  )
}
function indices(x: unknown): x is number[] {
  return (
    Array.isArray(x) &&
    x.length <= 10 &&
    x.every((i) => integer(i, 0, 9)) &&
    new Set(x).size === x.length
  )
}
function validResults(x: Fields) {
  const { done, missions, perfect, arena } = x
  return (
    indices(done) &&
    indices(missions) &&
    indices(perfect) &&
    perfect.every((n) => missions.includes(n)) &&
    Array.isArray(arena) &&
    arena.length <= 4 &&
    new Set(arena).size === arena.length &&
    arena.every((s) => arenaIds.includes(s))
  )
}
export function validBook(x: unknown): x is Notebook {
  return (
    record(x) &&
    validProfile(x.profile) &&
    validResults(x) &&
    Array.isArray(x.drafts) &&
    x.drafts.length <= 10 &&
    x.drafts.every(validDraft) &&
    new Set(x.drafts.map((d) => d.title)).size === x.drafts.length
  )
}
export function addDraft(drafts: Draft[], draft: Draft) {
  const rest = drafts.filter((d) => d.title !== draft.title)
  return [structuredClone(draft), ...rest].slice(0, 10)
}
const union = <T>(a: T[], b: T[]) => Array.from(new Set([...a, ...b])).sort()
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)
// A stale browser must not roll back an earned mark, or overwrite drafts it hasn't edited.
export function mergeBooks(remote: Notebook, local: Notebook, base: Notebook) {
  const changed = local.drafts.filter((d) => !base.drafts.some((old) => same(d, old)))
  return {
    done: union(remote.done, local.done),
    missions: union(remote.missions, local.missions),
    perfect: union(remote.perfect, local.perfect),
    arena: union(remote.arena, local.arena),
    profile: same(local.profile, base.profile) ? remote.profile : local.profile,
    drafts: changed.reverse().reduce(addDraft, remote.drafts),
  }
}
