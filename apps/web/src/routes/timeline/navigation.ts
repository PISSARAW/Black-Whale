import { dayOf } from '@black-whale/domain'
import { VOYAGE_DURATION_DAYS } from '$lib/voyageTime'
import type { PageData } from './$types'

export type Chapter = PageData['chapters'][number]
export type Scene = { event: Chapter['events'][number]; chapter: Chapter }

export function voyageDay(hours: number | null) {
  if (hours === null || !Number.isFinite(hours) || hours < 0) return null
  const day = dayOf(hours)
  return day <= VOYAGE_DURATION_DAYS ? day : null
}

export function deckAt(location?: string | null) {
  const match = location?.match(/^tier-([1-5])(?:-|$)/)
  return match ? Number(match[1]) : null
}

export function roomAt(location?: string | null) {
  return location?.match(/-room-(\d{4})(?:-|$)/)?.[1]
}

export function anchors(items: Scene[]) {
  const days = new Map<number, Scene>()
  for (const item of items) {
    const day = voyageDay(item.event.occurredAtHours)
    if (day !== null && !days.has(day)) days.set(day, item)
  }
  return [...days].sort(([a], [b]) => a - b)
}

export function peopleIn(chapters: Chapter[]) {
  const people = new Map<string, { name: string; count: number }>()
  for (const chapter of chapters) {
    for (const event of chapter.events) {
      for (const person of event.art?.participants ?? []) {
        const count = (people.get(person.id)?.count ?? 0) + 1
        people.set(person.id, { name: person.name, count })
      }
    }
  }
  return [...people].sort(([, a], [, b]) => a.name.localeCompare(b.name))
}

// The card at the reading line changes even when a summary changes height.
// Binary search avoids measuring every card on each scroll tick.
export function followCards(node: HTMLElement, change: (id: string) => void) {
  let cards = node.querySelectorAll<HTMLElement>('[data-scene]')
  let frame = 0
  function measure() {
    frame = 0
    const line = Math.min(innerHeight * 0.45, 290)
    let low = 0
    let high = cards.length
    while (low < high) {
      const mid = (low + high) >>> 1
      if (cards[mid]!.getBoundingClientRect().top <= line) low = mid + 1
      else high = mid
    }
    const end = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2
    const card = cards[end ? cards.length - 1 : Math.max(0, low - 1)]
    change(card?.dataset.scene ?? '')
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(measure)
  }
  const mutations = new MutationObserver(() => {
    cards = node.querySelectorAll<HTMLElement>('[data-scene]')
    schedule()
  })
  const resize = new ResizeObserver(schedule)
  mutations.observe(node, { childList: true, subtree: true })
  resize.observe(node)
  window.addEventListener('scroll', schedule, { passive: true })
  window.addEventListener('resize', schedule)
  schedule()
  return {
    destroy() {
      mutations.disconnect()
      resize.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    },
  }
}

// Keep the active chapter in view without scrolling the document or stealing focus.
export function followIndex(nav: HTMLElement) {
  function reveal() {
    const current = nav.querySelector<HTMLElement>('[aria-current]')
    if (!current || nav.matches(':focus-within')) return
    const box = current.getBoundingClientRect()
    const bounds = nav.getBoundingClientRect()
    if (box.top < bounds.top || box.bottom > bounds.bottom) {
      nav.scrollTop += box.top - bounds.top - nav.clientHeight / 3
    }
  }
  const observer = new MutationObserver(reveal)
  observer.observe(nav, {
    subtree: true,
    attributes: true,
    attributeFilter: ['aria-current'],
    childList: true,
  })
  reveal()
  return { destroy: () => observer.disconnect() }
}
