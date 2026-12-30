import { error } from '@sveltejs/kit'
import { listStrategyScenarios } from '$lib/strategy/scenario/registry'

export function operations(id: string | null, limit: number | undefined) {
  const scenarios = listStrategyScenarios().filter((s) => s.chapterNumber <= (limit ?? Infinity))
  const scenario = id === null ? scenarios[0] : scenarios.find((s) => s.id === id)
  if (!scenario) error(404, 'Operation unavailable')
  return { scenarios, scenario }
}

const names: Record<string, string> = {
  'prince-woble': 'Woble Hui Guo Rou',
  'prince-benjamin': 'Benjamin Hui Guo Rou',
  'prince-camilla': 'Camilla Hui Guo Rou',
  'mafia-xiyu': 'Xi-Yu',
  'mafia-char': 'Cha-R',
  'mafia-heilly': 'Heil-Ly',
}
export function factionName(id: string, stored?: string) {
  return names[id] ?? stored ?? id
}
