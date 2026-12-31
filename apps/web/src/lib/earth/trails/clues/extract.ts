// Inputs are paraphrases or source notes. Extraction never grants publication.
export type Line = {
  id: string
  chapter: number
  text: string
  speaker?: string
  medium?: 'dialogue' | 'record'
}
export type Candidate = {
  id: string
  chapter: number
  actor: string
  site: number
  action: 'arrive' | 'leave' | 'return' | 'presence'
  basis: 'personal' | 'reported' | 'archive'
  witness?: string
  age?: [number, number]
  yearsEarlier?: number
  count?: number
}
export function validLine(line: Line) {
  return (
    typeof line?.id === 'string' &&
    !!line.id.trim() &&
    typeof line.text === 'string' &&
    validSource(line) &&
    line.text.length <= 2000 &&
    !!line.text.trim() &&
    Number.isSafeInteger(line.chapter) &&
    line.chapter > 0
  )
}

export function normalize(text: string) {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['’]/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}
const actors: Record<string, string[]> = {
  killua: ['killua', 'kirua'],
  hisoka: ['hisoka'],
  ging: ['ging'],
  gon: ['gon'],
  netero: ['isaac netero', 'netero'],
  beyond: ['beyond netero', 'beyond'],
  chrollo: ['chrollo', 'kuroro'],
  kurapika: ['kurapika'],
  leorio: ['leorio', 'leolio'],
  kite: ['kite', 'kaito'],
  biscuit: ['biscuit', 'bisky'],
  illumi: ['illumi', 'irumi'],
  pariston: ['pariston'],
  meruem: ['meruem'],
  troupe: ['phantom troupe', 'brigade fantome'],
}
export function actorKey(name: string) {
  const key = normalize(name)
  return Object.keys(actors).find((k) => actors[k]!.includes(key))
}

const places: Record<number, string[]> = {
  14: ['whale island', 'ile de la baleine'],
  44: ['heaven s arena', 'heavens arena', 'tour celeste'],
  47: ['yorknew', 'york shin'],
  60: ['meteor city', 'etoile filante'],
  104: ['hunter headquarters', 'siege de l association'],
  110: ['dark continent', 'continent noir', 'continent cache'],
  114: ['port de kakin', 'kakin port'],
  115: ['black whale'],
  126: ['minbo expedition site', 'site de l expedition de minbo'],
  127: ['metallion site', 'site de recolte du metallion'],
}
export function placeIds(text: string) {
  const haystack = ' ' + normalize(text) + ' '
  return Object.entries(places)
    .filter(([, names]) => names.some((n) => haystack.includes(' ' + n + ' ')))
    .map(([id]) => Number(id))
}

function movement(text: string) {
  const match =
    /^(.+?) (returned to|came back to|suis revenu a|est revenu a|est retourne a|left|ai quitte|a quitte|arrived at|reached|went to|visited|entered|suis alle a|suis arrive a|est alle a|est arrive a|a rejoint|ai visite|a visite|was at|was on|was in|etais a|etait a|fought at|a combattu a) (.+)$/.exec(
      text,
    )
  if (!match) return
  const [, subject, verb, destination] = match
  const action: Candidate['action'] = /quitte|left/.test(verb!)
    ? 'leave'
    : /revenu|retourne|back|returned/.test(verb!)
      ? 'return'
      : /was|etai|fought|combattu/.test(verb!)
        ? 'presence'
        : 'arrive'
  return { subject: subject!, action, destination: destination! }
}
export function extract(line: Line): Candidate | undefined {
  if (!validLine(line)) return
  const text = normalize(line.text)
  if (
    /[?？]/.test(line.text) ||
    /\b(not|never|no|if|would|could|might|maybe|perhaps|probably|pas|jamais|aucun|si|peut etre|aurait|serait|va aller|veut|wants|plans|will|pretend|denies|doute|ignore|rumour|dream|reve|imagine|instead)\b/.test(
      text,
    )
  )
    return
  const report =
    /^(.+?) (?:says|said|reports|recalls|confirms|raconte|rapporte|dit|confirme) (?:that |que |qu )?(.+)$/.exec(
      text,
    )
  const witness = line.speaker ?? report?.[1]
  if (conflictingReport(report, line.speaker)) return
  const move = reportedMovement(line, report?.[2] ?? text)
  if (!move) return
  return candidate({ line, text, witness }, move)
}
function candidate(
  { line, text, witness }: { line: Line; text: string; witness?: string },
  move: NonNullable<ReturnType<typeof movement>>,
): Candidate | undefined {
  const actor = actorKey(/^(i|je|j)$/.test(move.subject) ? (witness ?? '') : move.subject)
  // Avoid attributing a place mentioned by a second clause to the first actor.
  if (
    /\b(and|but|et|mais|before|after|near|towards|vers|pres de|avant|apres|without|sans)\b/.test(
      move.destination,
    )
  )
    return
  const sites = placeIds(move.destination)
  if (!actor || sites.length !== 1) return
  return {
    id: line.id,
    ...timing(text),
    chapter: line.chapter,
    actor,
    site: sites[0]!,
    action: move.action,
    basis:
      line.medium === 'record'
        ? 'archive'
        : witness && actorKey(witness) === actor
          ? 'personal'
          : 'reported',
    witness,
  }
}

function timing(text: string): Partial<Candidate> {
  const ages = /(?:from age|from ages|de) (\d{1,3}) (?:to|a) (\d{1,3})(?: ans)?\b/.exec(text)
  const offset = /\b(\d{1,3}) (?:years (?:earlier|ago)|ans (?:auparavant|plus tot))\b/.exec(text)
  const period: Partial<Candidate> = {}
  if (ages && Number(ages[1]) <= Number(ages[2])) period.age = [Number(ages[1]), Number(ages[2])]
  if (offset && Number(offset[1]) > 0) period.yearsEarlier = Number(offset[1])
  if (/\b(twice|deux fois|2 fois)\b/.test(text)) period.count = 2
  return period
}

export function review(lines: Line[], cap: number) {
  const candidates: Candidate[] = []
  const pending: string[] = []
  const ids = new Map<string, number>()
  if (!Number.isSafeInteger(cap) || cap < 1) return { candidates, pending }
  const visible = lines.filter((line) => validLine(line) && line.chapter <= cap)
  for (const line of visible) ids.set(line.id, 1 + (ids.get(line.id) ?? 0))
  for (const line of visible) {
    const candidate = extract(line)
    if (ids.get(line.id) !== 1 || !candidate) pending.push(line.id)
    else candidates.push(candidate)
  }
  return { candidates, pending }
}

function validSource(line: Line) {
  return (
    (line.speaker === undefined || typeof line.speaker === 'string') &&
    (line.medium === undefined || line.medium === 'dialogue' || line.medium === 'record')
  )
}

function reportedMovement(line: Line, text: string) {
  const scene =
    line.medium === 'record'
      ? /^(?:at|in|a) ([^,]+), (.+?) (?:reveals|demonstrates|explains|announces|affronte|revele|annonce) /i.exec(
          line.text,
        )
      : null
  const statement = scene ? normalize(scene[2] + ' was at ' + scene[1]) : text
  return (
    movement(statement) ??
    (line.medium === 'record'
      ? movement(statement.replace(/^(.+?) (?:vs|versus|contre) .+? (?:at|a) /, '$1 fought at '))
      : undefined)
  )
}
function conflictingReport(report: RegExpExecArray | null, speaker?: string) {
  return report && speaker && normalize(speaker) !== report[1]
}
