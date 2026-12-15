import { theoryPath } from '$lib/server/theories/paths'
import { discussionFor } from '$lib/server/theories/xDiscussion'
import { theories } from '$lib/server/theories/catalog'
import { readableFilms, type Film } from './catalog'
import { PUBLISHED_RELEASES } from './published.server'
import { characterShort, shortPick, type SocialPick } from './social'
import { youtubeWatch } from './youtube'

const characterVideos = new Map([
  ['hisoka', 'bungee-gum'],
  ['chrollo-lucilfer', 'indoor-fish'],
  ['kurapika', 'dowsing-chain'],
  ['franklin-bordeau', 'franklin'],
])

// Companion videos without a verified final chapter are uncapped-only.
const companions = new Map([
  [359, 'the-crossing'],
  [363, 'kakin-princes'],
  [369, 'nen-basics'],
  [371, 'nen-basics'],
  [385, 'zetsu'],
  [387, 'laplace-devil'],
  [388, 'nen-basics'],
  [411, 'nen-basics'],
])

function video(film: Film): SocialPick | undefined {
  const release = PUBLISHED_RELEASES[film.slug]?.film
  if (release)
    return {
      network: 'YouTube',
      href: youtubeWatch(release.id),
      en: film.copy.en.title,
      fr: film.copy.fr.title,
    }
}

function debate(limit: number | null): SocialPick | undefined {
  const theory = theories.find((t) => t.id === 'bw-128')
  const version = theory?.versions.filter((v) => v.chapter <= (limit ?? Infinity)).at(-1)
  if (!theory || !version) return
  const posts = discussionFor(theory.id, limit ?? Infinity, version.sources[0].url)
  if (!posts.length) return
  const suffix = limit === null ? '' : '?chapter=' + limit
  return {
    network: 'X',
    href: theoryPath(theory.id) + suffix + '#discussion-x',
    en: 'Will Hisoka be the final antagonist?',
    fr: 'Hisoka sera-t-il le dernier adversaire ?',
  }
}

function picks(...items: (SocialPick | undefined)[]) {
  return items.filter((item): item is SocialPick => item !== undefined).slice(0, 2)
}

export function characterPicks(character: string, limit: number | null) {
  const slug = character.startsWith('prince-') ? 'kakin-princes' : characterVideos.get(character)
  const related = readableFilms(limit).find((f) => f.slug === slug)
  const short = characterShort(character, limit)
  const thread = character === 'hisoka' || character === 'beyond-netero' ? debate(limit) : undefined
  return picks(thread, short, related && video(related))
}

type Chapter = { number: number; scenes: { people: { id: string }[] }[] }

export function chapterPicks({ number, scenes }: Chapter, limit: number | null) {
  if (limit !== null && number > limit) return []
  // Never point to a complete adaptation midway through its chapter range.
  const films = readableFilms(number).filter((f) => f.chapters?.[1] === number)
  const long = films.map(video).find(Boolean)
  const short = films.map((f) => shortPick(f.slug, number)).find(Boolean)
  const direct = picks(long, short, number === 420 ? debate(number) : undefined)
  if (direct.length) return direct
  const companion =
    limit === null
      ? readableFilms(null).find((film) => film.slug === companions.get(number))
      : undefined
  return picks(scenePick(scenes, number), companion && video(companion))
}

function scenePick(scenes: Chapter['scenes'], number: number) {
  for (const scene of scenes) {
    for (const person of scene.people) {
      const match = characterShort(person.id, number)
      if (match) return match
    }
  }
}
