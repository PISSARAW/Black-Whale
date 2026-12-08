import type { PrologueCue } from './prologue-edit'
import { fourthExcerptEnd } from './tour-remix-edit'

const stages = [
  { id: 'P4-01', source: 'P2-02', frame: 0, move: 'push' },
  { id: 'P4-02', source: 'P2-07', frame: 36, move: 'fly' },
  { id: 'P4-03', source: 'P2-09', frame: 96, move: 'push' },
  { id: 'P4-04', source: 'P3-09', frame: 152, move: 'left' },
  { id: 'P4-05', source: 'P2-09', frame: 197, move: 'pull' },
] as const

const atFrame = (frame: number) => fourthExcerptEnd + frame / 24
export const codaCues: PrologueCue[] = stages.map(({ id, frame, move }, i) => ({
  id,
  move,
  start: atFrame(frame),
  stop: atFrame(stages[i + 1]?.frame ?? 240),
}))
export const codaSource = new Map<string, string>(stages.map(({ id, source }) => [id, source]))
