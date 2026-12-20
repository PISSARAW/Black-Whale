import { spellingDistance } from '$lib/search/spelling'
import type { StateKind } from '@black-whale/world-model'
export interface WorldQuestion {
  kind: 'encounter' | 'alibi' | 'trajectory' | 'access' | 'theory' | 'position' | 'state'
  stateKind?: StateKind
  text: string
  rooms: string[]
}

// The chapter grammar accepts bare ranges. Protect both "room 302 to room 1014"
// and "rooms 302 and 1014" before it can interpret them as chapter numbers.
const roomPattern =
  /\b(?:chambres?|pieces?|salles?|rooms?|cabins?|suites?) *(?:n(?:o|umero)? |number )?\d{1,5}\b(?: (?:et|and|to|through|a|au|vers) \d{1,5}\b)?/g

export function protectRooms(text: string) {
  const rooms: string[] = []
  // A misspelt room label before a numeric range must not become a chapter cap.
  const ranges = text.replace(
    /\b([a-z]+)(?= \d+ (?:a|au|to|through|and|et) \d+\b)/g,
    (word) =>
      ['salles', 'rooms', 'chambres'].find((label) => spellingDistance(word, label, 2) <= 2) ??
      word,
  )
  const masked = ranges.replace(roomPattern, (phrase) =>
    phrase.replace(/\d+/g, (room) => {
      rooms.push(room)
      return '#'
    }),
  )
  return { masked, rooms }
}

const encounters =
  /\b(?:rencontr(?:e|es|er|ent)|crois(?:e|es|er|ent)|co ?presences?|meet(?:ing)?s?|met|encounters?|encountered|cross(?:ed)? paths?)\b/
const trajectories =
  /\b(?:trajectoires?|trajets?|itineraires?|parcours|trajector(?:y|ies)|routes?|paths?|movements?)\b/
const reconstruction =
  /\b(?:positions?|localisations?|locations?|whereabouts) (?:probables?|possibles?|reconstituees?|reconstruites?|estimees?)\b|\b(?:reconstructed|estimated|likely|probable|possible) (?:positions?|locations?|whereabouts)\b|^(?:ou .*\b(?:probablement|vraisemblablement)|where .*\b(?:likely|probably))\b/

function worldIntent(text: string, count: number): WorldQuestion['kind'] | undefined {
  const meeting = encounters.test(text)
  if (/\b(?:theories?|theory|hypotheses?|hypothesis)\b/.test(text) && (meeting || count > 0))
    return 'theory'
  if (/\balibis?\b/.test(text)) return 'alibi'
  if (meeting) return 'encounter'
  if (
    count === 2 &&
    /\b(?:acces|accessibilite|access|accessible|accessibility|reachable|reach|entre|between|vers|to|a|aller|passer|relier|connect|from)\b/.test(
      text,
    )
  )
    return 'access'
  if (trajectories.test(text)) return 'trajectory'
  if (reconstruction.test(text)) return 'position'
  return undefined
}

const statePatterns: [StateKind, RegExp][] = [
  ['health', /\b(?:sante|health|blesse[e]?|injured|infected|infecte[e]?)\b/],
  ['life', /\b(?:en vie|vivante?|morte?|decede[e]?|alive|dead|life status)\b/],
  [
    'consciousness',
    /\b(?:conscience|conscient[e]?|inconscient[e]?|consciousness|unconscious|conscious)\b/,
  ],
  ['possession', /\b(?:possessions?|possede|carrying|inventory|inventaire)\b/],
  ['mission', /\b(?:missions?|assignment)\b/],
  ['authority', /\b(?:autorite|authority)\b/],
  ['intention', /\b(?:intentions?|intent)\b/],
  ['communication', /\b(?:communications?|communique|communicates?)\b/],
  ['identity', /\b(?:deguisement|apparence|disguise|appearance|identite|identity)\b/],
  ['access', /\b(?:droits? d acces|access rights?|autorisation d acces)\b/],
  ['alliance', /\b(?:appartenance|affiliation|etat des alliances|alliance status)\b/],
  ['nen', /\b(?:etat du nen|nen status|nen state|utilisation du nen)\b/],
  ['knowledge', /\b(?:connaissances|knowledge)\b/],
]
function stateIntent(text: string) {
  if (
    /^(?:qui est|who is|qui sait|who knows|que sait|que savait|what (?:does|did) .* know|que se passe|what happened|qui etait|who was|ou est|where is)\b/.test(
      text,
    )
  )
    return
  const stateKind = statePatterns.find(([, pattern]) => pattern.test(text))?.[0]
  if (
    stateKind ||
    /^(?:(?:quel est )?(?:l )?etat |(?:character )?(?:state|status) of |what is the (?:state|status) of )/.test(
      text,
    )
  )
    return { kind: 'state' as const, stateKind }
}

export function parseWorldQuestion(text: string, rooms: string[]): WorldQuestion | undefined {
  const kind = worldIntent(text, rooms.length)
  if (kind) return { kind, text, rooms }
  const state = stateIntent(text)
  return state ? { ...state, text, rooms } : undefined
}
