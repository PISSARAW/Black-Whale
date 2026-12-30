import { describe, expect, it } from 'vitest'
import { voyageChapter, voyageIndex } from '$lib/server/voyage'
import { sceneCount, voyageNumbers } from '$lib/server/voyageFixture'
import { indexChapters, initialView, matchingChapters } from './search'

describe.each(['fr', 'en'] as const)('Chapter guide search in %s', (locale) => {
  it('uses the same visible scenes, events and powers as the reader', async () => {
    const data = await voyageIndex({ locale }, true)
    const index = indexChapters(data)
    const view = initialView()
    const find = (query: string) =>
      matchingChapters(index, { ...view, query }, []).map((c) => c.number)
    expect(find('')).toEqual(voyageNumbers)
    expect(data.chapters.reduce((sum, chapter) => sum + chapter.count, 0)).toEqual(sceneCount)
    expect(find('Ch. 359')).toContain(359)
    expect(find('Woody 1014')).toContain(359)
    const chapter = (await voyageChapter('369', { locale }))!
    expect(find(chapter.scenes[0].text)).toContain(369)
    expect(find(chapter.abilities[0].name)).toContain(369)
    expect(find(chapter.events[0].title)).toContain(369)
    if (locale === 'fr') expect(find('depart')).toContain(359)
    expect(find('gantai')).toEqual(expect.arrayContaining([382, 383]))
    const limited = { ...view, person: 'gantai', saved: true, descending: true }
    expect(matchingChapters(index, limited, [359, 382, 383]).map((c) => c.number)).toEqual([
      383, 382,
    ])
    expect(matchingChapters(index, limited, [359])).toEqual([])
  })
  it('does not send later revelations to the search field or expose hidden bookmarks', async () => {
    const data = await voyageIndex({ locale, limit: 393 }, true)
    const index = indexChapters(data)
    const lateRows = index.filter((row) => row.chapter.number >= 392)
    expect(JSON.stringify(lateRows)).not.toMatch(/bonolenov|false-hisoka|impost/i)
    expect(matchingChapters(index, { ...initialView(), saved: true }, [394, 405])).toEqual([])
    expect(index.at(-1)?.chapter.number).toBe(393)
    expect(await voyageIndex({ locale, limit: 358 }, true)).toEqual({
      chapters: [],
      characters: [],
    })
  })
})
