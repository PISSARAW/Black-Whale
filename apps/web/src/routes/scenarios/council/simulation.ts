import { trajectories, type Model, type Row, type Tie, maxSteps } from '$lib/scenarios/model'
import { connected } from '../decisions'

// In a side-by-side comparison only the chosen link changes. Both branches
// use the player's response rate, including cautious and rapid reactions.
export function branches(rows: Row[], ties: Tie[], model: Model) {
  const retained = trajectories(rows, ties, { ...model, steps: maxSteps, omitted: '' })
  const taken = trajectories(rows, ties, { ...model, steps: maxSteps })
  return taken.map((r, i) => {
    const baseline = retained[i].values
    return { ...r, baseline, delta: r.values[model.steps] - baseline[model.steps] }
  })
}
export function nextCamera(rows: Row[], model: Model) {
  if (!model.steps) return model.source
  const rest = rows.filter((r) => r.id !== model.source)
  const impact = (r: Row) => Math.abs(r.values[model.steps] - r.baseline[model.steps])
  const affected = rest.filter(impact).sort((a, b) => impact(b) - impact(a))
  const cast = affected.length ? affected : rest
  return cast[(model.steps - 1) % cast.length]?.id ?? model.source
}

export type Saved = { model: Model; story: string }
export function decode(input: string, ties: Tie[]): Saved[] {
  const records: unknown = JSON.parse(input)
  if (!Array.isArray(records)) return []
  const result: Saved[] = []
  for (const entry of records.slice(0, 20)) {
    if (!entry || !entry.model) continue
    const model: Model = entry.model
    const story = ties.find((t) => t.id === entry.story)
    if (!story || !validModel(model)) continue
    if (model.omitted !== '' && model.omitted !== story.id) continue
    if (!connected(story.from, ties).has(model.source)) continue
    const { source, steps, stance, response, omitted } = model
    result.push({ story: story.id, model: { source, steps, stance, response, omitted } })
  }
  return result
}
function validModel(m: Model) {
  return (
    [100, -100].includes(m.stance) &&
    [0.25, 0.5, 0.75].includes(m.response) &&
    Number.isInteger(m.steps) &&
    m.steps >= 0 &&
    m.steps <= maxSteps
  )
}
