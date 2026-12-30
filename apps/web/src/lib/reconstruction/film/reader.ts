import { getContext, setContext } from 'svelte'
import { shipHourOf, type StampedTime } from '$lib/tour/hour'
import { shipTimeOfDay } from '$lib/tour/sky'
import { observedBy, type ObserverView, type PerspectiveProjection } from '../perspective'
import type { reconstructAt } from '../reconstructAt'
import { cast, type Frame, type TimelineItem } from './model'
import type { SceneCharacter } from '../workspaceTypes'

type Archive = {
  moment: (index: number) => ReturnType<typeof reconstructAt>
  name: (id: string) => string
  title: (text: string) => string
  nen: () => string | null
  identities: Map<string, string>
  events: TimelineItem[]
  data: {
    sceneCharacters: (Pick<SceneCharacter, 'bodyId' | 'participationType' | 'characterId'> & {
      eventId: string
      canonicalName: string
    })[]
    locationSlugs: Record<string, string>
    spoilerLimit?: number
  }
}
export function archive(source: Archive) {
  const { data, identities, events } = source
  function at(index: number, view: ObserverView): Frame {
    const { chapter, event } = events[index]
    const { presences, extras } = source.moment(index)
    const observerBody = [...identities].find(([, id]) => id === view.observer)?.[0]
    const subjective = view.observer !== 'canon'
    const participants = data.sceneCharacters.filter((x) => x.eventId === event.id)
    const roster = observedBy(participants, view, (x) => x.bodyId)
    return {
      id: event.id,
      chapter: chapter.number,
      title: subjective ? source.name(observerBody ?? '') : source.title(event.title),
      hour: shipTimeOfDay('canon', shipHourOf(event as StampedTime).hours),
      source: subjective ? '' : (event.sourceId ?? ''),
      locationId: subjective ? null : event.locationId,
      slug: subjective ? undefined : data.locationSlugs[event.locationId ?? ''],
      actors: cast({
        identities,
        slugs: data.locationSlugs,
        presences: observedBy(presences, view, (x) => x.entityId),
        avatars: observedBy(extras, view, (x) => x.id.slice(7)),
        cast: roster.map((x) => ({ ...x, name: x.canonicalName, shown: null })),
      }),
      subjective,
      observerBody,
      nen: source.nen(),
    }
  }
  async function forExport(index: number, observer: string, signal: AbortSignal) {
    if (observer === 'canon') return at(index, { observer, projection: null })
    const params = new URLSearchParams({ observer, event: events[index].event.id })
    if (data.spoilerLimit !== undefined) params.set('spoiler', String(data.spoilerLimit))
    const response = await fetch('/reconstruction/perspective?' + params, { signal })
    if (!response.ok) throw Error('Projection unavailable')
    const projection: PerspectiveProjection = await response.json()
    return at(index, { observer, projection })
  }
  return { at, forExport }
}
const key = Symbol('film')
export type ArchiveReader = ReturnType<typeof archive>
export const provideReader = (source: Archive) => setContext(key, archive(source))
export const reader = () => getContext<ArchiveReader>(key)
