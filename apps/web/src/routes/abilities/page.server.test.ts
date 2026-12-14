import { describe, expect, it } from 'vitest'
import type { Cookies } from '@sveltejs/kit'
import { loadAbilityVisibility } from '$lib/server/ability-visibility'
import { SPOILER_COOKIE } from '$lib/server/spoiler'
import { load } from './+page.server'

/**
 * The cap, tested where it is applied rather than where it is decided.
 *
 * `ability-visibility.test.ts` already proves the index answers correctly.
 * That is not the failure this route had: the page used to enumerate the
 * client-side registry, so every technique in the archive reached the browser
 * whatever the reader had asked for, while a perfectly good filter sat unused
 * one import away. ADR-001 §1.3 F names the shape of it — the cap is applied by
 * hand in each loader, and one forgetting is one leak — so what needs holding
 * is the *wiring*, and only a test of the loader holds that.
 */

/** Just enough of a cookie jar for a loader that only ever reads one. */
function cookiesWith(cap: number | undefined): Cookies {
  return {
    get: (name: string) => (name === SPOILER_COOKIE && cap !== undefined ? String(cap) : undefined),
  } as unknown as Cookies
}

/** What the loader hands the page, once the `$types` wrapper is unwrapped. */
interface AbilitiesData {
  abilities: { id: string; sources: number[]; description: string; owner?: string }[]
  presentations: Array<{
    abilityId: string
    actions: Array<{
      entry: { source?: { kind: string; chapter?: number } }
    }>
  }>
  spoilerLimit: number | null
}

/**
 * The loader takes an event; this one only ever touches `cookies`.
 *
 * `PageServerLoad` types the return as a union with `void` — SvelteKit allows
 * a loader to return nothing — so the shape is restated here rather than every
 * assertion below being written around a `void` that cannot occur.
 */
async function run(cap: number | undefined): Promise<AbilitiesData> {
  return (await load({ cookies: cookiesWith(cap) } as never)) as unknown as AbilitiesData
}

describe('the abilities page and the reader who asked not to be spoiled', () => {
  it('lists the whole catalogue when no cap is set', async () => {
    const { abilities, spoilerLimit } = await run(undefined)

    expect(spoilerLimit).toBeNull()
    expect(abilities.length).toBeGreaterThan(0)
  })

  it('never sends an ability the cap withholds', async () => {
    const cap = 350
    const visibility = await loadAbilityVisibility()
    const { abilities, spoilerLimit } = await run(cap)

    expect(spoilerLimit).toBe(cap)
    for (const ability of abilities) {
      expect(visibility.isVisible(ability.id, cap), ability.id).toBe(true)
    }
  })

  it('withholds strictly more as the cap falls', async () => {
    const [everything, late, early] = await Promise.all([run(undefined), run(417), run(400)])

    // Not just "fewer": each is a subset of the one above it, which is what
    // makes the cap a reading position rather than a filter with moods.
    const ids = (result: AbilitiesData) => new Set(result.abilities.map((ability) => ability.id))
    const [all, someIds, fewIds] = [ids(everything), ids(late), ids(early)]

    expect(fewIds.size).toBeLessThan(someIds.size)
    expect(someIds.size).toBeLessThanOrEqual(all.size)
    for (const id of fewIds) expect(someIds.has(id), id).toBe(true)
    for (const id of someIds) expect(all.has(id), id).toBe(true)
  })

  it('shows the dated name and sources without leaking post-mortem Nen or owner data', async () => {
    const early = await run(350)
    const gum = early.abilities.find(({ id }) => id === 'bungee-gum')
    expect(gum?.description).toBe('')
    expect(gum?.owner).toBeUndefined()
    expect(gum?.sources).toContain(39)
    expect(gum?.sources).not.toContain(357)
    expect(JSON.stringify(early)).not.toContain('Before dying, Hisoka')
    expect(early.presentations).toEqual([])
    const full = await run(420)
    expect(full.abilities.find(({ id }) => id === 'bungee-gum')?.description).toContain(
      'Before dying, Hisoka',
    )
    expect(full.presentations.length).toBeGreaterThan(0)
  })

  it.each([
    ['without-you', 383],
    ['beyond-sacrificial-curse', 401],
  ] as const)('makes %s searchable at the documented reveal, not before', async (slug, chapter) => {
    const earlier = await run(chapter - 1)
    expect(earlier.abilities.some(({ id }) => id === slug)).toBe(false)
    const current = await run(chapter)
    expect(current.abilities.find(({ id }) => id === slug)?.sources).toContain(chapter)
  })

  it('never sends a source chapter beyond the reader cap', async () => {
    const cap = 400
    const { abilities, presentations } = await run(cap)
    for (const ability of abilities) {
      expect(
        ability.sources.every((chapter) => chapter <= cap),
        ability.id,
      ).toBe(true)
      expect(ability.sources).toEqual([...ability.sources].sort((left, right) => left - right))
    }
    for (const presentation of presentations) {
      expect(
        presentation.actions.every(
          ({ entry }) => entry.source?.kind !== 'chapter' || (entry.source.chapter ?? 0) <= cap,
        ),
        presentation.abilityId,
      ).toBe(true)
    }
  })

  it('treats a cookie that is not a chapter number as no cap at all', async () => {
    // The cookie is client-controlled. `NaN` used to reach the comparison,
    // where every answer is false — a reader could empty the page by editing it.
    const junk = (await load({
      cookies: { get: () => 'not-a-number' } as unknown as Cookies,
    } as never)) as unknown as AbilitiesData

    expect(junk.abilities.length).toBe((await run(undefined)).abilities.length)
  })
})
