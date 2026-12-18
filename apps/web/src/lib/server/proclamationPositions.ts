import type { PositionObservation } from '@black-whale/world-model'
import type { Frame } from './synchronizedPositions'

type Index = Map<string, PositionObservation[]>

function cardTable(index: Index, target: string, scene: Frame) {
  // The announcement interrupts the game in 408. The door noise and the
  // deduction about the deck come later. Never promote the map pin to a sighting.
  for (const id of scene.scenes.find((s) => s.id === '408.0')!.people) {
    const rows = index.get(id)
    const source = rows?.find((r) => r.sourceId === '408.0' && r.eventId === scene.moment.eventId)
    if (!source?.locationId || !rows || rows.some((r) => r.eventId === target)) continue
    rows.push({
      eventId: target,
      sourceId: '413.5',
      sourceIds: ['408.0', '413.5'],
      supportedBy: [source.eventId],
      revealedAtChapter: 413,
      locationId: source.locationId,
      kind: 'hint',
    })
  }
}

export function linkProclamation(scenes: Map<string, Frame>, index: Index) {
  const proclamation = scenes.get('413.5')?.moment
  if (!proclamation?.time) return
  const target = proclamation.eventId
  const game = scenes.get('408.0')
  if (game && game.moment.time?.latest === proclamation.time.earliest)
    cardTable(index, target, game)

  // The later report establishes departure before the broadcast, not a destination.
  const passage = scenes.get('417.4')
  if (passage)
    index.get('prince-zhanglei')?.push({
      eventId: target,
      sourceId: '417.4',
      supportedBy: [passage.moment.eventId],
      revealedAtChapter: 417,
      locationId: null,
      kind: 'break',
    })
}
