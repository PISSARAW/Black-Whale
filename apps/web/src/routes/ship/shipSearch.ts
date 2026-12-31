import { publicText } from '$lib/i18n/publicText'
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
import { foldSearch } from '@black-whale/archive/search/text'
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

function translated(source: SearchSource, label: string) {
  return publicText(label, source.locale, source.data.localizedContent)
}

function placePin(
  place: PageData['locations'][number] | undefined,
  locations: Map<string, PageData['locations'][number]>,
) {
  const deck = resolveTierSlug(place, locations)
  return place && deck ? { deck, slug: place.slug } : undefined
}

function places(source: SearchSource): ShipEntry[] {
  const { data, copy } = source
  const locations = new Map(data.locations.map((place) => [place.id, place]))
  const profiles = copy.ship.tiers as Record<string, { title: string }>
  return data.locations.flatMap((place) => {
    const deck = resolveTierSlug(place, locations)
    if (!deck || !profiles[deck] || place.type === 'UNKNOWN') return []
    const label = translated(source, place.name)
    const detail = profiles[deck].title
    const alias = data.routeAtlas.places.find(
      (p) => p.location === place.slug && p.space === place.slug,
    )
    return [
      {
        key: 'place:' + place.slug,
        kind: 'place' as const,
        label,
        detail,
        pin: { deck, slug: place.slug },
        aliases: [place.name, alias?.name ?? '', alias?.nameFr ?? ''],
        terms: foldSearch(
          [
            label,
            place.name,
            place.slug,
            alias?.name,
            alias?.nameFr,
            detail,
            translated(source, detail),
          ].join(' '),
        ),
        open: () => openPlace(deck, place.slug),
      },
    ]
  })
}

export function locateCharacter(source: SearchSource, presence: MapPresence | undefined) {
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
  const locations = new Map(data.locations.map((place) => [place.id, place]))
  return data.worldState.characters.map((character) => {
    const label = displayName(character.canonicalName, locale)
    const presence = present.get(bodies.get(character.id) ?? '')
    const place = locations.get(presence?.locationId ?? '')
    const detail = place ? translated(source, place.name) : unknown
    return {
      key: 'character:' + character.id,
      kind: 'character',
      label,
      detail,
      pin: placePin(place, locations),
      terms: foldSearch(
        [label, character.canonicalName, translated(source, label), detail].join(' '),
      ),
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
  const locations = new Map(data.locations.map((place) => [place.id, place]))
  const objects = ship.importantObjects.map((object) => ({
    key: 'object:' + object.id,
    kind: 'object' as const,
    label: object.canonicalName,
    pin: placePin(locations.get(object.location?.id ?? ''), locations),
    terms: foldSearch([object.canonicalName, translated(source, object.canonicalName)].join(' ')),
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
      terms: foldSearch([label, translated(source, label), event.title, detail].join(' ')),
      open: () => void ship.selectEventIndex(index),
    }
  })
  return [...places(source), ...people(source), ...objects, ...events]
}
