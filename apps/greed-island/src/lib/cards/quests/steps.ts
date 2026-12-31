import type { Exercise } from './exercises'

export type PilotLeg = 'accompanied' | 'return'

export type QuestProgress = {
  index: number
  due?: number
  rewardKey?: number
  journeys?: PilotLeg[]
}

type Proof = { id: string; form: 'material' | 'equipped' } | { journey: PilotLeg }

export type StudyOption = { label: string; correct: boolean }

export type QuestStep =
  | { kind: 'choice'; site: string; clue: string; options: StudyOption[] }
  | { kind: 'action'; site: string; clue: string; label: string; cost?: number; proof?: Proof }
  | { kind: 'wait'; site: string; clue: string; duration: number }
  | { kind: 'slots' | 'contest'; site: string; clue: string }

export type Quest = {
  id: string
  steps: (QuestStep & { exercise?: Exercise; deadline?: { duration: number; restart: number } })[]
}

export function choice(
  site: string,
  clue: string,
  { correct, decoys }: { correct: string; decoys: string[] },
): QuestStep {
  return {
    kind: 'choice',
    site,
    clue,
    options: [correct, ...decoys]
      .sort((a, b) => a.localeCompare(b, 'fr'))
      .map((label) => ({ label, correct: label === correct })),
  }
}

export function action(
  site: string,
  clue: string,
  {
    label,
    rules,
  }: {
    label: string
    rules?: {
      cost?: number
      proof?: Proof
    }
  },
): QuestStep {
  return { kind: 'action', site, clue, label, ...rules }
}

export function wait(site: string, clue: string, duration: number): QuestStep {
  return { kind: 'wait', site, clue, duration }
}
