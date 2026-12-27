import { checkPanel, type Panel } from './evidence.js'
import { knownAt, inPeriod, type Cursor, type Period } from './history.js'
import type { Frame } from './coordinates.js'
import { validateShape, type Shape } from './geometry.js'
export type Evidence =
  | { level: 'canonical'; panel: Panel }
  | { level: 'derived' | 'hypothesis'; reason: string }
  | { level: 'procedural'; seed: string }
export type Claim<T> = { value: T; evidence: Evidence; revealed: number; period?: Period }
export function visible<T>(
  claim: Claim<T>,
  cursor: Cursor,
  mode: 'canon' | 'reconstruction' = 'canon',
): T | undefined {
  if (!knownAt(claim.revealed, cursor)) return
  if (claim.period && !inPeriod(claim.period, cursor.tick)) return
  const e = claim.evidence
  if (e.level === 'canonical') {
    checkPanel(e.panel)
    if (!knownAt(e.panel.chapter, cursor)) return
  } else {
    if (mode === 'canon') return
    if (!(e.level === 'procedural' ? e.seed : e.reason).trim()) throw Error('Missing justification')
  }
  return claim.value
}
export function position(
  claim: Claim<{ frame: Frame; shape: Shape }>,
  cursor: Cursor,
  mode: 'canon' | 'reconstruction' = 'canon',
) {
  const result = visible(claim, cursor, mode)
  if (result) validateShape(result.frame, result.shape)
  return result
}
