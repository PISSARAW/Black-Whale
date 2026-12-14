export type Copy = { fr: string; en: string }
export type Signal = 'confirmed' | 'refuted' | 'supported' | 'opposed' | 'unknown' | 'mixed'
export interface Step {
  title: Copy
  watch: Copy
  needs: number[]
  signal: Signal
  sources: { href: string; chapter: number }[]
}
export type Assumption = 'confirmed' | 'refuted'
export type Scenario = Record<number, Assumption>

const weight = { refuted: 5, mixed: 4, opposed: 3, unknown: 2, supported: 1, confirmed: 0 }

// All inputs are necessary to this path only. A blocked path does not erase
// observations of its outcome, which may have another explanation.
function inspect(steps: Step[], scenario: Scenario) {
  const rows: { signal: Signal; blocked: boolean; ancestors: Set<number> }[] = []
  for (const [i, step] of steps.entries()) {
    const ancestors = new Set<number>()
    let blocked = false
    for (const parent of step.needs) {
      const row = rows[parent]
      if (!row) throw new Error('Prerequisites must precede the step')
      ancestors.add(parent)
      for (const id of row.ancestors) ancestors.add(id)
      if (row.blocked || row.signal === 'refuted') blocked = true
    }
    rows.push({ signal: scenario[i] ?? step.signal, blocked, ancestors })
  }
  return rows
}

export function project(steps: Step[], scenario: Scenario = {}) {
  const nodes = inspect(steps, scenario)
  const rows = nodes.map(({ signal, blocked }, i) => ({
    index: i,
    signal,
    blocked,
    impact: nodes.filter((node) => node.ancestors.has(i)).length,
  }))
  const focus = rows
    .filter((row) => !row.blocked && row.signal !== 'confirmed')
    .sort((a, b) => weight[b.signal] - weight[a.signal] || b.impact - a.impact)[0]?.index
  return { rows, focus }
}
