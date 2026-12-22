import { paraphrase } from './paraphrase'
import { observation } from './observations'
import statements from './statements.json'
import patterns from './patterns.json'
import type { Sample } from './evaluate'

type Values = Sample['values']
const phrases: Readonly<Record<string, Values>> = statements
const clocks: Readonly<Record<string, string>> = patterns.time
const names = new Map<string, string>()
const children = new Map<string, string>()
for (const child of [
  'Benjamin',
  'Camilla',
  'ZhangLei',
  'Tserriednich',
  'Tubeppa',
  'Tyson',
  'Luzurus',
  'SaleSale',
  'Halkenburg',
  'Kacho',
  'Fugetsu',
  'Momoze',
  'Marayam',
  'Woble',
  'Hisoka',
  'Feitan',
  'Oito',
]) {
  children.set(child, child[0].toLowerCase() + child.slice(1))
  names.set(child.toLowerCase(), child)
}
for (const person of [
  'Nasubi',
  'Kikyo',
  'Silva',
  'Beyond',
  'Kurapika',
  'Illumi',
  'Chrollo',
  'Pariston',
  'Longhi',
  'Morena',
  'Unma',
  'Kalluto',
  'Sheila',
  'Balsamilco',
  'Pairo',
  'Kaiser',
  'Melody',
  'Sakata',
  'Borksen',
  'Theta',
  'Salkov',
  'Bill',
  'Musse',
  'Meshush',
  'Cleapatro',
  'Alluka',
  'Zhang Lei',
  'Sale-Sale',
]) {
  names.set(person.toLowerCase(), person.replace(/[- ]/g, ''))
}
names.set('beyond netero', 'Beyond')
names.set('nasubi hui guo rou', 'Nasubi')
names.set('silva zoldyck', 'Silva')
names.set('kikyo zoldyck', 'Kikyo')
names.set('the former hei-ly boss', 'formerHeiLyBoss')
names.set('kuroro', 'Chrollo')

function person(text: string) {
  return names.get(text.replace(/^(?:prince|queen|le prince|la reine) /, ''))
}
function parentage(parent: string, role: string, child: string) {
  const adult = person(parent)
  const subject = children.get(person(child) ?? '')
  if (!adult || !subject || adult === person(child)) return
  if (role === 'mother' || role === 'mère')
    return subject === 'feitan' ? { feitanMother: adult } : undefined
  return { [subject + 'Father']: adult }
}
function relatives(s: string): Values | undefined {
  const direct =
    /^(.+?) (?:is the (?:biological )?(father|mother) of|est (?:le|la) (père|mère) (?:biologique )?de) (.+)$/.exec(
      s,
    )
  if (direct) return parentage(direct[1], direct[2] ?? direct[3], direct[4])
  const possessive = /^(.+?) is (.+?)'s (?:biological )?(father|mother)$/.exec(s)
  if (possessive) return parentage(possessive[1], possessive[3], possessive[2])
  const reverse = /^(.+?)'s (?:biological )?(father|mother) is (.+)$/.exec(s)
  if (reverse) return parentage(reverse[3], reverse[2], reverse[1])
  const child = /^(.+?) is the biological (?:son|daughter|child) of (.+)$/.exec(s)
  if (child && ['Beyond', 'Nasubi', 'Silva'].includes(person(child[2]) ?? ''))
    return parentage(child[2], 'father', child[1])
  const father = /^(.+?) fathered (.+)$/.exec(s)
  if (father) return parentage(father[1], 'father', father[2])
}
function slots(table: Record<string, string>, marker: string) {
  return Object.entries(table).map(([pattern, key]) => {
    const [start, end] = pattern.split(marker)
    return { start, end, key }
  })
}
const actors = slots(patterns.names, '@')
const numbers = slots(patterns.slots, '#')
const counts = [
  'zero',
  'one',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
  'nine',
  'ten',
  'eleven',
  'twelve',
  'thirteen',
  'fourteen',
  'fifteen',
]
function quantity(text: string) {
  const number = counts.indexOf(text)
  if (number !== -1) return number
  if (/^\d{1,9}$/.test(text)) return Number(text)
}
function amount(key: string, n: number): Values | undefined {
  if (!validNumber(key, n)) return
  return measured(key, n)
}
function validNumber(key: string, n: number) {
  if (key.endsWith('Room') || key.startsWith('ryojiRoom')) return n >= 1001 && n <= 1014
  if (key === 'tapTier') return n >= 1 && n <= 5
  return true
}
function measured(key: string, n: number): Values {
  if (key === 'revisionYear') return { revisionYear: n, revisedSibling: 'Alluka' }
  if (key === 'visionSeconds') return { visionUser: 'Tserriednich', visionSeconds: n }
  if (key === 'estimatedRadiusMetres')
    return { radiusOrigin: 'activation', estimatedRadiusMetres: n }
  if (key === 'uncoveredExits') return { netDeployed: true, uncoveredExits: n }
  return { [key]: n }
}
function capture(s: string): Values | undefined {
  for (const { start, end, key } of actors) {
    if (!s.startsWith(start) || !s.endsWith(end)) continue
    const id = person(s.slice(start.length, s.length - end.length))
    if (id) return { [key]: id }
  }
  for (const { start, end, key } of numbers) {
    if (!s.startsWith(start) || !s.endsWith(end)) continue
    const n = quantity(s.slice(start.length, s.length - end.length))
    if (n !== undefined) return amount(key, n)
  }
}
// Times are offsets from departure. Never treat a chapter number or
// approximate story day as an instant, or infer elapsed time from panel order.
function timed(s: string): Values | undefined {
  const hit = /^(.+?) (?:at )?(\d{1,9}) (seconds?|hours?) after departure$/.exec(s)
  if (!hit || !Object.hasOwn(clocks, hit[1])) return
  const key = clocks[hit[1]]
  const seconds = Number(hit[2]) * (hit[3].startsWith('hour') ? 3600 : 1)
  return { ...literal(hit[1]), [key]: key.endsWith('Hour') ? seconds / 3600 : seconds }
}
function relations(s: string) {
  const verified =
    /^(?:a dna test confirms that |the birth record confirms that |un test adn confirme que )/.test(
      s,
    )
  if (!verified && !/biological|biologique|fathered/.test(s)) return
  return relatives(
    s.replace(
      /^(?:a dna test confirms that |the birth record confirms that |un test adn confirme que )/,
      '',
    ),
  )
}
export function exactStatement(text: string) {
  return Object.hasOwn(phrases, normalize(text))
}
function literal(s: string): Values | undefined {
  if (Object.hasOwn(phrases, s)) return phrases[s]
  return relations(s) ?? capture(s)
}
function normalize(text: string) {
  return text
    .toLowerCase()
    .replaceAll('’', "'")
    .replace(/[‐‑]/g, '-')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\.$/, '')
}
// Replaying every chapter revisits the same clauses. Only cache the pure
// parse. Source validation and disclosure checks always run before integration.
const cache = new Map<string, Values | undefined>()
export function recognize(text: string): Values | undefined {
  if (text.length > 1000) return
  if (cache.has(text)) return cache.get(text)
  const result = parseStatement(text)
  if (cache.size >= 4096) cache.clear()
  cache.set(text, result)
  return result
}
function parseStatement(text: string): Values | undefined {
  const s = normalize(text)
    .replace(
      /^(?:it is confirmed that |the narrator confirms that |the narrator reveals that |le narrateur confirme que )/,
      '',
    )
    .replace(/ is (?:revealed to be|confirmed as) /, ' is ')
    .replace(
      /^(?:the )?succession (?:war|contest) is won by (.+)$/,
      '$1 wins the succession contest',
    )
  if (!s || s.length > 400) return
  const cost =
    /^kurapika collapses after (?:nearly )?(\w+) hours of emperor time\. those \1 hours alone cost him (?:about )?(\d{1,6}) days of his life$/.exec(
      s,
    )
  if (cost) {
    const elapsed = quantity(cost[1])
    if (elapsed)
      return {
        emperorElapsedSecondsAtCollapse: elapsed * 3600,
        lifeHoursLost: Number(cost[2]) * 24,
      }
  }
  return read(s) ?? paraphrase(s, read)
}
function read(s: string) {
  return literal(s) ?? timed(s) ?? linked(s) ?? observation(s)
}
// Bind a quantity to its episode and subject. A standalone number, weapon
// range or different speaker in an adjacent scene is insufficient.
function linked(s: string): Values | undefined {
  const window =
    /^(?:the scene in room 1004 replays from tserriednich's perspective[.] he sees the next (\w+) seconds and evades theta's shot while she still sees the outcome he foresaw|tserriednich's parallel future (?:lasts|shows the next) (\w+) seconds)$/.exec(
      s,
    )
  if (window) {
    const seconds = quantity(window[1] ?? window[2])
    if (seconds !== undefined) return measured('visionSeconds', seconds)
  }
  const drain =
    /^the guards see something white around (barrigen)'s neck[.] (\w+) tsuchibokko drain him in (\w+) seconds, compared with [a-z-]+ for one$/.exec(
      s,
    )
  if (drain && quantity(drain[2]) === 4) {
    const seconds = quantity(drain[3])
    if (seconds)
      return { classVictim: 'Barrigen', snakeCount: 4, fourSnakeBaselineSeconds: seconds }
  }
  const at = /^at (\d{1,9}) (seconds?|hours?) after departure, (.+)$/.exec(s)
  if (at) return timed(at[3] + ' ' + at[1] + ' ' + at[2] + ' after departure')
}
