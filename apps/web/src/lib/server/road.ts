import type { Locale } from '$lib/i18n/config'
import { parseSpoilerChapter } from './spoiler'
import { voyageNotes } from './voyageNotes'

const budgets = [2, 5, 15, 30, 60]
const tracks = {
  voyage: { en: 'Whole voyage', fr: 'Toute la traversée', chapters: [...voyageNotes.keys()] },
  court: {
    en: 'Princes and guards',
    fr: 'Princes et gardes',
    chapters: [
      359, 360, 361, 362, 363, 364, 365, 367, 368, 369, 370, 372, 373, 374, 375, 376, 377,
      380, 381, 382, 383, 385, 386, 387, 388, 389, 401, 402, 403, 404, 411, 412, 413, 414,
      415, 416, 417, 418, 419,
    ],
  },
  lower: {
    en: 'Lower decks and the underworld',
    fr: 'Étages inférieurs et pègre',
    chapters: [
      371, 378, 384, 390, 391, 392, 393, 394, 395, 396, 397, 398, 399, 400, 405, 406, 407,
      408, 409, 410, 420,
    ],
  },
}

function highlights(numbers: number[], minutes: number) {
  // Budget roughly a minute per note including its source. Preserve both ends.
  if (numbers.length <= minutes) return numbers
  return Array.from({ length: minutes }, (_, i) =>
    numbers[Math.round((i * (numbers.length - 1)) / (minutes - 1))],
  )
}

export function roadPlan(params: URLSearchParams, max: number, locale: Locale) {
  const chapters = [...voyageNotes.keys()].filter((n) => n <= Math.min(max, 420))
  const requested = parseSpoilerChapter(params.get('chapter'))
  const chapter = Math.min(requested ?? 0, max, 420)
  const minutes = budgets.find((n) => String(n) === params.get('minutes'))
  const focus = params.get('focus')
  const track = focus === 'court' || focus === 'lower' ? focus : 'voyage'
  const available = tracks[track].chapters.filter((n) => n <= chapter && voyageNotes.has(n))
  const ready = !!minutes && chapters.includes(chapter)
  const steps = highlights(available, minutes ?? 2).map((number) => ({
    number,
    summary: voyageNotes.get(number)?.[locale],
    href: `/chapters/${number}?chapter=${chapter}`,
  }))
  return {
    budgets,
    chapters,
    chapter: chapters.includes(chapter) ? chapter : null,
    minutes: minutes ?? 5,
    track,
    tracks: Object.entries(tracks).map(([id, item]) => ({ id, label: item[locale] })),
    ready,
    steps: ready ? steps : [],
  }
}
