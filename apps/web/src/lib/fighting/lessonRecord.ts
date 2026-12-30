import { FIGHT_CURRICULUM, type LessonId } from './fightLessons'
import { readableLessons } from './academyReading'
import type { FightReadingLimit } from './readingLimit'

const key = 'black-whale:clash:lessons:v1'
export function completedLessons(): LessonId[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(key) ?? '[]')
    return Array.isArray(saved)
      ? FIGHT_CURRICULUM.filter((item) => saved.includes(item.id)).map((item) => item.id)
      : []
  } catch {
    return []
  }
}
export function completeLesson(id: LessonId) {
  try {
    localStorage.setItem(key, JSON.stringify([...new Set([...completedLessons(), id])]))
  } catch {
    /* The current session can still advance. */
  }
}
export function syllabus(limit: FightReadingLimit, passed: LessonId[]) {
  const available = readableLessons(limit)
  const remaining = available.filter((item) => !passed.includes(item.id))
  return {
    total: available.length,
    completed: available.length - remaining.length,
    next: remaining[0],
  }
}
