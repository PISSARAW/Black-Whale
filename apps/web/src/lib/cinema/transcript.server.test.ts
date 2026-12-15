import { describe, it, expect, vi } from 'vitest'
import { FILMS } from './catalog'
import { readCues, subtitleFiles, videoTranscript } from './transcript.server'
import { PUBLISHED_RELEASES } from './published.server'
import { GET as en } from '../../routes/cinema/subtitles/niveau-zero.en.vtt/+server'
import { GET as fr } from '../../routes/cinema/subtitles/niveau-zero.fr.vtt/+server'
import { localizeChapters } from './chapters'

vi.mock('$lib/server/effectiveLimit', () => ({
  cinemaLimit: (cookies: { limit?: number }) => cookies.limit,
}))
const morena = FILMS.find((f) => f.slug === 'morenas-game')!
const video = PUBLISHED_RELEASES['morenas-game'].film!
const download = (lang: 'fr' | 'en', limit?: number) =>
  lang === 'en'
    ? en({ cookies: { limit } } as unknown as Parameters<typeof en>[0])
    : fr({ cookies: { limit } } as unknown as Parameters<typeof fr>[0])

describe('Cinema subtitles', () => {
  it('preserves every timecode across both language tracks', () => {
    const times = (vtt: string) => vtt.split('\n').filter((l) => l.includes('-->'))
    expect(times(subtitleFiles.fr)).toEqual(times(subtitleFiles.en))
    const cues = readCues(subtitleFiles.fr)
    expect(cues).toHaveLength(246)
    expect(cues.every((c) => c.text && !c.text.includes('<') && c.start < 1574)).toBe(true)
    expect(cues[0].text).toContain('Borksen a disparu')
    expect(cues.at(-1)?.text).toContain('nouveaux alliés')
  })
  it.each(['en', 'fr'] as const)('serves %s WebVTT with the chapter gate', async (lang) => {
    const res = await download(lang, 410)
    expect(await res.text()).toBe(subtitleFiles[lang])
    expect(res.headers.get('content-language')).toBe(lang)
    await expect(download(lang, 409)).rejects.toMatchObject({ status: 404 })
  })
  it('rejects unrelated cuts', async () => {
    expect(
      videoTranscript(
        morena,
        { kind: 'youtube', full: true, video: { ...video, id: 'other' } },
        'fr',
      ),
    ).toBeNull()
    expect(videoTranscript(morena, { kind: 'youtube', full: false, video }, 'fr')).toBeNull()
  })
  it.each(['en', 'fr'] as const)(
    'extracts timed text from local %s trailers without NOTE blocks',
    (lang) => {
      for (const film of FILMS.filter((f) => f.trailer)) {
        const cues = videoTranscript(film, { kind: 'trailer' }, lang)
        expect(cues?.length).toBeGreaterThan(10)
        expect(
          cues?.every((c) => c.start < film.trailer!.seconds && !c.text.includes('NOTE')),
        ).toBe(true)
      }
    },
  )
  it('localizes the 22 named chapters without changing playback boundaries', () => {
    const titles = Object.values(PUBLISHED_RELEASES).flatMap((r) => r.film?.chapters.en ?? [])
    expect(titles).toHaveLength(22)
    for (const { film } of Object.values(PUBLISHED_RELEASES)) {
      if (!film) continue
      const { en, fr } = film.chapters
      expect(fr.map((c) => [c.start, c.end])).toEqual(en.map((c) => [c.start, c.end]))
      expect(localizeChapters(film.id, en).fr).toEqual(fr)
    }
    expect(video.chapters.fr[0].name).toBe('Le cortège')
    expect(localizeChapters('other', video.chapters.en).fr).toEqual(video.chapters.en)
  })
})
