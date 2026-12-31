import { event } from '../define.server'
import { scene } from './scene.server'
import type { Entry, Kind } from '../types'

// The resolver must also find the event in the reader's filtered archive.
export function archive(
  site: number,
  id: string,
  { en, fr, kind = 'stop' }: { en: string; fr: string; kind?: Kind },
): Entry {
  const chapter = Number(/^ch-(\d+)-/.exec(id)?.[1])
  if (!Number.isSafeInteger(chapter) || chapter < 340) throw Error('Invalid archive event ' + id)
  return event({ ...scene(site, chapter, { en, fr }), kind }, id)
}
