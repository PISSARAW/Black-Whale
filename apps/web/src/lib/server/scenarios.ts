import type { Locale } from '$lib/i18n/config'
import { parseSpoilerChapter } from './spoiler'
import { council, justiceName } from './warPeople'
import { relations } from './warRelations'

type Tie = ReturnType<typeof relations>[number]
type Actor = { id: string; name: string }

async function participants(chapter: number, locale: Locale) {
  const fr = locale === 'fr'
  const names = new Map([
    ['justice-bureau', justiceName(locale)],
    ['phantom-troupe', fr ? 'Brigade fantôme' : 'Phantom Troupe'],
    ['mafia-xiyu', fr ? 'Famille Xi-Yu' : 'Xi-Yu Family'],
    ['mafia-char', fr ? 'Famille Cha-R' : 'Cha-R Family'],
    ['mafia-heilly', fr ? 'Famille Heil-Ly' : 'Heil-Ly Family'],
  ])
  for (const prince of await council(chapter, locale)) {
    if (prince.status?.state !== 'death') names.set(prince.id, prince.name)
  }
  const ties = relations(locale).filter(
    (t) => t.chapter <= chapter && names.has(t.from) && names.has(t.to),
  )
  const actors = [...new Set(ties.flatMap((t) => [t.from, t.to]))].map((id) => ({
    id,
    name: names.get(id)!,
  }))
  return { actors, ties }
}

// Conflict reverses a signal. Control and patronage transmit only from the source.
function incoming(id: string, ties: Tie[]) {
  return ties.flatMap((t) => {
    const sign = t.type === 'conflict' ? -1 : 1
    if (t.to === id) return [{ id: t.from, sign }]
    if (t.from === id && t.type !== 'control' && t.type !== 'patronage') return [{ id: t.to, sign }]
    return []
  })
}
interface Assumptions {
  source: string
  stance: number
  steps: number
  response: number
}
function project(actors: Actor[], ties: Tie[], model: Assumptions) {
  const network = actors.map((a) => ({ ...a, inputs: incoming(a.id, ties) }))
  let scores = new Map(actors.map((a) => [a.id, a.id === model.source ? model.stance : 0]))
  const history = [scores]
  for (let step = 0; step < model.steps; step++) {
    const next = new Map(scores)
    for (const { id, inputs } of network) {
      if (id === model.source || !inputs.length) continue
      const signal = inputs.reduce((sum, n) => sum + scores.get(n.id)! * n.sign, 0) / inputs.length
      next.set(id, (1 - model.response) * scores.get(id)! + model.response * signal)
    }
    scores = next
    history.push(next)
  }
  return (id: string) => history.map((row) => Math.round(row.get(id)!))
}
function compare(actors: Actor[], ties: Tie[], model: Assumptions & { omitted: string }) {
  const active = ties.filter((t) => t.id !== model.omitted)
  const reference = project(actors, ties, { ...model, response: 0.5 })
  const scenario = project(actors, active, model)
  return actors
    .map((actor) => {
      const baseline = reference(actor.id)
      const values = scenario(actor.id)
      return { ...actor, baseline, values, delta: values[model.steps] - baseline[model.steps] }
    })
    .filter(
      (row) => row.id === model.source || row.values.some(Boolean) || row.baseline.some(Boolean),
    )
}

function settings(params: URLSearchParams) {
  const steps = Math.min(6, Math.max(1, parseSpoilerChapter(params.get('steps')) ?? 3))
  const response = [0.25, 0.5, 0.75].find((r) => r === Number(params.get('response'))) ?? 0.75
  const stance = params.get('stance') === 'against' ? -100 : 100
  return { steps, response, stance }
}

export async function scenarios(chapter: number, locale: Locale, params: URLSearchParams) {
  const { actors, ties } = await participants(chapter, locale)
  const source = params.get('source') ?? actors[0]?.id ?? ''
  const selected = actors.find((a) => a.id === source)
  const omitted = ties.find((t) => t.id === params.get('omit'))?.id ?? ''
  const model = { source: selected?.id ?? '', ...settings(params), omitted }
  const rows = selected ? compare(actors, ties, model) : []
  const name = (id: string) => actors.find((a) => a.id === id)!.name
  return {
    actors,
    model,
    rows,
    ties: ties.map((t) => ({ ...t, from: name(t.from), to: name(t.to) })),
  }
}
