import type { Ship } from './blueprint'
import { ghostwriterVerse } from './ghostwriterVerse'
import type { TourReport, TourWorld } from './hatsu'
import type { GhostwriterCue } from './LovelyGhostwriterView'
import type { SkillHunterPropCue } from './SkillHunterPropView'
import type { Space } from '@black-whale/scene-kit/tour/types'

const COPY_HINTS = {
  'copy-out-of-reach': 'copyOutOfReach',
  'copy-needs-bookmark': 'copyNeedsBookmark',
  'copy-no-space': 'copyNoSpace',
} as const

export function copyReportHint(
  kind: TourReport['kind'],
  words: Record<(typeof COPY_HINTS)[keyof typeof COPY_HINTS], string>,
) {
  if (kind === 'copy-out-of-reach' || kind === 'copy-needs-bookmark' || kind === 'copy-no-space')
    return words[COPY_HINTS[kind]]
  return null
}

export function propCueFor(
  shown: TourReport,
  nextSequence: () => number,
): SkillHunterPropCue | null {
  switch (shown.kind) {
    case 'dial-read':
    case 'dial-set':
      return {
        sequence: nextSequence(),
        kind: 'phone',
        reading: shown.kind === 'dial-read' ? shown.reading : 0,
      }
    case 'wrapped':
    case 'unwrapped':
      return {
        sequence: nextSequence(),
        kind: 'cloth',
        solidId: shown.solidId,
        unpacking: shown.kind === 'unwrapped',
      }
    default:
      return null
  }
}

export function ghostwriterCueFor(
  shown: TourReport,
  { ship, world, nameOf }: { ship: Ship; world: TourWorld; nameOf: (room: Space) => string },
  {
    words,
    nextSequence,
  }: { words: Parameters<typeof ghostwriterVerse>[1]; nextSequence: () => number },
): GhostwriterCue | null {
  if (shown.kind !== 'written') return null
  const room = ship.spaces.get(shown.spaceId)
  const verse = world.verses.find((entry) => entry.spaceId === shown.spaceId)
  if (!room || !verse) return null
  return {
    sequence: nextSequence(),
    room: nameOf(room),
    lines: ghostwriterVerse(verse.lines, words),
  }
}
