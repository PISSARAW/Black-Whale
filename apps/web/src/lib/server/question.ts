import { foldSearch } from '$lib/search/text'

const chapterPattern = /\b(?:chapitres?|chapters?|ch)\s*(\d{1,5})\b/
const rangePattern =
  /\b(?:(?:entre|from|between|du) )?(?:(?:les? |the )?(?:chapitres?|chapters?|ch) *)?(\d{1,5}) (?:a|et|and|to|au|through) (?:(?:le |the )?(?:chapitre|chapter|ch) *)?(\d{1,5})\b/
const intents = [
  [
    'position',
    /^(?:ou (?:se trouve|se trouvait|est|etait|va|est passe)|where (?:is|was|did)|localise|locate)\b/,
  ],
  ['knowledge', /^(?:que (?:sait|savait)|what (?:does|did)(?=.*\bknow\b)|qui sait|who knows)\b/],
  ['allies', /\b(?:allies|alliances?|rivals?|rivaux|relations?|allied)\b/],
  [
    'event',
    /^(?:que se passe t il|que se passe|que s est il passe|qu est ce qui se passe|what happened|resume|recap|summarize|summarise|evenements|events)\b/,
  ],
  ['person', /^(?:qui est|who is|qui etait|who was)\b/],
  ['power', /\b(?:pouvoirs?|capacites?|abilities|powers?|ability|hatsu)\b/],
] as const
const filler = new Set(
  'a au aux avec about aboard at bord black whale dans de des du en et for his her in is it join know knows l la le les of on or prince princes regarding s ses son sur the to un une when did sont quels quelles quel quelle qui who what are go last se passe situe'.split(
    ' ',
  ),
)
export function parseQuestion(query: string, limit?: number) {
  const text = foldSearch(
    query.replace(/(\d)\s*[-–—]\s*(?=(?:ch(?:apter|apitre)?\.?\s*)?\d)/gi, '$1 to '),
  )
  const span = text.match(rangePattern)
  const number = text.match(chapterPattern)
  const requested = span ? Number(span[2]) : number ? Number(number[1]) : undefined
  const cap = limit === undefined ? requested : Math.min(limit, requested ?? limit)
  const body = text.replace(rangePattern, ' ').replace(chapterPattern, ' ').trim()
  const match = intents.find(([, pattern]) => pattern.test(body))
  const kind = match?.[0] ?? (span ? 'event' : null)
  const terms = (match ? body.replace(match[1], ' ') : body)
    .split(' ')
    .filter((term) => term && !filler.has(term))
  const aboutFact = /^(qui sait|who knows)\b/.test(text)
  return { kind, aboutFact, terms, requested, cap, since: span ? Number(span[1]) : requested }
}
export type Question = ReturnType<typeof parseQuestion>
