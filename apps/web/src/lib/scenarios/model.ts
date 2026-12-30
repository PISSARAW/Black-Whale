export type Tie = {
  id: string
  from: string
  to: string
  type: 'alliance' | 'conflict' | 'patronage' | 'cooperation' | 'control'
  chapter: number
  label: string
  evidence: string
}
export type Actor = { id: string; name: string }
export type Model = Assumptions & { omitted: string }
export type Row = ReturnType<typeof compare>[number]
export const hunt = 'spiders-heilly-war'
export const troupe = 'phantom-troupe'
export const maxSteps = 6

export function directed(t: Tie) {
  return t.type === 'control' || t.type === 'patronage'
}

// Conflict reverses a signal. Control and patronage transmit only from the source.
function incoming(id: string, ties: Tie[]) {
  return ties.flatMap((t) => {
    const sign = t.type === 'conflict' ? -1 : 1
    if (t.to === id) return [{ id: t.from, sign }]
    if (t.from === id && !directed(t)) return [{ id: t.to, sign }]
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
export function trajectories(actors: Actor[], ties: Tie[], model: Model) {
  const active = ties.filter((t) => t.id !== model.omitted)
  const reference = project(actors, ties, { ...model, response: 0.5 })
  const scenario = project(actors, active, model)
  return actors.map((actor) => {
    const baseline = reference(actor.id)
    const values = scenario(actor.id)
    return { ...actor, baseline, values, delta: values[model.steps] - baseline[model.steps] }
  })
}

export function compare(actors: Actor[], ties: Tie[], model: Model) {
  return trajectories(actors, ties, model).filter(
    (row) => row.id === model.source || row.values.some(Boolean) || row.baseline.some(Boolean),
  )
}
