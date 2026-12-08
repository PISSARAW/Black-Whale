import { codaCues } from './tour-coda-edit'
import { mangaCues } from './tour-manga-edit'
import type { PrologueCue } from './prologue-edit'

const morph = 965 / 24
const changes: Record<string, Partial<PrologueCue>> = {
  'P3-01': { splitStart: 189 / 24, splitSpan: 0.46 },
  'P1-04': { splitStart: 302 / 24, splitSpan: 0.33 },
  'P3-10': { stop: morph },
  'P3-09': { start: morph },
}
export const revisedCues = [...mangaCues, ...codaCues].map((cue) => ({
  ...cue,
  ...changes[cue.id],
}))

export function revisedTime(id: string, time: number) {
  // Retain the timing of the final lock while giving the colored shock wave an earlier attack.
  if (id === 'P2-05' && time > 0.75)
    return time + 0.16 * Math.sin(Math.PI * Math.min(1, (time - 0.75) / 0.625))
  return time
}
