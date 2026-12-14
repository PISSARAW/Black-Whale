import { foldSearch } from '$lib/search/text'

type Position =
  | { kind: 'room'; actor: string; room: string }
  | { kind: 'pair'; actor: string; other: string; same: boolean }
type Power = { kind: 'nen'; actor: string; ability: string; verb: 'maintain' | 'activate' }
type State = { kind: 'state'; actor: string; value: string }
export type Condition = (Position | Power | State) & { chapter?: number; negative: boolean }
type People = Map<string, string>

const conditional = /\?|\b(?:si|if|unless|sauf|ou|or)\b/i
const predicate =
  / (?:est|etait|serait|se trouvait|sont|etaient|seraient|a|aurait|maintient|active|rejoint|is|was|were|are|has|maintains|activated|joined|died|declared)\b/

// Preserve paired subjects and leave conditionals intact rather than asserting their consequences.
function clauses(sentence: string) {
  const result: string[] = []
  let current = ''
  for (const token of sentence.split(/(\s+(?:and|et)\s+)/iu)) {
    if (/^(and|et)$/i.test(token.trim()) && predicate.test(foldSearch(current))) {
      result.push(current.trim())
      current = ''
    } else current += token
  }
  if (current.trim()) result.push(current.trim())
  return result
}

export function splitTheory(text: string) {
  const sentences = text
    .split(/[.!;\n]+/u)
    .map((s) => s.trim())
    .filter(Boolean)
  return sentences.flatMap((s) =>
    conditional.test(s)
      ? [s]
      : s
          .split(/,?\s+(?:mais|but|puis|then|ainsi que|car|because|donc|so|parce que)\s+/iu)
          .flatMap(clauses),
  )
}

// Only exact, unique visible names or first names. Never fuzzy-match identities.
export function resolve(text: string, people: People) {
  const name = text.replace(/^(?:le prince|la princesse|prince|princess|queen|la reine) /, '')
  const matches = [...people].filter(([, label]) => {
    const full = foldSearch(label)
    return full === name || full.split(' ')[0] === name
  })
  return matches.length === 1 ? matches[0][0] : undefined
}

function position(line: string, people: People): Position | undefined {
  const room = line.match(
    /^(.+?) (?:est|etait|serait|se trouve|se trouvait|is|was|would be) (?:dans la chambre|en chambre|in room|in suite) (10(?:0[1-9]|1[0-4]))$/,
  )
  if (room) {
    const actor = resolve(room[1], people)
    if (actor) return { kind: 'room', actor, room: room[2] }
  }
  const together = line.match(
    /^(.+?) (?:est|etait|serait|se trouvait|was|is) (?:dans la meme (?:piece|chambre) que|in the same room as) (.+)$/,
  )
  const pair =
    together ??
    line.match(
      /^(.+?) (?:et|and) (.+?) (?:sont|etaient|seraient|were|are|would be) (dans la meme (?:piece|chambre)|in the same room|dans des chambres differentes|in different rooms)$/,
    )
  if (!pair) return
  const actor = resolve(pair[1], people),
    other = resolve(pair[2], people)
  if (actor && other && actor !== other)
    return { kind: 'pair', actor, other, same: Boolean(together) || /meme|same/.test(pair[3]) }
}

function power(line: string, people: People): Power | undefined {
  const match = line.match(
    /^(.+?) (maintient|a maintenu|aurait maintenu|maintains|maintained|active|a active|aurait active|activates|activated) (.+)$/,
  )
  if (!match) return
  const actor = resolve(match[1], people)
  if (!actor) return
  return {
    kind: 'nen',
    actor,
    verb: match[2].includes('maint') ? 'maintain' : 'activate',
    ability: match[3],
  }
}

const states = [
  [/^(.+?) (?:est infectee?|a ete infectee?|is infected|was infected)$/, 'infected'],
  [/^(.+?) (?:est morte?|est decedee?|died|is dead)$/, 'dead'],
  [/^(.+?) (?:rejoint les|a rejoint les|joined|joins) (?:the )?heil? ly$/, 'joins-heil-ly'],
  [
    /^(.+?) (?:a proclame la loi martiale|proclame la loi martiale|declared martial law|declares martial law)$/,
    'proclaimed',
  ],
  [/^(.+?) (?:a ete exposee? au tsk 17|was exposed to tsk 17)$/, 'aerosol'],
] as const
function state(line: string, people: People): State | undefined {
  for (const [pattern, value] of states) {
    const match = line.match(pattern)
    const actor = match && resolve(match[1], people)
    if (actor) return { kind: 'state', actor, value }
  }
}

export function parseCondition(text: string, people: People): Condition | undefined {
  if (conditional.test(text)) return
  const line = foldSearch(text).replace(/^(?:je pense que|i think that) /, '')
  const date = line.match(/(?:^| )(?:au chapitre|in chapter|chapter|chapitre) (\d+)(?: |$)/)
  const body = date ? line.replace(date[0], ' ').trim() : line
  const positive = body
    .replace(/ n (est|etait) pas /, ' $1 ')
    .replace(/ (is|was) not /, ' $1 ')
    .replace(' did not activate ', ' activated ')
    .replace(' n a pas active ', ' a active ')
  const negative = positive !== body
  // A dated negative can be tested against a positive observation, never against a gap.
  if (negative && !date) return
  const parsed = position(positive, people) ?? power(positive, people) ?? state(positive, people)
  if (parsed) return { ...parsed, negative, chapter: date ? Number(date[1]) : undefined }
}
