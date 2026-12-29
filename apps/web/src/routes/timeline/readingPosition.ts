import { SvelteURL } from 'svelte/reactivity'
import { replaceState } from '$app/navigation'
import { page } from '$app/state'
import type { viewQuery } from './viewState'

// Shallow navigation updates page.state, while page.url still describes the initial load.
export function readingSearch() {
  const state = page.state as { timelineSearch?: string }
  return state.timelineSearch ?? page.url.search
}

export function syncAddress(query: ReturnType<typeof viewQuery>, hash?: string) {
  const url = new SvelteURL(window.location.href)
  for (const [key, value] of Object.entries(query)) {
    if (value) url.searchParams.set(key, value)
    else url.searchParams.delete(key)
  }
  if (hash !== undefined) url.hash = hash
  if (url.href !== window.location.href)
    replaceState(url, { ...page.state, timelineSearch: url.search })
}

function align(row: HTMLElement) {
  // Include the day heading on the first stop. Do not hide it under the sticky portraits.
  const heading =
    row.matches('.journeys li:first-child') && row.closest('.band')?.previousElementSibling
  const target = heading || row
  target.scrollIntoView({ block: 'start', behavior: 'instant' })
  // Keep the controls at the foot of the workspace when selecting late events.
  const workspace = row.closest('.timeline-page')
  if (workspace) {
    const overflow = window.innerHeight - workspace.getBoundingClientRect().bottom
    if (overflow > 0) window.scrollBy({ top: -overflow, behavior: 'instant' })
  }
}

export function readingPosition(
  select: (id: string) => void,
  query: () => ReturnType<typeof viewQuery>,
) {
  let selectedAt: number | undefined
  let pinned: HTMLElement | null = null
  let frame = 0
  let pending = 0
  let last = 0
  let width = 0

  function release() {
    pinned = null
    cancelAnimationFrame(frame)
  }
  function releaseOnReading(event: Event) {
    // Operating a sticky control can resize the feed. Keep its explicit selection
    // until the reader actually scrolls or touches the list.
    const element = event.target
    if (element instanceof Element && element.closest('.reading-bar, .track-head, .timeline-tools'))
      return
    release()
  }
  function followScroll(id: string) {
    if (pinned?.isConnected) return
    const maxY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
    if (selectedAt !== undefined && Math.abs(window.scrollY - Math.min(selectedAt, maxY)) < 1)
      return
    selectedAt = undefined
    select(id)
    if (last === window.scrollY) return
    last = window.scrollY
    // Native scrolling can produce many updates, but must never add history entries.
    clearTimeout(pending)
    pending = window.setTimeout(() => {
      const row = sceneRow(id)
      if (row?.id && !pinned) syncAddress(query(), row.id)
    }, 120)
  }
  function settle() {
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(() => {
      if (!pinned?.isConnected) return
      align(pinned)
      selectedAt = window.scrollY
    })
  }
  function showAnchor(target: HTMLElement) {
    release()
    select(target.querySelector<HTMLElement>('[data-scene]')?.dataset.scene ?? '')
    clearTimeout(pending)
    pinned = target
    align(target)
    selectedAt = last = window.scrollY
    syncAddress(query(), target.id)
    settle()
  }
  function sceneRow(id: string) {
    return document
      .querySelector<HTMLElement>('[data-scene="' + CSS.escape(id) + '"]')
      ?.closest('li')
  }
  function jump(id: string) {
    const row = sceneRow(id)
    if (row) showAnchor(row)
  }
  function keepScene() {
    // Mobile browser chrome changes height during ordinary reading.
    if (width === window.innerWidth) return
    width = window.innerWidth
    // When lines wrap, the old pixel offset can be several chapters away.
    // Take the selection before the scroll observer measures the new layout.
    const current = document.querySelector<HTMLElement>('article[data-scene][aria-current="step"]')
    pinned = current?.closest('li') ?? pinned
    clearTimeout(pending)
    settle()
  }
  function mount(node: HTMLElement) {
    width = window.innerWidth
    const events = new AbortController()
    const options = { signal: events.signal, passive: true }
    window.addEventListener('wheel', release, options)
    window.addEventListener(
      'keydown',
      (event) => {
        if (['PageUp', 'PageDown', 'Home', 'End'].includes(event.key)) release()
      },
      options,
    )
    for (const type of ['touchstart', 'pointerdown', 'keydown'])
      window.addEventListener(type, releaseOnReading, options)
    window.addEventListener('resize', keepScene, options)
    window.addEventListener('load', settle, options)
    const resize = new ResizeObserver(settle)
    resize.observe(node)
    const target = document.getElementById(location.hash.slice(1))
    if (target?.closest('.reading-list')) {
      showAnchor(target)
      void document.fonts.ready.then(settle)
    }
    return () => {
      release()
      clearTimeout(pending)
      resize.disconnect()
      events.abort()
    }
  }
  return { followScroll, showAnchor, jump, mount }
}
