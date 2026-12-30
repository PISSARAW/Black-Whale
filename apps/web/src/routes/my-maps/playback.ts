import type { Deck, Pin } from './atlas'
import type { planner } from './routing'
import type { Editor } from './editor.svelte'
import { sequence } from './chronology'
type Leg = ReturnType<typeof planner>['leg']
type Event = { pin: Pin; date: number }
type Path = { deck: Deck; d: string }
type Travel = { from: Pin; to: Pin; paths: Path[]; decks: Deck[]; unknown: boolean }

function adjacent(a: Pin, b: Pin) {
  if (!a.ship && !b.ship) return true
  return !!a.ship && !!b.ship && b.ship.step === a.ship.step + 1
}
function freehand(a: Pin, b: Pin) {
  return !a.space && !b.space && !a.ship && a.deck === b.deck
}
function passage(a: Pin, b: Pin, leg: Leg) {
  if (!adjacent(a, b)) return
  if (a.deck === b.deck && a.x === b.x && a.y === b.y) return { decks: [a.deck], paths: [] }
  if (freehand(a, b)) {
    return {
      decks: [a.deck],
      paths: [{ deck: a.deck, d: 'M' + a.x + ' ' + a.y + ' L' + b.x + ' ' + b.y }],
    }
  }
  const route = leg(a, b)
  if (!route) return
  const paths = route.decks.flatMap((deck) => {
    const parts = route.segments.filter((s) => s.deck === deck)
    const d = parts.map((s) => 'M' + s.points).join(' ')
    return d ? [{ deck, d }] : []
  })
  return { decks: route.decks, paths }
}

function journey(steps: Pin[], leg: Leg): Travel {
  const from = steps[0],
    to = steps[steps.length - 1]
  const decks: Deck[] = [],
    paths: Path[] = []
  let unknown = false
  for (let i = 1; i < steps.length; i++) {
    const part = passage(steps[i - 1], steps[i], leg)
    if (!part) {
      unknown = true
      continue
    }
    paths.push(...part.paths)
    for (const deck of part.decks) if (decks.at(-1) !== deck) decks.push(deck)
  }
  return { from, to, paths, decks: unknown ? [to.deck] : decks, unknown }
}

function histories(events: Event[], range: { time: number; compare: number | null }) {
  const { time, compare } = range
  const people = new Map<string, Pin[]>()
  const now: Pin[] = []
  for (const { pin, date } of events) {
    if (date > time) break
    if (date === time) now.push(pin)
    if (!pin.character) continue
    const before = people.get(pin.character) ?? []
    if (compare === null ? date < time : date <= compare) people.set(pin.character, [pin])
    else if (before.length || compare === null) people.set(pin.character, [...before, pin])
  }
  return { people, point: now[0] }
}
export function replay(events: Event[], range: { time: number; compare: number | null }, leg: Leg) {
  const { people, point } = histories(events, range)
  const moves: Travel[] = []
  for (const steps of people.values()) {
    if (steps.length > 1) moves.push(journey(steps, leg))
  }
  const lead = moves.find((m) => m.to === point)
  const decks = lead?.decks.length ? lead.decks : point ? [point.deck] : []
  return { point, lead, decks, moves }
}
export type Replay = ReturnType<typeof replay>

export function seek(editor: Editor, time: number) {
  editor.pick(-1)
  editor.time = time
  if (editor.compare !== null && editor.compare >= time) editor.compare = null
  const point = sequence(editor).events.find((e) => e.date === time)?.pin
  if (point) {
    editor.browse(point.deck)
    editor.focus = { ...point }
  }
}
export function follow(editor: Editor, subject: string) {
  editor.follow = subject
  editor.compare = null
  const start = sequence(editor).dates[0]
  if (start !== undefined) seek(editor, start)
  else editor.stopReview()
}
