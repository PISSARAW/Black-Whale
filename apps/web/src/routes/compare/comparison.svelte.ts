import { untrack } from 'svelte'
import { goto } from '$app/navigation'
import type { PageData } from './$types'
import { displayName } from '$lib/utils/displayNames'
import type { Locale } from '$lib/i18n'
import type { Messages } from '$lib/i18n/messages/types'
import { projectMarkers, type MapMarker } from './markers'
type Difference = PageData['comparison'][number]
type Perspective = NonNullable<PageData['leftPerspective']>
interface Source {
  readonly data: PageData
  readonly url: URL
  readonly locale: Locale
  readonly messages: Messages
}

export function createComparison(source: Source) {
  const data = $derived(source.data)
  let selectedEventId = $state(untrack(() => data.selectedEventId || ''))
  let selectedLeft = $state(untrack(() => data.selectedLeft || ''))
  let selectedRight = $state(untrack(() => data.selectedRight || ''))
  let compareCanonical = $state(untrack(() => Boolean(data.compareCanonical)))
  let differencesOnly = $state(Boolean(source.url.searchParams.get('diffOnly') === '1'))
  let zoom = $state(untrack(() => data.sync.zoom || 1))
  let tier = $state(untrack(() => data.sync.tier || 'tier-1'))
  let zone = $state(untrack(() => data.sync.zone || ''))
  let selectedSubject = $state(untrack(() => data.sync.subject || ''))
  let snapKey = $state(0)
  let lastSnapSubject = $state('')

  const tiers = ['tier-1', 'tier-2', 'tier-3', 'tier-4', 'tier-5']
  // The id drives the dimension lookup; only the label is translated.
  const filters = $derived([
    { id: 'all', label: source.messages.compare.filters.all },
    { id: 'identities', label: source.messages.compare.filters.identities },
    { id: 'positions', label: source.messages.compare.filters.positions },
    { id: 'statuses', label: source.messages.compare.filters.statuses },
    { id: 'abilities', label: source.messages.compare.filters.abilities },
    { id: 'affiliations', label: source.messages.compare.filters.affiliations },
    { id: 'events', label: source.messages.compare.filters.events },
  ])
  let activeFilter = $state('all')

  const locations = $derived(data.worldState?.locations || [])
  const differences = $derived(data.comparison || [])
  const canonicalTruth = $derived(data.canonicalTruth || { facts: [], positions: {} })

  const eventLabel = $derived(data.events.find((event) => event.id === selectedEventId))

  const baseMarkers = $derived(
    projectMarkers(data.worldState, source.locale, source.messages.compare.unknownLocation),
  )
  const entitiesInView = $derived(
    baseMarkers.filter((item) => (!tier || item.tier === tier) && (!zone || item.zone === zone)),
  )
  const zonesInTier = $derived(
    locations.filter((location) => location.slug?.startsWith(tier) && location.type !== 'TIER'),
  )

  const scopedMarkers = $derived(
    baseMarkers.filter((marker) => marker.tier === tier && (!zone || marker.zone === zone)),
  )

  function codeWeight(code: '=' | '←' | '→' | '≠' | '~' | '⏱') {
    if (code === '≠') return 5
    if (code === '⏱') return 4
    if (code === '←' || code === '→') return 3
    if (code === '~') return 2
    return 1
  }

  function differenceCode(diff: Difference): '=' | '←' | '→' | '≠' | '~' | '⏱' {
    if (diff.dimension === 'EVENT') return '⏱'
    return pickCode(diff)
  }

  const subjectCodeMap = $derived.by(() => {
    // Local lookup built and consumed inside this function.
    const map = new Map<string, '=' | '←' | '→' | '≠' | '~' | '⏱'>()

    for (const diff of differences) {
      const subjectId = diff.subjectId
      if (!subjectId) continue

      const code = differenceCode(diff)
      const existing = map.get(subjectId) || '='

      if (codeWeight(code) > codeWeight(existing)) {
        map.set(subjectId, code)
      }
    }

    return map
  })

  function markerLabel(
    marker: MapMarker,
    perspective: Perspective | null,
    mode: 'left' | 'right' | 'reader',
  ) {
    if (mode === 'reader') return marker.name
    if (!perspective) return marker.name

    const observerId = perspective.observer?.characterId
    if (observerId && marker.subjectId === observerId) return marker.name

    const facts = (perspective.knownFacts || []).filter(
      (fact) => fact.subjectId === marker.subjectId || fact.subjectId === marker.bodyId,
    )
    if (facts.some((fact) => fact.epistemicState === 'KNOWN')) return marker.name
    if (facts.length > 0) return source.messages.compare.assumedIdentity
    return source.messages.compare.unknownIndividual
  }

  const leftMapMarkers = $derived(
    scopedMarkers.map((marker) => ({
      ...marker,
      label: markerLabel(marker, data.leftPerspective, 'left'),
      code: subjectCodeMap.get(marker.subjectId) || '=',
      selected: marker.subjectId === selectedSubject,
    })),
  )

  const rightMapMarkers = $derived(
    scopedMarkers.map((marker) => ({
      ...marker,
      label: markerLabel(marker, data.rightPerspective, 'right'),
      code: subjectCodeMap.get(marker.subjectId) || '=',
      selected: marker.subjectId === selectedSubject,
    })),
  )

  const readerMapMarkers = $derived(
    scopedMarkers.map((marker) => ({
      ...marker,
      label: markerLabel(marker, null, 'reader'),
      code: subjectCodeMap.get(marker.subjectId) || '=',
      selected: marker.subjectId === selectedSubject,
    })),
  )

  const focusMarker = $derived(
    scopedMarkers.find((marker) => marker.subjectId === selectedSubject) ||
      scopedMarkers[0] || { x: 500, y: 300 },
  )

  const canonicalRows = $derived.by(() => {
    if (!compareCanonical) return []
    const facts = (canonicalTruth.facts || []).filter((fact) => fact.subjectId === selectedSubject)
    const objectivePosition = canonicalTruth.positions?.[selectedSubject]
    const rows = facts.map((fact) => ({
      type: source.messages.compare.rowTypes.canonicalFact,
      key: fact.predicate,
      value: formatValue(fact.value),
    }))

    if (objectivePosition) {
      rows.unshift({
        type: source.messages.compare.rowTypes.actualPosition,
        key: 'locationId',
        value: objectivePosition.locationId || source.messages.compare.unknownValue,
      })
    }

    return rows
  })

  $effect(() => {
    if (!selectedSubject && entitiesInView.length > 0) {
      selectedSubject = entitiesInView[0].subjectId
    }
  })

  $effect(() => {
    if (!selectedSubject || selectedSubject === lastSnapSubject) return
    lastSnapSubject = selectedSubject
    snapKey += 1
  })

  function getCharacterName(id: string) {
    return (
      displayName(
        data.characters.find((character) => character.id === id)?.canonicalName,
        source.locale,
      ) || id
    )
  }

  function buildUrl() {
    const url = new URL(source.url)
    if (selectedEventId) url.searchParams.set('eventId', selectedEventId)
    if (selectedLeft) url.searchParams.set('left', selectedLeft)
    if (selectedRight) url.searchParams.set('right', selectedRight)
    url.searchParams.set('zoom', String(zoom))
    url.searchParams.set('tier', tier)
    if (zone) url.searchParams.set('zone', zone)
    else url.searchParams.delete('zone')
    if (selectedSubject) url.searchParams.set('subject', selectedSubject)
    else url.searchParams.delete('subject')
    if (compareCanonical) url.searchParams.set('canonical', '1')
    else url.searchParams.delete('canonical')
    if (differencesOnly) url.searchParams.set('diffOnly', '1')
    else url.searchParams.delete('diffOnly')
    return url
  }

  function submitFetch() {
    goto(buildUrl().toString(), { keepFocus: true })
  }

  function syncState(replaceState = true) {
    goto(buildUrl().toString(), { keepFocus: true, replaceState })
  }

  function selectEntity(subjectId: string) {
    selectedSubject = subjectId
    syncState(true)
  }

  function pickCode(diff: Difference): '=' | '←' | '→' | '≠' | '~' | '⏱' {
    if (diff.differenceType === 'LEFT_ONLY') return '←'
    if (diff.differenceType === 'RIGHT_ONLY') return '→'
    if (diff.differenceType === 'CONTRADICTION') return '≠'
    if (diff.differenceType === 'CONFIDENCE_GAP') return '~'
    return '='
  }

  function formatValue(value: unknown) {
    if (value === undefined || value === null) return source.messages.compare.unknownValue
    if (typeof value === 'string') return value
    return JSON.stringify(value)
  }

  function matchesFilter(diff: Difference) {
    if (activeFilter === 'all') return true
    const byFilter: Record<string, string[]> = {
      identities: ['IDENTITY', 'EXISTENCE'],
      positions: ['POSITION'],
      statuses: ['BIOLOGICAL_STATE', 'BELIEF'],
      abilities: ['ABILITY'],
      affiliations: ['AFFILIATION'],
      events: ['EVENT'],
    }
    return (byFilter[activeFilter] || []).includes(diff.dimension)
  }

  const filteredDifferences = $derived(differences.filter((diff) => matchesFilter(diff)))

  function perspectiveRows(perspective: Perspective | null) {
    const facts = (perspective?.knownFacts || []).filter(
      (fact) => !selectedSubject || fact.subjectId === selectedSubject,
    )
    const labels = source.messages.compare.rowTypes
    const assessments = {
      corroborated: labels.corroboratedBelief,
      contradicted: labels.contestedBelief,
      unverified: labels.unverifiedBelief,
    }
    return facts.map((fact) => ({
      id: fact.id,
      type: fact.assessment
        ? assessments[fact.assessment]
        : fact.epistemicState === 'BELIEVED'
          ? labels.belief
          : labels.fact,
      key: fact.predicate,
      value: formatValue(fact.value),
      evidence: fact.evidence,
    }))
  }

  const canonicalBlockedBySpoiler = $derived(
    Boolean(data.spoilerLimit && eventLabel && eventLabel.chapter.number > data.spoilerLimit),
  )
  return {
    get selectedEventId() {
      return selectedEventId
    },
    set selectedEventId(value: typeof selectedEventId) {
      selectedEventId = value
    },
    get selectedLeft() {
      return selectedLeft
    },
    set selectedLeft(value: typeof selectedLeft) {
      selectedLeft = value
    },
    get selectedRight() {
      return selectedRight
    },
    set selectedRight(value: typeof selectedRight) {
      selectedRight = value
    },
    get compareCanonical() {
      return compareCanonical
    },
    set compareCanonical(value: typeof compareCanonical) {
      compareCanonical = value
    },
    get differencesOnly() {
      return differencesOnly
    },
    set differencesOnly(value: typeof differencesOnly) {
      differencesOnly = value
    },
    get zoom() {
      return zoom
    },
    set zoom(value: typeof zoom) {
      zoom = value
    },
    get tier() {
      return tier
    },
    set tier(value: typeof tier) {
      tier = value
    },
    get zone() {
      return zone
    },
    set zone(value: typeof zone) {
      zone = value
    },
    get selectedSubject() {
      return selectedSubject
    },
    get snapKey() {
      return snapKey
    },
    tiers,
    get filters() {
      return filters
    },
    get activeFilter() {
      return activeFilter
    },
    set activeFilter(value: typeof activeFilter) {
      activeFilter = value
    },
    get differences() {
      return differences
    },
    get eventLabel() {
      return eventLabel
    },
    get zonesInTier() {
      return zonesInTier
    },
    get leftMapMarkers() {
      return leftMapMarkers
    },
    get rightMapMarkers() {
      return rightMapMarkers
    },
    get readerMapMarkers() {
      return readerMapMarkers
    },
    get focusMarker() {
      return focusMarker
    },
    get canonicalRows() {
      return canonicalRows
    },
    getCharacterName,
    submitFetch,
    syncState,
    selectEntity,
    pickCode,
    formatValue,
    get filteredDifferences() {
      return filteredDifferences
    },
    perspectiveRows,
    get canonicalBlockedBySpoiler() {
      return canonicalBlockedBySpoiler
    },
    get entitiesInView() {
      return entitiesInView
    },
  }
}
