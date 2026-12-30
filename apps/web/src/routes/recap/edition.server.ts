import type { Locale } from '$lib/i18n/config'
import {
  filmPath,
  filmPoster,
  filmTrailer,
  filmTrailerCaptions,
  readableFilms,
} from '$lib/cinema/catalog'
import { loadReading } from '$lib/server/reading'
import { network } from '$lib/server/warNetwork'
import { MORENA_STORY, parseStoryline, storylines, timelinePath } from '$lib/reading/storylines'
import { collectScenes } from '../timeline/parallel/score.server'
import { highlight } from './highlights.server'

const losses = new Set(
  '356.1 359.3 359.5 368.1 370.1 376.3 382.2 383.2 386.1 393.1 393.3 397.1 404.2 416.2 419.2 420.3'.split(
    ' ',
  ),
)
const missing = new Set(['378.2', '394.1', '407.0', '410.2'])
function change(code: string) {
  return missing.has(code) ? 'missing' : losses.has(code) ? 'loss' : ''
}
function cinema(chapter: number, locale: Locale) {
  return readableFilms(chapter).flatMap((f) => {
    if (!f.chapters || f.collection === 'music') return []
    const [first, end] = f.chapters
    return [
      {
        first,
        end,
        title: f.copy[locale].title,
        text: f.copy[locale].synopsis,
        poster: filmPoster(f),
        href: filmPath(f),
        trailer: f.trailer ? filmTrailer(f) : '',
        captions: f.trailer?.captions?.includes(locale) ? filmTrailerCaptions(f, locale) : '',
      },
    ]
  })
}
function access(id: string, chapter: number) {
  const story = parseStoryline(id)
  return story ? timelinePath(story, chapter) : '/timeline/parallel?chapter=' + chapter
}
export async function recapEdition(chapter: number, locale: Locale, requested: string | null) {
  const fr = locale === 'fr'
  const [{ score, panel }, graph, game] = await Promise.all([
    collectScenes(chapter, locale),
    network({ chapter, since: 340, actor: '', room: '', query: '', locale }),
    loadReading(MORENA_STORY, chapter, locale),
  ])
  const pilot = panel.stories.flatMap((t) => t.chapters.map((c) => [c.href, c] as const))
  const articles = new Map(pilot)
  const scenes = score.scenes.map((s) => {
    const note = articles.get(s.href)
    return {
      ...highlight(s, fr),
      title: note?.title ?? s.name,
      knowledge: note?.knowledge ?? [],
      relation: note?.relation ?? null,
      intersection: note?.intersection ?? null,
      change: change(s.code),
    }
  })
  const ids = new Set(scenes.map((s) => s.id))
  const topics = score.topics.map((t) => {
    const story = parseStoryline(t.id)
    const title = panel.stories.find((a) => a.id === t.id)?.title ?? t.label
    return { ...t, label: story ? storylines[story][locale] : t.label, title }
  })
  const active = topics.find((t) => t.id === requested)?.id ?? ''
  const facts = panel.edition.accounts.filter((a) => a.revealed <= chapter && ids.has(a.eventId))
  const ties = graph.edges.filter((e) => ids.has(e.event))
  return {
    fr,
    chapter,
    active,
    topics,
    scenes,
    edges: score.edges,
    cases: score.cases,
    facts,
    ties,
    timelineHref: access(active, chapter),
    films: cinema(chapter, locale),
    filmHref: game?.filmHref,
    gameHref: game?.gameHref,
    mapHref: game?.mapHref,
  }
}
