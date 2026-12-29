import type { Messages } from '$lib/i18n'
import type { TrackedObjectSnapshot } from '$lib/importantObjects'
import type { ExplainTarget } from '$lib/state/mapState.svelte'
import type { MapMarker } from './markerProjection'

export function characterDetails(marker: MapMarker, t: Messages): ExplainTarget {
  return {
    kind: 'character',
    bodyId: marker.id,
    subject: marker.perceivedIdentity,
    location: marker.locationLabel || t.perspectiveUi.unspecifiedLocation,
    tier: marker.tierLabel || t.perspectiveUi.outsideTier,
    certainty: marker.certainty || 'UNKNOWN',
    temporalLabel: marker.temporalLabel || t.perspectiveUi.unknownStatus,
    source: [marker.sourceLabel || t.mapUi.directObservation, marker.spotLabel]
      .filter(Boolean)
      .join(' · '),
    observedAt: marker.temporalDetail || marker.sinceLabel || '—',
    knowledgeState: marker.knowledgeState,
    profileSlug: marker.profileSlug,
  }
}

export function objectDetails(object: TrackedObjectSnapshot, t: Messages): ExplainTarget {
  const sighting = object.sighting
  const freshness = sighting?.certainty || 'unknown'
  return {
    kind: 'object',
    locationSlug: object.location?.slug,
    subject: object.canonicalName,
    value: object.location?.name || t.ship.objectTracking.unknownPosition,
    source: sighting?.note || object.description,
    observedAt: sighting ? t.ship.objectTracking.sinceChapter(sighting.fromChapter) : '—',
    freshness,
    knowledgeState: freshness === 'CONFIRMED' ? 'confirmed' : 'reported',
  }
}
