import { getContext, setContext } from 'svelte'
import type { CalendarContest } from './course'

export type CheckpointData = Record<string, unknown>

type CheckpointStore = {
  read: () => CheckpointData | null
  write: (contest: CalendarContest, data: CheckpointData) => void
}

const checkpointKey = Symbol('Antokiba contest checkpoint')

export function provideContestCheckpoint(store: CheckpointStore) {
  setContext(checkpointKey, store)
}

function integer(min: number, max = Number.MAX_SAFE_INTEGER) {
  return (value: unknown): value is number =>
    typeof value === 'number' && Number.isSafeInteger(value) && value >= min && value <= max
}

const text = (value: unknown): value is string => typeof value === 'string'
const flag = (value: unknown): value is boolean => typeof value === 'boolean'
const melonOutcome = (value: unknown): value is 'playing' | 'miss' | 'win' =>
  value === 'playing' || value === 'miss' || value === 'win'

const counter = integer(0)
const scoreOfThree = integer(0, 3)
const schemas = {
  january: { turn: counter, position: integer(-3, 3), feedback: text },
  february: { round: counter, hits: scoreOfThree, rivalHits: scoreOfThree, feedback: text },
  march: {
    turn: integer(0, 6),
    score: integer(0, 18),
    rivalScore: integer(0, 8),
    breath: integer(0, 4),
  },
  april: { position: integer(0, 3), turn: counter, caught: flag },
  may: {
    pitchIndex: counter,
    hits: scoreOfThree,
    strikes: integer(0, 2),
    outs: scoreOfThree,
    message: text,
  },
  june: {
    position: integer(0, 10),
    rivalPosition: integer(0, 10),
    balance: scoreOfThree,
    turn: counter,
    feedback: text,
  },
  july: { x: integer(0, 4), y: integer(0, 4), steps: integer(0, 8), outcome: melonOutcome },
  august: {
    distance: integer(0, 50),
    rivalDistance: integer(0, 50),
    turnNumber: counter,
    streamlined: flag,
    feedback: text,
  },
  october: { hits: scoreOfThree, misses: scoreOfThree, stepped: flag, message: text },
  november: {
    tens: integer(0, 9),
    units: integer(0, 9),
    solved: scoreOfThree,
    mistakes: scoreOfThree,
    feedback: text,
  },
  december: {
    section: integer(0, 4),
    time: integer(0, 36),
    fatigue: integer(0, 4),
    feedback: text,
  },
} satisfies Record<CalendarContest, Record<string, (value: unknown) => boolean>>

type ValueOf<Validator> = Validator extends (value: unknown) => value is infer Value ? Value : never
type Snapshot<Contest extends CalendarContest> = {
  [Field in keyof (typeof schemas)[Contest]]: ValueOf<(typeof schemas)[Contest][Field]>
}

export function contestCheckpoint<Contest extends CalendarContest>(contest: Contest) {
  const store = getContext<CheckpointStore | undefined>(checkpointKey)
  const data = store?.read()
  const schema = schemas[contest]

  const saved =
    data && Object.entries(schema).every(([field, valid]) => valid(data[field]))
      ? (data as Snapshot<Contest>)
      : null

  return {
    saved,
    write(snapshot: Snapshot<Contest>) {
      store?.write(contest, snapshot)
    },
  }
}
