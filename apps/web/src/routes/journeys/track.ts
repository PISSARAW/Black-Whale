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
  scenes.sort((a, b) => a.stage.chapter - b.stage.chapter)
  const choices = [...options.values()].map((person) => {
    const stops = scenes.filter((s) => includesPerson(s.stage, person.id))
    return { ...person, stops, target: closest(stops, current) }
  })
  const active = choices.find((p) => p.id === follow && p.target.stage === current.stage)
  const path = active?.stops ?? scenes.filter((s) => s.item === current.item)
  return { choices, active, path, position: path.findIndex((s) => s.stage === current.stage) }
}

export type Track = ReturnType<typeof tracks>

export function linkTo(stop: Stop, filters: Filters) {
  const follow = includesPerson(stop.stage, filters.follow) ? filters.follow : undefined
  return journeyUrl(stop.item.href, { ...filters, follow }, stop.step)
}

export function closest(stops: Stop[], current: Stop) {
  const local = stops.filter((s) => s.item === current.item)
  return local.find((s) => s.step >= current.step) ?? local.at(-1) ?? stops[0]
}

export function entryFor(item: Journey, filters: Filters) {
  const step = item.stages.findIndex((stage) => includesPerson(stage, filters.follow))
  return journeyUrl(
    item.href,
    { ...filters, follow: step < 0 ? undefined : filters.follow },
    Math.max(0, step),
  )
}

export function roster(items: Journey[]) {
  const people = new Map<string, { id: string; name: string; stops: Stop[] }>()
  for (const item of items) {
    item.stages.forEach((stage, step) => {
      for (const p of stage.people) {
        const person = people.get(p.id) ?? { id: p.id, name: p.name, stops: [] as Stop[] }
        person.stops.push({ item, stage, step })
        people.set(p.id, person)
      }
    })
  }
  for (const person of people.values())
    person.stops.sort((a, b) => a.stage.chapter - b.stage.chapter)
  return [...people.values()].sort(
    (a, b) => b.stops.length - a.stops.length || a.name.localeCompare(b.name),
  )
}
