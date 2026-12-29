import { routeOnDeck } from './journey'
import type { Journey, Point } from '../ship/shipSession.svelte'
import type { RoutePlace } from '$lib/shipRoutes'

type Turn = 'straight' | 'left' | 'right' | 'back' | 'through'
type Action = Turn | 'start' | 'arrive' | 'stairs' | 'deck'
type LocalPoint = Point | null

export function turnAt(a: LocalPoint, b: LocalPoint, c: LocalPoint): Turn {
  if (!a || !b || !c) return 'through'
  const dx = b.x - a.x,
    dy = b.y - a.y
  const x = c.x - b.x,
    y = c.y - b.y
  if (Math.hypot(dx, dy) < 0.01 || Math.hypot(x, y) < 0.01) return 'through'
  // On the SVG the positive y axis points down, so clockwise is positive.
  const degrees = (Math.atan2(dx * y - dy * x, dx * x + dy * y) * 180) / Math.PI
  if (Math.abs(degrees) < 35) return 'straight'
  if (Math.abs(degrees) > 155) return 'back'
  return degrees > 0 ? 'right' : 'left'
}

function onPlan(p: RoutePlace) {
  return p.shape?.level === p.deck
}

function maneuver(journey: Journey, points: LocalPoint[], i: number): Action {
  const { path, passages } = journey
  if (i === path.length - 1) return 'arrive'
  if (passages?.[i] === 'stair') return 'stairs'
  if (path[i + 1].deck !== path[i].deck) return 'deck'
  if (!i) return 'start'
  // Local interiors use different origins. Don't infer a turn between two
  // rooms represented by the same approximate anchor on the deck plan.
  if (!path.slice(i - 1, i + 2).every(onPlan)) return 'through'
  return turnAt(points[i - 1], points[i], points[i + 1])
}

export function directions(journey: Journey) {
  const decks = new Map<string, ReturnType<typeof routeOnDeck>>()
  const points = journey.path.map((p, i) => {
    if (!decks.has(p.deck)) decks.set(p.deck, routeOnDeck(journey, p.deck))
    return decks.get(p.deck)!.turns[i]
  })
  const actions = journey.path.map((_, i) => maneuver(journey, points, i))
  // Skip intermediate doorways along one straight passage. They remain
  // individually selectable in the full list and on the plotted line.
  const stops = actions.flatMap((action, i) =>
    action === 'straight' && !journey.stops?.includes(i) ? [] : [i],
  )
  return { stops, actions }
}

export function deckName(deck: string, fr: boolean) {
  return (fr ? 'Pont ' : 'Deck ') + deck.replace('tier-', '').toUpperCase()
}

export function shortPlace(place: RoutePlace, fr: boolean) {
  const label = fr ? place.nameFr : place.name
  return label
    .replace(/^(?:Dégagement|Approach) — (?:porte|Door) /, fr ? 'Porte ' : 'Door ')
    .replace(/^(Chambre|Room) (\d{4}) \(.*\)$/, '$1 $2')
}

const commands = {
  left: ['Tournez à gauche', 'Turn left'],
  right: ['Tournez à droite', 'Turn right'],
  back: ['Faites demi-tour', 'Turn around'],
  straight: ['Continuez tout droit', 'Continue straight'],
  through: ['Poursuivez votre chemin', 'Continue'],
  stairs: ['Prenez l’escalier', 'Take the stairs'],
  deck: ['Changez de pont', 'Change decks'],
}

function destination(place: string, fr: boolean) {
  if (!fr) return 'Towards ' + place
  if (/^(Porte|Chambre|Traverse) \d+$/u.test(place)) return 'Vers la ' + place.toLowerCase()
  if (/^Couloir /u.test(place)) return 'Vers le ' + place.toLowerCase()
  return 'Direction ' + place
}

export function instruction(journey: Journey, guide: ReturnType<typeof directions>, fr: boolean) {
  const { path, step } = journey
  const current = path[step]
  const action = guide.actions[step]
  const next = guide.stops.find((i) => i > step)
  const target = next === undefined ? current : path[next]
  const name = shortPlace(current, fr)
  const label = shortPlace(target, fr)
  const detail =
    target.deck !== current.deck
      ? deckName(target.deck, fr) + ' · ' + label
      : destination(label, fr)
  if (action === 'arrive')
    return {
      action,
      title: fr ? 'Vous êtes arrivé à destination' : 'You have arrived',
      detail: name,
    }
  if (action === 'start')
    return {
      action,
      title: (fr ? 'Départ · ' : 'Start · ') + name,
      detail,
    }
  return { action, title: commands[action][fr ? 0 : 1], detail }
}
