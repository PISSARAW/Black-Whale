import type { InfiltrationState } from './state'

export type RunStyle = 'ghost' | 'operator' | 'exposed'

export interface BalanceReading {
  style: RunStyle
  pressure: number
  informationEfficiency: number
  flags: string[]
}

export function discretionScore(state: InfiltrationState) {
  const peakAlert = Math.round(Math.max(state.metrics.maxAlert, state.alert))
  const discoveryPenalty = Math.min(30, state.metrics.tracesDiscovered * 5)
  const activeTracePenalty = Math.round(
    state.traces.reduce((total, trace) => total + trace.strength / 10, 0),
  )

  return {
    score: Math.max(0, 100 - peakAlert - discoveryPenalty - activeTracePenalty),
    peakAlert,
    discoveryPenalty,
    activeTracePenalty,
  }
}

export function evaluateRun(state: InfiltrationState): BalanceReading {
  const metrics = state.metrics
  const pressure = Math.round(
    (metrics.maxAlert + metrics.challenges * 12 + metrics.tracesDiscovered * 8) / 3,
  )
  const information = Number(state.documentCopied) + Number(state.authorConfirmed)
  const informationEfficiency = information / Math.max(1, metrics.hatsuCasts + state.traces.length)
  const style: RunStyle =
    state.outcome === 'identified' || metrics.maxAlert >= 70
      ? 'exposed'
      : metrics.maxAlert < 20 && metrics.tracesDiscovered === 0
        ? 'ghost'
        : 'operator'
  const flags = [
    ...(state.hatsu.uses === 0 && !state.documentCopied ? ['hatsu-spent-without-objective'] : []),
    ...(metrics.challenges > 2 ? ['too-many-checks'] : []),
    ...(state.documentCopied && metrics.maxAlert === 0 ? ['route-too-safe'] : []),
  ]
  return { style, pressure, informationEfficiency, flags }
}
