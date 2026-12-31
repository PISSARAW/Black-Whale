import { completeLesson } from './lessonRecord'
import { get, writable } from 'svelte/store'
import type { LessonId } from './fightLessons'
import { readableLessons } from './academyReading'
import { fullFightReading } from './readingLimit'
import {
  createLessonFight,
  initialLessonProgress,
  observeLesson,
  type LessonProgress,
} from './fightLessonState'
import type { FightState } from '@black-whale/clash/types'

export function createFightLessons(reading = fullFightReading) {
  const curriculum = readableLessons(reading)
  const session = writable<LessonProgress | null>(null)
  return {
    subscribe: session.subscribe,
    start(id: LessonId): FightState {
      session.set(initialLessonProgress(id))
      return createLessonFight(id)
    },
    observe(state: FightState | null) {
      const current = get(session)
      if (!current) return
      if (!state) return session.set(null)
      const next = observeLesson(current, state)
      if (next.complete && !current.complete) completeLesson(current.id)
      if (next !== current) session.set(next)
    },
    next(): LessonId | null {
      const current = get(session)
      if (!current?.complete) return null
      return curriculum[curriculum.findIndex((lesson) => lesson.id === current.id) + 1]?.id ?? null
    },
    exit() {
      session.set(null)
    },
  }
}
export type FightLessonsController = ReturnType<typeof createFightLessons>
