export interface WorldQuestion {
  kind: 'encounter' | 'alibi' | 'trajectory' | 'access' | 'theory' | 'position'
  text: string
  rooms: string[]
}

// The chapter grammar accepts bare ranges. Protect both "room 302 to room 1014"
// and "rooms 302 and 1014" before it can interpret them as chapter numbers.
const roomPattern =
  /\b(?:chambres?|pieces?|rooms?|cabins?|suites?) *(?:n(?:o|umero)? |number )?\d{1,5}\b(?: (?:et|and|to|a|au|vers) \d{1,5}\b)?/g

export function protectRooms(text: string) {
  const rooms: string[] = []
  const masked = text.replace(roomPattern, (phrase) =>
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

export function parseWorldQuestion(text: string, rooms: string[]): WorldQuestion | undefined {
  const kind = worldIntent(text, rooms.length)
  return kind ? { kind, text, rooms } : undefined
}
