import { get } from 'svelte/store'
import { expect } from 'vitest'
import { clearRecent, recent, remember, withRecent } from '$lib/search/recent'
import type { SearchResponse, SearchResult } from '$lib/search/types'
import { recordPage } from '$lib/search/visit'

export function visit(path: string) {
  recordPage(new URL(path, 'https://example.test'))
}

function openEntry(item: SearchResult) {
  // A shared destination cannot identify which faction the visitor selected.
  if (item.kind === 'faction' || item.href === '/results') remember(item.id)
  else visit(item.href)
}

export function verifyHistory(response: SearchResponse) {
  const group = response.results.slice(0, response.ambiguousCount ?? 0)
  if (group.length < 2) return
  clearRecent()
  expect(withRecent(response, [])).toBe(response)
  visit('/about')
  visit('/fr/cite')
  const noise = get(recent).filter((entry) => !group.some((item) => item.id === entry.id))
  expect(withRecent(response, noise)).toBe(response)
  for (const [index, item] of group.entries()) {
    clearRecent()
    openEntry(item)
    const trail = [...get(recent), ...noise]
    const resolved = withRecent(response, trail)
    expect(resolved?.results[0]?.id, item.href).toBe(item.id)
    expect(resolved?.ambiguousCount).toBe(0)
    expect(resolved?.results.length).toBe(response.results.length)
    const expired = trail.map((entry) => ({ ...entry, at: entry.at - 31 * 60 * 1000 }))
    expect(withRecent(response, expired)).toBe(response)
    const other = group[(index + 1) % group.length]
    remember(other.id)
    expect(withRecent(response, get(recent))).toBe(response)
  }
  clearRecent()
}
