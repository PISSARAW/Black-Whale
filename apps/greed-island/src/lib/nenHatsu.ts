import { places, type Expedition } from './island'
import { continuousSurface, distance, type Point } from './terrain'

const hatsu = {
  'biscuit-krueger': { name: 'Cookie', kind: 'rest', cost: 12, duration: 3 },
  kurapika: { name: 'Chaîne de divination', kind: 'seek', cost: 15, duration: 5 },
  'leorio-paradinight': { name: 'Poing à distance', kind: 'strike', cost: 16, duration: 1.6 },
  melody: { name: 'Sonate d’apaisement', kind: 'song', cost: 12, duration: 3 },
} as const

export function characterHatsu(id: string) {
  return hatsu[id as keyof typeof hatsu]
}

export type Hatsu = (typeof hatsu)[keyof typeof hatsu]
export type NenCast = {
  hatsu: Hatsu
  origin: Point
  target: Point
  elapsed: number
  combat?: boolean
}

const cardSites = ['lookout', 'pool', 'shrine'] as const
const nenTargets = ['lookout', 'pool', 'bridge', 'shrine'] as const
const traces: Record<(typeof nenTargets)[number], string> = {
  lookout: 'Le tableau des concours porte la trace de l’Insigne.',
  pool: 'L’aura du parvis de Masadora répond au sceau de Limeiro.',
  bridge: 'Le sceau répond à la carte du Parvis.',
  shrine: 'Une trace d’ambre résonne dans la cour de Limeiro.',
}

export function nenSites(expedition: Expedition) {
  return nenTargets.filter((id) => {
    if (id === 'bridge') return !expedition.bridgeOpen
    return !expedition.found.includes(places[id].card!)
  })
}

export function nearestNenSite(origin: Point, expedition: Expedition, range: number) {
  return nenSites(expedition)
    .map((id) => ({ id, distance: distance(origin, places[id]) }))
    .filter((site) => site.distance <= range)
    .sort((a, b) => a.distance - b.distance)[0]?.id
}

export function readNenTrace(origin: Point, expedition: Expedition, range: number) {
  const site = nearestNenSite(origin, expedition, range)
  return site ? traces[site] : undefined
}

function soughtCard(expedition: Expedition) {
  return cardSites
    .filter(
      (id) =>
        (id !== 'shrine' || expedition.bridgeOpen) && !expedition.found.includes(places[id].card!),
    )
    .map((id) => ({ id, distance: distance(expedition.position, places[id]) }))
    .sort((a, b) => a.distance - b.distance)[0]?.id
}

export type HatsuResult = { cast?: NenCast; message: string }

export function castHatsu(hatsu: Hatsu, expedition: Expedition, heading: number): HatsuResult {
  const origin = { ...expedition.position }
  const cast: NenCast = { hatsu, origin, target: origin, elapsed: 0 }

  if (hatsu.kind === 'rest') {
    return {
      cast,
      message:
        'Reste immobile trois secondes pour achever les trente minutes simulées de massage et récupérer ton aura.',
    }
  }
  if (hatsu.kind === 'seek') {
    const site = soughtCard(expedition)
    return site
      ? {
          cast: { ...cast, target: places[site] },
          message: `La chaîne indique ${places[site].shortName.toLowerCase()}.`,
        }
      : { message: 'La chaîne ne détecte aucune carte encore accessible.' }
  }
  if (hatsu.kind === 'strike') {
    const target = { x: origin.x + 8 * Math.sin(heading), y: origin.y + 12 * Math.cos(heading) }
    if (!continuousSurface(origin, target, expedition.bridgeOpen))
      return { message: 'Vise un point au sol à portée du poing.' }
    return {
      cast: { ...cast, target },
      message: readNenTrace(target, expedition, 4) ?? 'Le poing fait vibrer le sol au point visé.',
    }
  }
  const site = nearestNenSite(origin, expedition, 16)
  return {
    cast: { ...cast, target: site ? places[site] : origin },
    message: site
      ? `La mélodie fait résonner une trace vers ${places[site].shortName.toLowerCase()}.`
      : 'La mélodie se propage. Aucune trace ne répond à cette distance.',
  }
}
