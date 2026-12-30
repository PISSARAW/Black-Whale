import { createContext } from 'svelte'
import type { PageData } from './$types'

// Keep only the controls in history. The server supplies the visible records.
export type CoverageView = {
  chapter: number | null
  cumulative: boolean
  citations: boolean
  missing: boolean
  states: boolean
  method: boolean
  category: keyof PageData['report']['counts'] | null
  resources: boolean
}

export const [getCoverageView, setCoverageView] = createContext<CoverageView>()
