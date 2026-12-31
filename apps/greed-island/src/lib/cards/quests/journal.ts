import type { Book } from '../book'
import { questsById } from './catalogue'
import type { PilotLeg, Quest, QuestProgress } from './steps'

function restoreTimers(quest: Quest, saved: Partial<QuestProgress>, state: QuestProgress) {
  const current = quest.steps[state.index]
  if (
    (current?.kind === 'wait' || current?.deadline) &&
    Number.isSafeInteger(saved.due) &&
    saved.due! > 0
  ) {
    state.due = saved.due
  }
  if (
    state.index === quest.steps.length &&
    Number.isSafeInteger(saved.rewardKey) &&
    saved.rewardKey! > 0
  ) {
    state.rewardKey = saved.rewardKey
  }
}

function restoreProgress(quest: Quest, saved: Partial<QuestProgress>) {
  if (
    typeof saved.index !== 'number' ||
    !Number.isInteger(saved.index) ||
    saved.index < 0 ||
    saved.index > quest.steps.length
  )
    return
  const state: QuestProgress = { index: saved.index }
  restoreTimers(quest, saved, state)
  if (quest.id === '041' && Array.isArray(saved.journeys))
    state.journeys = [
      ...new Set(saved.journeys.filter((leg) => leg === 'accompanied' || leg === 'return')),
    ]
  return state
}

export function restoreQuests(input: Record<string, unknown>) {
  const progress: Record<string, QuestProgress> = {}
  for (const [id, value] of Object.entries(input)) {
    const quest = questsById.get(id)
    if (!quest || !value || typeof value !== 'object') continue
    const state = restoreProgress(quest, value)
    if (state) progress[id] = state
  }
  return progress
}

type PilotTrip = { from: string | undefined; target: string; followers?: number }

function pilotLeg(
  index: number,
  spell: string,
  { from, target, followers }: Required<PilotTrip>,
): PilotLeg | undefined {
  if (index === 2 && spell === '1039' && from === '12' && target === '18' && followers > 0)
    return 'accompanied'
  if (index === 3 && spell === '1009' && from === '18' && target === '13') return 'return'
}

export function recordPilotJourney(
  book: Book,
  spell: string,
  { from, target, followers = 0 }: PilotTrip,
) {
  const progress = book.quests['041']
  if (!progress) return
  const leg = pilotLeg(progress.index, spell, { from, target, followers })
  if (leg) progress.journeys = [...new Set([...(progress.journeys ?? []), leg])]
}

export function recordQuestPrize(
  book: Book,
  id: string,
  { kind, key }: { kind: 'slots' | 'contest'; key: number },
) {
  const quest = questsById.get(id)
  if (
    !quest ||
    quest.steps.length !== 1 ||
    quest.steps[0].kind !== kind ||
    book.quests[id]?.rewardKey ||
    !book.pending.some((copy) => copy.id === id && copy.key === key)
  )
    return
  book.quests[id] = { index: 1, rewardKey: key }
}
