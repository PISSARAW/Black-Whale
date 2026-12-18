import type { WorldPositionRow } from '$lib/worldPositions'
import type { Locale } from '$lib/i18n/config'
import type { MapPresence } from './types'

export type PositionFilter = 'ALL' | WorldPositionRow['status'] | null

export const positionCopy = {
  fr: {
    toggle: 'Reconstruire les positions',
    note: 'Les hypothèses apparaissent sur la carte. Ouvrez un repère pour consulter les indices.',
    empty: 'Aucun résultat pour ce niveau de certitude.',
    unmapped: 'Sans repère sur la carte',
    chapters: 'Ch.',
    labels: {
      ALL: 'Tous les niveaux',
      CONFIRMED: 'Attestée',
      PROBABLE: 'Déduite',
      POSSIBLE: 'Supposée',
      LAST_KNOWN: 'Dernière position connue',
      UNKNOWN: 'Inconnue',
      CONFLICT: 'Contradiction',
    },
    reasons: {
      explicit: 'Le catalogue situe ce personnage ici à cet instant.',
      persistence:
        'Une observation antérieure suggère cette position. Un déplacement reste possible.',
      interpolation:
        'Même lieu avant et après cet instant. Une sortie suivie d’un retour reste possible.',
      'last-known': 'Le dernier lieu connu ne garantit pas la présence actuelle.',
      conflict: 'Les indications de position sont incompatibles.',
      unknown: 'Les indices ne permettent pas de situer ce personnage.',
    },
  },
  en: {
    toggle: 'Reconstruct positions',
    note: 'The map includes hypotheses. Select a marker to review the evidence.',
    empty: 'No results for this certainty level.',
    unmapped: 'No map marker',
    chapters: 'Ch.',
    labels: {
      ALL: 'All levels',
      CONFIRMED: 'Confirmed',
      PROBABLE: 'Inferred',
      POSSIBLE: 'Possible',
      LAST_KNOWN: 'Last known position',
      UNKNOWN: 'Unknown',
      CONFLICT: 'Conflict',
    },
    reasons: {
      explicit: 'The catalogue places the character here at this point.',
      persistence: 'An earlier sighting suggests this position. The person may have moved.',
      interpolation:
        'The same place was recorded before and after this moment. The person could have left and returned.',
      'last-known': 'The last known location does not establish a current presence.',
      conflict: 'The location reports are incompatible.',
      unknown: 'There is too little evidence to place this character.',
    },
  },
}

export function positionVisual(row: WorldPositionRow, locale: Locale) {
  const copy = positionCopy[locale]
  const chapters = row.chapters.length ? ` · ${copy.chapters} ${row.chapters.join(', ')}` : ''
  const review = locale === 'fr' ? row.review : undefined
  const refs = row.references?.length ? ' · ' + row.references.join(', ') : chapters
  const colors = {
    CONFIRMED: '#55d1e2',
    PROBABLE: '#f0b75e',
    POSSIBLE: '#d7acf9',
    LAST_KNOWN: '#e47f61',
    UNKNOWN: '#8a9798',
    CONFLICT: '#8a9798',
  }
  return {
    color: colors[row.status],
    label: copy.labels[row.status],
    detail: review
      ? review + refs
      : (row.method === 'explicit' && row.status !== 'CONFIRMED'
          ? locale === 'fr'
            ? 'Les indices de la scène suggèrent ce lieu.'
            : 'Scene evidence suggests this location.'
          : copy.reasons[row.method]) + chapters,
  }
}

/** Reader-only overlay. Null means use the original map projection unchanged. */
export function reconstructedPositions(
  rows: readonly WorldPositionRow[] | undefined,
  filter: PositionFilter,
  reader: boolean,
): MapPresence[] | null {
  if (!reader || !filter || !rows?.length) return null
  return rows
    .filter((row) => filter === 'ALL' || filter === row.status)
    .map((row) => ({
      id: 'reconstruction-' + row.bodyId,
      entityId: row.bodyId,
      entityType: 'BODY',
      locationId: ['UNKNOWN', 'CONFLICT', 'LAST_KNOWN'].includes(row.status)
        ? undefined
        : (row.locationId ?? undefined),
      fromEventId: '',
      precision: 'UNKNOWN',
      certainty: row.status,
      reconstruction: row,
    }))
}
