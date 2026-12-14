import type { Copy, Step, Signal } from '$lib/causal'
import type { Link } from './language'
import type { Evidence } from './plausibility'
import type { readerFactsAt } from '../theoryContext'

type Point = {
  text: string
  reason: string | null
  examples: Evidence[]
  kind?: 'room' | 'pair' | 'state' | 'nen'
}
const watches = {
  room: copy(
    'Localiser le personnage dans une chambre précise au moment indiqué.',
    'Locate the character in a specific room at the stated time.',
  ),
  pair: copy(
    'Comparer les deux positions confirmées au même instant.',
    'Compare both confirmed locations at the same instant.',
  ),
  state: copy(
    'Chercher une observation directe de cet état ou de cette action.',
    'Look for a direct observation of this state or action.',
  ),
  nen: copy(
    'Vérifier qui a utilisé le pouvoir et si les conditions ont été remplies.',
    'Check who used the ability and whether its conditions were met.',
  ),
}
type Facts = Awaited<ReturnType<typeof readerFactsAt>>
type Fact = Facts[number]

export function copy(fr: string, en: string): Copy {
  return { fr, en }
}

export function signal(rows: Evidence[]): Signal {
  const effects = new Set(rows.map((r) => r.effect))
  if (effects.has('refute')) return 'refuted'
  if (effects.has('confirm')) return 'confirmed'
  if (effects.has('support') && effects.has('objection')) return 'mixed'
  if (effects.has('objection')) return 'opposed'
  return effects.has('support') ? 'supported' : 'unknown'
}

function premise(point: Point, id: number): Step {
  return {
    title: copy('Point ' + (id + 1) + ' · ' + point.text, 'Point ' + (id + 1) + ' · ' + point.text),
    watch: point.kind
      ? watches[point.kind]
      : copy(
          'Chercher une scène qui tranche le point ' + (id + 1) + '.',
          'Look for a scene settling point ' + (id + 1) + '.',
        ),
    signal: point.reason === 'mixed' ? 'mixed' : point.reason ? 'unknown' : signal(point.examples),
    needs: [],
    sources: point.examples.map(({ chapter, href }) => ({ chapter, href })),
  }
}

function observed(point: Point, facts: Facts) {
  if (point.reason || point.examples[0]?.effect !== 'support') return
  return facts.find((f) => f.eventId === point.examples[0].eventId)
}

function timing(cause?: Fact, effect?: Fact) {
  if (!cause?.time || !effect?.time) return 'unknown'
  const a = cause.time,
    b = effect.time
  if (b.latest !== null && b.latest < a.earliest) return 'reversed'
  if (a.latest !== null && a.latest < b.earliest) return 'ordered'
  return 'unknown'
}
const tests = {
  reversed: copy(
    'La scène retenue pour l’effet précède celle de la cause. Chercher une cause plus ancienne ou une autre explication.',
    'The selected effect scene predates the cause scene. Look for an earlier cause or another explanation.',
  ),
  ordered: copy(
    'Les scènes suivent l’ordre proposé. Chercher ce qui relie directement les deux événements et écarte une cause commune.',
    'The scenes follow the proposed order. Look for a direct mechanism and rule out a shared cause.',
  ),
  unknown: copy(
    'Vérifier l’ordre à bord et chercher une scène qui montre comment la cause produit cet effet.',
    'Check the order aboard and look for a scene showing how the cause produces this effect.',
  ),
}
function bridge(edge: Link, points: Point[], facts: Facts): Step {
  const { from, to } = edge
  const a = observed(points[from], facts),
    b = observed(points[to], facts)
  const order = timing(a, b)
  return {
    title: copy(
      `Le point ${from + 1} entraîne le point ${to + 1}`,
      `Point ${from + 1} causes point ${to + 1}`,
    ),
    needs: [],
    signal: order === 'reversed' ? 'opposed' : 'unknown',
    watch: tests[order],
    sources: order === 'unknown' ? [] : [a!, b!].map(({ chapter, href }) => ({ chapter, href })),
  }
}

export function labPath(points: Point[], edges: Link[], facts: Facts) {
  const steps: Step[] = []
  const index = new Map<number, number>()
  const visiting = new Set<number>()
  function visit(id: number): number {
    const prior = index.get(id)
    if (prior !== undefined) return prior
    if (visiting.has(id)) throw new Error('Cyclic causal path')
    visiting.add(id)
    const row = premise(points[id], id)
    for (const edge of edges.filter((e) => e.to === id)) {
      const link = bridge(edge, points, facts)
      link.needs = [visit(edge.from)]
      row.needs.push(steps.push(link) - 1)
    }
    const at = steps.push(row) - 1
    visiting.delete(id)
    index.set(id, at)
    return at
  }
  for (const edge of edges) visit(edge.to)
  return steps
}
