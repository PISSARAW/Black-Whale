import { STRIKE_RANGE } from '../combat/resolve'
import { recordSighting, type Finding, type Sighting } from './intel'

export type Prediction = 'close' | 'far'
interface Entry extends Sighting {
  prediction: Prediction | null
  actual: Prediction
}

export interface Notebook {
  notes: Finding[]
  recent: Entry[]
  pending: Prediction | null
  lastTest: Entry | null
  tests: number
  correct: number
  total: number
  close: number
}

export function emptyNotebook(): Notebook {
  return {
    notes: [],
    recent: [],
    pending: null,
    lastTest: null,
    tests: 0,
    correct: 0,
    total: 0,
    close: 0,
  }
}

export function predict(book: Notebook, choice: Prediction): Notebook {
  return { ...book, pending: book.pending === choice ? null : choice }
}

/** Only a visible activation can settle a prediction. Never consult the opponent's loadout. */
export function observe(book: Notebook, sighting: Sighting): Notebook {
  const actual = sighting.gap <= STRIKE_RANGE ? 'close' : 'far'
  const entry: Entry = { ...sighting, actual, prediction: book.pending }
  return {
    notes: recordSighting(book.notes, sighting),
    recent: [entry, ...book.recent].slice(0, 6),
    pending: null,
    lastTest: book.pending ? entry : book.lastTest,
    tests: book.tests + Number(book.pending !== null),
    correct: book.correct + Number(actual === book.pending),
    total: book.total + 1,
    close: book.close + Number(actual === 'close'),
  }
}

/** Laplace smoothing for a binary prediction. Avoid certainty from small samples. */
export function closeEstimate(book: Notebook) {
  if (book.total < 2) return null
  return Math.round((100 * (book.close + 1)) / (book.total + 2))
}

/** Check only effects recognizable independently of distance. A ranged attack
 * is itself classified by distance, so it cannot support this hypothesis. */
export function rangeEvidence(note: Finding) {
  if (!['bind', 'enhance', 'link'].includes(note.nature)) return null
  if (note.count < 2) return 'single'
  if (note.closeCasts === note.count) return 'close'
  if (note.closeCasts === 0) return 'far'
  return 'both'
}
