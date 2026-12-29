import type { Hop, Filter } from './graph'
export function specific(h: Hop, filter: Filter) {
  const { edge, node } = h
  if (filter === 'fact' || filter === 'unaware') return knowledge(h, filter)
  switch (filter) {
    case 'ally':
      return edge.relation === 'alliance'
    case 'enemy':
      return edge.relation === 'conflict'
    case 'betrayal':
      return edge.relation === 'betrayal' && edge.a === node.id
    case 'guard':
      return edge.relation === 'guard' && edge.a === node.id
    case 'review':
      return !!edge.claim
    default:
      return undefined
  }
}
export function relation(label: string) {
  if (/^(alliée?|ally|allies)$/i.test(label)) return 'alliance'
  if (/^(adversaire|ennemi|opponent|enemy)$/i.test(label)) return 'conflict'
  return undefined
}
export function assignment(id: string, target: string) {
  if (id === 'tuffdy' && target === 'p:prince-momoze') return 'betrayal'
  if (['hanzo', 'bill', 'kurapika'].includes(id) && target.startsWith('f:prince-')) return 'guard'
  return undefined
}
function knowledge(h: Hop, filter: Filter) {
  return h.node.kind === 'fact' && (filter === 'unaware') === (h.edge.status === 'unaware')
}
