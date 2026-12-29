import type { Snippet } from 'svelte'

type Tab = { id: string; fr: string; en: string }
export type Panel = Snippet<[string]>

const catalogue = [
  { id: 'results', fr: 'Catalogue', en: 'Catalogue' },
  { id: 'discover', fr: 'Découvrir', en: 'Discover' },
  { id: 'resources', fr: 'Ressources', en: 'Resources' },
]
const setup = { id: 'duel', fr: 'Configurer', en: 'Setup' }
const sections: Record<string, Tab[]> = {
  register: catalogue,
  'dossier-sources': [
    { id: 'dossier-sources', fr: 'Pistes et sources', en: 'Theories and sources' },
    { id: 'context', fr: 'Dossier', en: 'Topic' },
  ],
  analysis: [
    { id: 'comparison', fr: 'Analyse', en: 'Analysis' },
    { id: 'cases', fr: 'Arguments', en: 'Arguments' },
    { id: 'scenes', fr: 'Scènes', en: 'Scenes' },
    { id: 'graph', fr: 'Graphe', en: 'Graph' },
    setup,
  ],
  duel: [setup],
}

export type WorkspaceKey = 'register' | 'dossier-sources' | 'analysis' | 'duel'
export function panelTabs(key: WorkspaceKey) {
  return sections[key]
}

export function panelFor(key: WorkspaceKey, fragment: string, filtered = false) {
  const tabs = panelTabs(key)
  if (tabs.some((t) => t.id === fragment)) return fragment
  if (fragment === key || (key === 'duel' && sections.analysis.some((t) => t.id === fragment)))
    return tabs[0].id
  if (key === 'register' && (filtered || fragment === 'hunter-earth')) return 'results'
  return ''
}

export function returnPath(url: URL, key: WorkspaceKey) {
  if (key !== 'register') return url.pathname + url.search
  const chapter = url.searchParams.get('chapter')
  return url.pathname + (chapter ? '?chapter=' + encodeURIComponent(chapter) : '')
}
