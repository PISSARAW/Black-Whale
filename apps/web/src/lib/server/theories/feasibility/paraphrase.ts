import statements from './statements.json'
import { order } from './order'
import type { Sample } from './evaluate'

type Values = Sample['values']
type Read = (text: string) => Values | undefined

// Normalize surface variants without deleting auxiliaries of uncertainty,
// negation, restrictions, names, causal links or quantities.
const variants: [RegExp, string][] = [
  [/\b(?:the fourth prince|le quatrième prince) tserriednich\b/g, 'tserriednich'],
  [/\b(?:kuroro|chrollo lucilfer)\b/g, 'chrollo'],
  [/\b(?:beyond netero|beyond netéro)\b/g, 'beyond'],
  [/\b(?:the phantom troupe|the spiders)\b/g, 'the troupe'],
  [/\b(?:heil-ly|heil ly|hei ly)\b/g, 'hei-ly'],
  [/\b(?:metres?|meters?)\b/g, 'metres'],
  [/\b(?:secs?|secondes?)\b/g, 'seconds'],
  [/\b(?:succession war|battle for succession)\b/g, 'succession contest'],
  [/\b(?:turns down|declines|rejected|refused)\b/g, 'refuses'],
  [/\b(?:assistance|support)\b/g, 'help'],
  [/\b(?:prior to|earlier than)\b/g, 'before'],
  [/\b(?:subsequent to|later than)\b/g, 'after'],
  [/\b(?:comes to an end|concludes|ended)\b/g, 'ends'],
  [/\b(?:began|commences|starts|started)\b/g, 'begins'],
  [/\b(?:died|passes away)\b/g, 'dies'],
  [/\b(?:uninterruptedly|without interruption)\b/g, 'continuously'],
  [/\b(?:passed away|was killed)\b/g, 'dies'],
  [
    /\b(?:wins|won|has won|emerges victorious in) the succession contest$/,
    'wins the succession contest',
  ],
  [/\b(?:fourteenth|14th) (?:royal )?prince\b/g, 'fourteenth prince'],
  [/\b(?:first|1st) vision\b/g, 'first vision'],
  [/\b(?:2nd|second) vision\b/g, 'second vision'],
  [/\b(?:the scarlet eyes|the crimson eyes)\b/g, 'the scarlet eyes'],
  [/\b(?:dies|perishes|died|passed away)\b/g, 'dies'],
  [/\b(?:the black whale|black whale one)\b/g, 'the black whale'],
  [/\b(?:under his own power|independently)\b/g, 'independently'],
  [/\b(?:the guardian spirit beast|the guardian beast)\b/g, 'the guardian spirit beast'],
  [/\b(?:kills|killed|slays|slew)\b/g, 'kills'],
  [/\b(?:ends|stops|terminates) the illusion\b/g, 'ends the illusion'],
  [/\b(?:receives|received|gets|obtains|obtained)\b/g, 'receives'],
  [/\b(?:sends|sent|dispatches|dispatched)\b/g, 'sends'],
  [/\b(?:orders|ordered|commands|commanded)\b/g, 'orders'],
  [/\b(?:accepts|accepted|takes up)\b/g, 'accepts'],
  [/\b(?:offers|offered|proposes|proposed)\b/g, 'offers'],
  [/\b(?:infiltrates|infiltrated)\b/g, 'infiltrates'],
  [/\b(?:affects|afflicted|afflicts)\b/g, 'affects'],
  [/\b(?:travels to|heads for|sets out for)\b/g, 'sets out for'],
  [/\b(?:caused by|due to)\b/g, 'caused by'],
  [/\b(?:the dark continent|the hidden continent)\b/g, 'the dark continent'],
  [/\b(?:because of|on account of)\b/g, 'because of'],
  [/\b(?:the apparition|the illusion)\b/g, 'the illusion'],
]
function canonical(text: string) {
  return variants.reduce((s, [from, to]) => s.replace(from, to), text)
}
// A canonical form shared by two different records is unsafe.
const compiled = new Map<string, Values | null>()
for (const [phrase, values] of Object.entries(statements)) {
  const key = canonical(phrase)
  const previous = compiled.get(key)
  compiled.set(
    key,
    previous === undefined || JSON.stringify(previous) === JSON.stringify(values) ? values : null,
  )
}
const verbs: Record<string, string> = {
  refused: 'refuses',
  accepted: 'accepts',
  declined: 'refuses',
  killed: 'kills',
  murdered: 'kills',

  controlled: 'controls',
  targeted: 'targeted',
  commissioned: 'commissioned',
  'set up': 'sets',
  set: 'sets',
  arranged: 'arranged',
  blocked: 'blocked',
  infiltrated: 'infiltrated',
  identified: 'identifies',
  occupied: 'occupies',
  contacted: 'contacted',
  warned: 'warns',
  chosen: 'selects',
  selected: 'selects',
  triggered: 'triggers',
  revealed: 'reveals',
  sponsored: 'sponsored',
  proposed: 'proposed',
  fathered: 'fathered',
  injected: 'injects',
  won: 'wins',
  retrieved: 'retrieves',
  recognized: 'recognizes',
  broadcast: 'broadcasts',
}
// Only a complete, licensed predicate can replace a passive. Never treat
// reversed subject and object as an interchangeable bag of words.
function active(text: string) {
  const m = /^(.+?) (?:was|is|has been|were|are) ([a-z]+(?: up)?) by (.+)$/.exec(text)
  if (!m || !Object.hasOwn(verbs, m[2])) return
  return m[3] + ' ' + verbs[m[2]] + ' ' + m[1]
}
function lineage(s: string) {
  const record =
    /^(?:(?:the|a) )?(?:dna (?:test|analysis|results?)|genetic (?:analysis|testing)|birth (?:certificate|record)|le test adn|l'analyse génétique) (?:identifies|names|establishes|confirms|désigne|identifie|confirme) (.+?) (?:as|comme) (.+)$/.exec(
      s,
    )
  if (record)
    s =
      record[1] +
      ' is ' +
      record[2]
        .replace(/^(?:the )?father of /, 'the biological father of ')
        .replace(/^le père de /, 'the biological father of ')
  const fr = /^(?:le père|la mère) biologique (?:de |d')(.+?) (?:est|s'avère être) (.+)$/.exec(s)
  if (fr)
    return (
      fr[2] + ' is the biological ' + (s.startsWith('le ') ? 'father' : 'mother') + ' of ' + fr[1]
    )
  const reverse = /^the biological (father|mother) of (.+?) is (.+)$/.exec(s)
  if (reverse) return reverse[3] + ' is the biological ' + reverse[1] + ' of ' + reverse[2]
  const child =
    /^(.+?) (?:is (.+?)'s biological (?:son|daughter|child)|est (?:le fils|la fille|l'enfant) biologique (?:de |d')(.+))$/.exec(
      s,
    )
  if (child) return child[1] + ' is the biological child of ' + (child[2] ?? child[3])
  return s
}
function units(s: string) {
  const match =
    /^(.+?) (?:at )?(\d{1,6}) (minutes?|hours?|heures?) (?:after departure|après le départ)$/.exec(
      s,
    )
  if (match)
    return (
      match[1] +
      ' ' +
      Number(match[2]) * (match[3].startsWith('min') ? 60 : 3600) +
      ' seconds after departure'
    )
  const duration =
    /^(?:tserriednich(?:'s)? (?:can see|foresees|voit|prévoit) (?:les )?)(\d+|ten|dix) seconds(?: (?:ahead|into the future|à l'avance|suivantes))?$/.exec(
      s,
    )
  if (duration)
    return "tserriednich's parallel future lasts " + duration[1].replace('dix', 'ten') + ' seconds'
  const winner =
    /^(?:the winner of the succession contest|le vainqueur de la guerre de succession) (?:is|est) (.+)$/.exec(
      s,
    )
  if (winner) return winner[1] + ' wins the succession contest'
  return s
}
export function paraphrase(text: string, read: Read) {
  const direct = active(text)
  const normalized = canonical(lineage(direct ?? text))
  const result = units(normalized)
  return order(text) ?? order(result) ?? read(result) ?? compiled.get(result) ?? undefined
}
