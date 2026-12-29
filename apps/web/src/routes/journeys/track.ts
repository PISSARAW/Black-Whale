import type { Filters, Journey, Stage } from './journeyReader'
import { journeyUrl } from './journeyReader'

export type Stop = { item: Journey; step: number; stage: Stage }
export const includesPerson = (stage: Stage, id?: string) => stage.people.some((p) => p.id === id)

export function tracks(items: Journey[], current: Stop, follow?: string) {
  const options = new Map(
    current.item.stages.flatMap((s) => s.people.map((p) => [p.id, p] as const)),
  )
  const all = items.includes(current.item) ? items : [current.item]
  const scenes = all.flatMap((item) => item.stages.map((stage, step) => ({ item, stage, step })))
  const choices = [...options.values()].map((person) => ({
    ...person,
    stops: scenes.filter((s) => includesPerson(s.stage, person.id)),
  }))
  const active = choices.find((p) => p.id === follow && includesPerson(current.stage, follow))
  const path = active?.stops ?? scenes.filter((s) => s.item === current.item)
  return { choices, active, path, position: path.findIndex((s) => s.stage === current.stage) }
}

export function linkTo(stop: Stop, filters: Filters) {
  const follow = includesPerson(stop.stage, filters.follow) ? filters.follow : undefined
  return journeyUrl(stop.item.href, { ...filters, follow }, stop.step)
}

export function closest(stops: Stop[], current: Stop) {
  const local = stops.filter((s) => s.item === current.item)
  return local.find((s) => s.step >= current.step) ?? local.at(-1) ?? stops[0]
}
