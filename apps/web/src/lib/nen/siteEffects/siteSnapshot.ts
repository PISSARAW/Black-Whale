import { goto } from '$app/navigation'
import { mapState } from '$lib/state/mapState.svelte'

type MediaSnapshot = {
  element: HTMLMediaElement
  paused: boolean
  currentTime: number
  controls: boolean
}
export type SiteSnapshot = {
  url: string
  scrollX: number
  scrollY: number
  activeElement: HTMLElement | null
  media: MediaSnapshot[]
  map: {
    currentZoomLevel: typeof mapState.currentZoomLevel
    selectedTier: typeof mapState.selectedTier
    selectedLocationId: typeof mapState.selectedLocationId
    selectedPerspectiveId: typeof mapState.selectedPerspectiveId
    selectedPerspectiveKind: typeof mapState.selectedPerspectiveKind
    selectedPerspectiveName: typeof mapState.selectedPerspectiveName
    followMode: typeof mapState.followMode
    compareWithReader: boolean
    explainPanelOpen: boolean
    explainTarget: typeof mapState.explainTarget
    currentEventIndex: number
    factions: string[]
    showUnknownPositions: boolean
  }
}
export function captureSiteState(): SiteSnapshot | null {
  if (typeof window === 'undefined' || typeof document === 'undefined') return null
  return {
    url: `${window.location.pathname}${window.location.search}${window.location.hash}`,
    scrollX: window.scrollX,
    scrollY: window.scrollY,
    activeElement: document.activeElement instanceof HTMLElement ? document.activeElement : null,
    media: Array.from(document.querySelectorAll<HTMLMediaElement>('audio, video')).map(
      (element) => ({
        element,
        paused: element.paused,
        currentTime: element.currentTime,
        controls: element.controls,
      }),
    ),
    map: {
      currentZoomLevel: mapState.currentZoomLevel,
      selectedTier: mapState.selectedTier,
      selectedLocationId: mapState.selectedLocationId,
      selectedPerspectiveId: mapState.selectedPerspectiveId,
      selectedPerspectiveKind: mapState.selectedPerspectiveKind,
      selectedPerspectiveName: mapState.selectedPerspectiveName,
      followMode: mapState.followMode,
      compareWithReader: mapState.compareWithReader,
      explainPanelOpen: mapState.explainPanelOpen,
      explainTarget: mapState.explainTarget ? { ...mapState.explainTarget } : null,
      currentEventIndex: mapState.currentEventIndex,
      factions: [...mapState.filters.factions],
      showUnknownPositions: mapState.filters.showUnknownPositions,
    },
  }
}

function applyMapSnapshot(snapshot: SiteSnapshot['map']) {
  mapState.currentZoomLevel = snapshot.currentZoomLevel
  mapState.selectedTier = snapshot.selectedTier
  mapState.selectedLocationId = snapshot.selectedLocationId
  mapState.selectedPerspectiveId = snapshot.selectedPerspectiveId
  mapState.selectedPerspectiveKind = snapshot.selectedPerspectiveKind
  mapState.selectedPerspectiveName = snapshot.selectedPerspectiveName
  mapState.followMode = snapshot.followMode
  mapState.compareWithReader = snapshot.compareWithReader
  mapState.explainPanelOpen = snapshot.explainPanelOpen
  mapState.explainTarget = snapshot.explainTarget ? { ...snapshot.explainTarget } : null
  mapState.currentEventIndex = snapshot.currentEventIndex
  mapState.filters.factions = [...snapshot.factions]
  mapState.filters.showUnknownPositions = snapshot.showUnknownPositions
}

export function restoreSiteState(snapshot: SiteSnapshot | null) {
  if (!snapshot || typeof window === 'undefined' || typeof document === 'undefined') return

  const finishRestoration = () => {
    applyMapSnapshot(snapshot.map)
    for (const media of snapshot.media) {
      if (!media.element.isConnected) continue
      media.element.controls = media.controls
      if (Number.isFinite(media.currentTime)) media.element.currentTime = media.currentTime
      if (media.paused) media.element.pause()
      else void media.element.play().catch(() => undefined)
    }
    window.requestAnimationFrame(() => {
      window.scrollTo({ left: snapshot.scrollX, top: snapshot.scrollY, behavior: 'auto' })
      if (snapshot.activeElement?.isConnected) snapshot.activeElement.focus({ preventScroll: true })
    })
  }

  applyMapSnapshot(snapshot.map)
  const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`
  if (currentUrl !== snapshot.url) {
    void goto(snapshot.url, { replaceState: true, keepFocus: true, noScroll: true })
      .then(finishRestoration)
      .catch(finishRestoration)
  } else finishRestoration()
}
