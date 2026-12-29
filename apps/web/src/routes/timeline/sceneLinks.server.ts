import { physicalScenes, type CanonScene } from '$lib/server/co-presence'
import { linkedScenes } from '$lib/server/positionStages'

export interface Source {
  id: string
  chapter: number
  sequence?: number
  title: string
  summary: string
}
export interface ChapterScene extends CanonScene {
  worldEventId?: string
}

// These summaries describe actions without a Ship position record. Keep the
// individual scenes separate, even when they share one public event ID.
const additional = new Map<string, ChapterScene[]>([
  [
    'ch-362-the-rules-of-the-guardian-spirit-beasts-emerge',
    [{ event: 'Nen instruction', charactersInvolved: ['prince-tserriednich', 'theta'] }],
  ],
  [
    'ch-366-the-princes-respond-to-the-nen-stalemate',
    [
      { event: 'Promotion of the Book', charactersInvolved: ['prince-tyson'] },
      { event: 'Guard dispatched', charactersInvolved: ['prince-luzurus'] },
    ],
  ],
  [
    'ch-366-chrollo-orders-the-hunt-for-hisoka',
    [
      {
        event: 'Chrollo alone',
        charactersInvolved: ['chrollo-lucilfer'],
        locationId: 'tier-5-area-37564',
      },
    ],
  ],
])

// These offstage references are not appearances, search filters or meetings.
export const mentioned = new Map<string, string[]>([
  ['ch-366-chrollo-orders-the-hunt-for-hisoka', ['hisoka', 'illumi']],
  ['ch-366-the-princes-respond-to-the-nen-stalemate', ['kurapika']],
  ['ch-415-martial-law-reaches-camilla-and-rooms-1003-through-1006', ['prince-zhanglei']],
  [
    'ch-415-seiko-evacuates-room-1011-while-fugetsu-stays-under-justice-protection',
    ['prince-fugetsu'],
  ],
])

export function sceneLinks(source: Source, scenes: ChapterScene[]) {
  return resolveScenes(source, scenes).flatMap(physicalScenes)
}

function resolveScenes(source: Source, scenes: ChapterScene[]): ChapterScene[] {
  const direct = scenes.filter((s) => s.worldEventId === source.id)
  if (direct.length) return direct
  const exact = scenes.find((s) => !s.worldEventId && s.event === source.title)
  if (exact) return [exact]
  const free = scenes.filter((s) => !s.worldEventId)
  if (source.id === 'ch-359-ship-departs')
    return free.filter(
      (s) => s.event === 'The Black Whale leaves the port of Kakin for the New Continent',
    )
  if (source.id === 'ch-383-without-you-rejoins-fugetsu-aboard-the-black-whale')
    return free.filter((s) => s.eventId === 'day8-without-you-return')
  const reviewed = linkedScenes({ ...source, sequence: source.sequence ?? 0 }, free).filter(
    (s) => s.certainty !== 'PROBABLE',
  )
  return reviewed.length ? reviewed : (additional.get(source.id) ?? [])
}
