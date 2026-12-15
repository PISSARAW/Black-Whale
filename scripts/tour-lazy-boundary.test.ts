import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const ROUTE = 'apps/web/src/routes/tour/+page.svelte'
const VISIT = 'apps/web/src/routes/tour/tourVisit.svelte.ts'
const EXPERIENCE = 'apps/web/src/routes/tour/TourPageExperience.svelte'

describe('the tour loading boundary', () => {
  it('keeps the blueprint-bearing experience out of the route entry', () => {
    const route = readFileSync(ROOT + ROUTE, 'utf8')
    expect(route).toContain("import('./TourPageExperience.svelte')")
    expect(route).not.toMatch(/^\s*import\s+.*TourPageExperience/m)
    expect(route.split(/\r?\n/).length).toBeLessThanOrEqual(80)
  })

  it('loads the ship and its navigation only inside the lazy experience', () => {
    const experience = readFileSync(ROOT + EXPERIENCE, 'utf8')
    const visit = readFileSync(ROOT + VISIT, 'utf8')
    const route = readFileSync(ROOT + ROUTE, 'utf8')
    expect(route).not.toMatch(/tourVisit|tourReadouts|tour\/blueprint/)
    expect(experience).toContain("import { theShip } from '$lib/tour/blueprint'")
    expect(experience).toContain("import { createTourVisit } from './tourVisit.svelte'")
    expect(visit).toContain('crossingsOn(ship, tierId)')
    expect(visit).toContain('deckOf(ship, tierId)')
    expect(experience).toContain('const ship = theShip()')
  })
})
