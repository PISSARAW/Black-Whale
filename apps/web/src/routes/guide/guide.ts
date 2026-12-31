import type { Locale } from '$lib/i18n/config'
import type { Messages } from '$lib/i18n'
import { guideCopy } from '$lib/guide/copy'
import { tools } from '$lib/guide/tools'
import { catalogue, sections } from '$lib/games/catalog'
import { foldSearch } from '@black-whale/archive/search/text'
import { lessons } from './lessons'
import type { PageData } from './$types'

export function directory(locale: Locale) {
  const c = guideCopy[locale]
  const fr = locale === 'fr'
  return [
    {
      id: 'tools',
      label: fr ? 'Outils' : 'Tools',
      title: fr ? 'Quel outil utiliser ?' : 'Which tool should I use?',
      path: '/guide',
      text: c.summary,
    },
    { id: 'ship', label: 'Ship', title: c.map, path: '/ship', text: c.mapText },
    {
      id: 'tour',
      label: fr ? 'Visite virtuelle' : 'Virtual Tour',
      title: c.tour,
      path: '/tour',
      text: c.tourText,
    },
    {
      id: 'tour-modes',
      label: c.modes,
      title: c.modes,
      path: '/tour/modes',
      text: Object.values(sections)
        .map((s) => s[locale])
        .join(' '),
    },
    {
      id: 'clash',
      label: 'Clash',
      title: c.clash,
      path: '/fighting',
      text: [c.clashText, c.aura, c.auraText].join(' '),
    },
    {
      id: 'hatsu',
      label: fr ? 'Pouvoirs interactifs' : 'Interactive abilities',
      title: c.powers,
      path: '/abilities',
      text: c.powersText + ' ' + c.examples,
    },
    { id: 'nendex', label: 'NenDex', title: c.dex, path: '/nen-archive', text: c.dexText },
    {
      id: 'timeline',
      label: fr ? 'Chronologie' : 'Timeline',
      title: c.timeline,
      path: '/timeline',
      text: c.timelineText,
    },
    {
      id: 'cinema',
      label: fr ? 'Cinéma' : 'Cinema',
      title: c.films,
      path: '/cinema',
      text: c.filmsText,
    },
  ] as const
}
export type Topic = ReturnType<typeof directory>[number]
export function topicFor(anchor: string, topics: readonly Topic[]) {
  // Resolve exact names before prefixes so that tour-modes never opens Tour.
  return (
    topics.find((t) => t.id === anchor) ??
    topics.find((t) => anchor.startsWith(t.id + '-')) ??
    topics[0]
  )
}

export function guideContent(data: PageData, locale: Locale, t: Messages) {
  const topics = directory(locale)
  const tutorials = lessons(locale)
  const c = guideCopy[locale],
    fr = locale === 'fr'
  const tour = t.tour.controls
  const tourControls = [
    [tour.move, tour.moveKeys],
    [tour.look, tour.lookKeys],
    [tour.sprint, tour.sprintKeys],
    [tour.use, tour.useKeys],
    [tour.plan, tour.planKeys],
    [tour.find, tour.findKeys],
    [tour.reveal, tour.revealKeys],
    [tour.nen, tour.nenKeys],
    [tour.touch, tour.touchKeys],
  ]
  const fightControls = data.fightControls.map(({ label, key }) => [label, key])
  const lists = data.catalogues
  const links = tools.map((tool) => ({
    kind: 'link' as const,
    id: tool.path,
    path: tool.path,
    title: tool[locale][0],
    text: tool[locale][1],
    alias: tool[fr ? 'en' : 'fr'][0],
  }))
  const games = catalogue(t.tour.modes, locale, data.spoilerFilter.limit).map((game) => ({
    kind: 'game' as const,
    id: game.id,
    title: game.title,
    text: game.description,
    path: game.href,
    game: game.id,
  }))
  const fighters = (lists?.fighters ?? []).map((fighter) => ({
    kind: 'fighter' as const,
    id: 'clash-' + fighter.id,
    title: fighter.name + ' · ' + fighter.special,
    group: 'Clash',
    fighter,
    text: [
      fighter.mechanic,
      fighter.finisher,
      ...fighter.moves.map((m) => [m.name, m.input, m.aura, 'Nen'].join(' ')),
    ].join(' '),
  }))
  const powers = (lists?.powers ?? []).map((power) => ({
    kind: 'power' as const,
    id: 'hatsu-' + power.id,
    title: power.name + ' · ' + power.owner,
    group: fr ? 'Pouvoirs interactifs' : 'Interactive abilities',
    power,
    text: [
      power.instruction,
      power.rule,
      power.cost,
      ...power.tourKeys.map((k) => k.key + ' ' + t.tour.hatsu.keys.actions[k.action]),
      ...(power.tourActions ?? []).map((a) => a.label + ' ' + (a.hint ?? '')),
    ].join(' '),
  }))
  const specimens = (lists?.specimens ?? []).map((specimen) => ({
    kind: 'specimen' as const,
    id: 'nendex-' + specimen.id,
    title: specimen.name,
    alias: specimen.alternateName,
    group: 'NenDex',
    specimen,
    text: [specimen.description, specimen.technique, specimen.effect].join(' '),
  }))
  const films = (lists?.films ?? []).map((film) => ({
    kind: 'film' as const,
    id: 'cinema-' + film.path.split('/').at(-1),
    title: film.title,
    group: fr ? 'Cinéma' : 'Cinema',
    film,
    text: [
      film.genre,
      film.synopsis,
      film.chapters?.join(' '),
      ...[film.video, film.trailer].flatMap((v) => v?.chapters.map((ch) => ch.name) ?? []),
    ].join(' '),
  }))
  const commands = [
    {
      kind: 'commands' as const,
      id: 'tour-controls',
      title: c.controls,
      group: t.nav.virtualTour,
      rows: tourControls,
      text: tourControls.flat().join(' '),
    },
    {
      kind: 'commands' as const,
      id: 'clash-controls',
      title: c.controls,
      group: 'Clash',
      rows: fightControls,
      text: fightControls.flat().join(' '),
    },
  ]
  const articles = topics.map((topic) => ({
    kind: 'topic' as const,
    id: topic.id,
    title: topic.title,
    alias: topic.label,
    text: topic.text,
    topic,
  }))
  const starts = tutorials.map((l) => ({
    kind: 'lesson' as const,
    id: l.id,
    title: l.title,
    text: l.steps.map((step) => step.title + ' ' + step.body).join(' '),
  }))
  const nen = {
    kind: 'nen' as const,
    id: 'clash-nen',
    title: fr ? 'En, In et Gyo au combat' : 'En, In and Gyo in combat',
    group: 'Clash',
    text: 'Shu Ko Ken Ryu Zetsu Ren Xbox ' + c.controls,
  }
  const all = [
    ...links,
    ...games,
    ...articles,
    ...starts,
    ...commands,
    nen,
    ...fighters,
    ...powers,
    ...specimens,
    ...films,
  ]
  return { topics, tutorials, links, games, commands, nen, fighters, powers, specimens, films, all }
}

export type Entry = ReturnType<typeof guideContent>['all'][number]

export function indexEntries(entries: Entry[]) {
  return entries.map((item) => {
    const name = foldSearch(item.title)
    const alias = 'alias' in item ? foldSearch(item.alias) : ''
    const full = [
      name,
      alias,
      foldSearch(item.text),
      'group' in item ? foldSearch(item.group) : '',
    ].join(' ')
    return { name, alias, full, item }
  })
}
export function lookup(index: ReturnType<typeof indexEntries>, query: string) {
  const key = foldSearch(query)
  if (!key) return []
  const words = key.split(' ')
  return index
    .filter((row) => words.every((word) => row.full.includes(word)))
    .map(({ name, alias, item }) => ({
      item,
      rank:
        name === key
          ? 0
          : alias === key
            ? 1
            : name.startsWith(key)
              ? 2
              : name.includes(key)
                ? 3
                : 4,
    }))
    .sort((a, b) => a.rank - b.rank)
    .map(({ item }) => item)
}
