import { refectoryReveal } from '../shipShots'
import { emperorEye } from '../suiteOpening'
import { scarletCollection } from '../scarletCollection'
import { closeKurapika } from '../trioCloseups'
import type { Stage } from '../stage'
import { zodiacBriefing } from './closing'
import { leorioCourse, leorioPorthole } from './leorioTransit'
import { morenaChoice, vhsTrail } from './revisedRooms'

function take(
  build: () => Stage,
  shot: { start: number; end: number; duration: number; offset: number },
) {
  return () => {
    const source = build()
    return {
      ...source,
      track:
        source.track && ((p: number) => source.track!(shot.start + (shot.end - shot.start) * p)),
      update: (time: number) => source.update(shot.offset + time * shot.duration),
    }
  }
}

export const restoredCuts = [
  [1032, refectoryReveal],
  [1136, closeKurapika],
  [1168, emperorEye],
  [1183, scarletCollection],
  [1301, take(vhsTrail, { start: 0, end: 0.41, duration: 1, offset: 0 })],
  [1355, take(vhsTrail, { start: 0.59, end: 1, duration: 1.18, offset: 2.26 })],
  [1409, take(morenaChoice, { start: 0, end: 0.34, duration: 0.98, offset: 0 })],
  [1463, take(morenaChoice, { start: 0.59, end: 1, duration: 1.17, offset: 2.05 })],
  [1528, zodiacBriefing],
  [1567, leorioCourse],
  [1594, leorioPorthole],
] as const
