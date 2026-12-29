import {
  projectPresenceMarker,
  resolveTierSlug,
  type MapPresence,
  type MapWorldState,
} from '$lib/components/map/markerProjection'
import { characterDetails, objectDetails } from '$lib/components/map/markerDetails'
import { mapState } from '$lib/state/mapState.svelte'
import { regionForLocation } from '$lib/map/mapAssetRegistry'
import { displayName, eventTitle } from '$lib/utils/displayNames'
import { foldSearch } from '$lib/search/text'
import type { Locale, Messages } from '$lib/i18n'
import type { ShipController } from './shipController.svelte'
import type { PageData } from './$types'

import type { ShipEntry } from '$lib/components/ship/voyageSearch'
export { findEntries, readKeys, storeKeys } from '$lib/components/ship/voyageSearch'
export type { EntryKind, ShipEntry } from '$lib/components/ship/voyageSearch'

interface SearchSource {
  data: PageData
  locale: Locale
  copy: Messages
  ship: ShipController
  positions: MapPresence[] | null
}

export function openPlace(deck: string, slug: string) {
  mapState.selectTier(deck)
  if (slug !== deck) mapState.selectLocation(regionForLocation(slug))
}

function places({ data, copy }: SearchSource): ShipEntry[] {
  const locations = new Map(data.locations.map((place) => [place.id, place]))
  const profiles = copy.ship.tiers as Record<string, { title: string }>
  return data.locations.flatMap((place) => {
    const deck = resolveTierSlug(place, locations)
    if (!deck || !profiles[deck] || place.type === 'UNKNOWN') return []
    return [
      {
        key: 'place:' + place.slug,
        kind: 'place' as const,
        label: place.name,
        detail: profiles[deck].title,
        terms: foldSearch(place.name + ' ' + place.slug),
        open: () => openPlace(deck, place.slug),
      },
    ]
  })
}

function locateCharacter(source: SearchSource, presence: MapPresence | undefined) {
  if (!presence) return null
  const { data, ship, positions, locale } = source
  return projectPresenceMarker(presence, {
    world: {
      ...data.worldState,
      locations: data.locations,
      presences: positions ?? data.worldState.presences,
    } as unknown as MapWorldState,
    perspective: data.perspective ?? null,
    nextChapterState: null,
    followMode: mapState.followMode,
    perspectiveIsReader: mapState.selectedPerspectiveKind === 'reader',
    currentEvent: ship.currentEvt ?? null,
    currentSequence: data.sequence,
    locale,
  })
}

function people(source: SearchSource): ShipEntry[] {
  const { data, positions, locale, copy } = source
  const unknown = copy.ship.objectTracking.unknownPosition
  const bodies = new Map(data.worldState.bodies.map((body) => [body.originalCharacterId, body.id]))
  const present = new Map((positions ?? data.worldState.presences).map((p) => [p.entityId, p]))
  const locations = new Map(data.locations.map((place) => [place.id, place.name]))
  return data.worldState.characters.map((character) => {
    const label = displayName(character.canonicalName, locale)
    const presence = present.get(bodies.get(character.id) ?? '')
    return {
      key: 'character:' + character.id,
      kind: 'character',
      label,
      detail: locations.get(presence?.locationId ?? '') ?? unknown,
      terms: foldSearch(label + ' ' + character.canonicalName),
      open() {
        const marker = locateCharacter(source, presence as MapPresence | undefined)
        if (marker?.tierId && marker.locationId) openPlace(marker.tierId, marker.locationId)
        else mapState.selectTier(null)
        mapState.openExplainPanel(
          marker
            ? characterDetails(marker, copy)
            : {
                kind: 'character',
                bodyId: bodies.get(character.id),
                subject: label,
                location: unknown,
                tier: copy.perspectiveUi.outsideTier,
                certainty: 'UNKNOWN',
                temporalLabel: copy.perspectiveUi.unknownStatus,
                source: unknown,
                observedAt: '—',
                knowledgeState: 'unknown',
                profileSlug: character.slug,
              },
        )
      },
    }
  })
}

export function shipEntries(source: SearchSource): ShipEntry[] {
  const { ship, data, locale, copy } = source
  const objects = ship.importantObjects.map((object) => ({
    key: 'object:' + object.id,
    kind: 'object' as const,
    label: object.canonicalName,
    terms: foldSearch(object.canonicalName),
    detail: object.location?.name ?? copy.ship.objectTracking.unknownPosition,
    open() {
      mapState.showEntities = true
      if (mapState.filters.entityType === 'characters') mapState.setEntityTypeFilter('all')
      ship.handleTrackingSelect('object:' + object.id)
      mapState.openExplainPanel(objectDetails(object, copy))
    },
  }))
  const events = data.events.map((event, index) => {
    const label = eventTitle(event.title, locale)
    const detail = (locale === 'fr' ? 'Chapitre ' : 'Chapter ') + event.chapter.number
    return {
      key: 'event:' + event.id,
      kind: 'event' as const,
      label,
      detail,
      terms: foldSearch(label + ' ' + detail),
      open: () => void ship.selectEventIndex(index),
    }
  })
  return [...places(source), ...people(source), ...objects, ...events]
}
