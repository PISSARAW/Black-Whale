import { day, hour } from '../effects/state'
import { type Quest, type QuestStep } from './steps'
import type { Exercise } from './exercises'

import { routesFrom001 } from './routesFrom001'
import { routesFrom026 } from './routesFrom026'
import { routesFrom054 } from './routesFrom054'
import { routesFrom076 } from './routesFrom076'

const routes: Record<string, QuestStep[]> = {
  ...routesFrom001,
  ...routesFrom026,
  ...routesFrom054,
  ...routesFrom076,
}

const exercises: Record<string, Record<number, Exercise>> = {
  '004': { 0: 'dig' },
  '008': { 0: 'xray' },
  '021': { 0: 'xray' },
  '030': { 0: 'checkCounterfeit' },
  '089': { 1: 'levy' },
  '095': { 1: 'curtain' },
  '037': { 0: 'throwBall' },
  '081': { 1: 'dig' },
  '077': { 0: 'xray' },
  '080': { 1: 'levitate' },
  '086': { 0: 'fireArrows', 1: 'depart' },
  '091': { 1: 'drive' },
  '096': { 1: 'clairvoyance' },
  '097': { 1: 'photograph' },
  '098': { 1: 'feedDog' },
}

const deadlines: Record<string, Record<number, { duration: number; restart: number }>> = {
  '019': { 1: { duration: day, restart: 0 } },
  '047': { 1: { duration: 8 * hour, restart: 0 } },
  '059': { 1: { duration: hour, restart: 0 } },
  '092': { 1: { duration: day, restart: 0 } },
}

export const quests: Quest[] = Object.entries(routes).map(([id, steps]) => ({
  id,
  steps: steps.map((step, index) => ({
    ...step,
    exercise: exercises[id]?.[index],
    deadline: deadlines[id]?.[index],
  })),
}))
export const questsById = new Map(quests.map((quest) => [quest.id, quest]))
export const questSites = new Set(quests.flatMap(({ steps }) => steps.map(({ site }) => site)))
