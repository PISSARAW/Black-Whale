import T from './lynchFilmTiming.json'
import { ease } from '@black-whale/clash/victory/resources'

export const LYNCH_DURATION = T.duration
export const LYNCH_TIMING = T
export const LYNCH_CONTACTS = T.contacts

export function lynchBeat(age: number) {
  const index = LYNCH_CONTACTS.reduce((last, contact, i) => (age >= contact - 24 ? i : last), 0)
  const contact = LYNCH_CONTACTS[index]
  const delta = age - contact
  return {
    index,
    contact,
    delta,
    side: index % 2 === 0 || index === 5 ? ('right' as const) : ('left' as const),
    extension: ease((delta + 24) / 24) * (1 - ease((delta - 3) / 25)),
  }
}

export function lynchScene(age: number) {
  for (const [index, end] of T.revealEnds.entries()) {
    const start = T.contacts[index] + 8
    if (age >= start && age < end) {
      return {
        kind: 'reconstruction' as const,
        step: index,
        time: (age - start) / (end - start),
        imagined: true,
      }
    }
  }
  if (age >= T.exchange && age < T.exchange + 6 * T.takeFrames) {
    const local = age - T.exchange
    const take = Math.floor(local / T.takeFrames)
    return {
      kind: 'exchange' as const,
      step: Math.min(2, Math.floor(take / 2)),
      time: (local % T.takeFrames) / T.takeFrames,
      imagined: take % 2 === 0,
    }
  }
  if (age >= T.reversal && age < T.down)
    return {
      kind: 'reversal' as const,
      step: 0,
      time: (age - T.reversal) / (T.down - T.reversal),
      imagined: false,
    }
  return { kind: 'present' as const, step: 0, time: 0, imagined: false }
}
export type LynchScene = ReturnType<typeof lynchScene>
