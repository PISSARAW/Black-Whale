import { describe, it, expect } from 'vitest'
import { panelFor, returnPath } from './panels'

describe('Theory workspace panels', () => {
  it('only opens a secondary view when requested', () => {
    for (const key of ['register', 'analysis', 'duel', 'dossier-sources'] as const) {
      expect(panelFor(key, '')).toBe('')
      expect(panelFor(key, 'main-content')).toBe('')
    }
    expect(panelFor('register', 'register')).toBe('results')
    expect(panelFor('analysis', 'analysis')).toBe('comparison')
    expect(panelFor('dossier-sources', 'dossier-sources')).toBe('dossier-sources')
  })
  it('routes links into the correct panel even after a fresh load', () => {
    expect(panelFor('register', 'bw-002', true)).toBe('results')
    expect(panelFor('register', 'hunter-earth')).toBe('results')
    expect(panelFor('register', 'resources', true)).toBe('resources')
    expect(panelFor('register', '', true)).toBe('results')
    for (const name of ['graph', 'cases', 'scenes', 'comparison', 'duel'])
      expect(panelFor('analysis', name)).toBe(name)
    expect(panelFor('analysis', 'results')).toBe('')
    expect(panelFor('duel', 'graph')).toBe('duel')
  })
  it('keeps the active tracks, chapter and language when closing', () => {
    const page = (path: string) => new URL(path, 'https://example.test')
    const book = '/fr/mysteries/silent-majority?chapter=410&track=bw-002&compare=bw-006'
    const duel = '/theories/arena?chapter=410&a=bw-002&b=bw-006'
    expect(returnPath(page(book + '#context'), 'dossier-sources')).toBe(book)
    expect(returnPath(page(duel + '#scenes'), 'analysis')).toBe(duel)
    expect(returnPath(page('/fr/theories?chapter=410&view=detail&q=foo#results'), 'register')).toBe(
      '/fr/theories?chapter=410',
    )
    expect(returnPath(page('/theories#register'), 'register')).toBe('/theories')
  })
})
