import type { Trail, Step } from './types'
export function shared(paths: Trail[], current: Trail, at: Step) {
  return paths.flatMap((route, actor) => {
    if (route === current || route.work !== current.work) return []
    const step = route.stops.findIndex((s) => s.id === at.id)
    return step < 0 ? [] : [{ actor, step, name: route.name, key: route.key }]
  })
}
export function token(route: Trail, index: number) {
  const s = route.stops[index]!
  const visit = route.stops.slice(0, index).filter((p) => p.id === s.id && p.ch === s.ch).length
  return [s.id, s.ch, visit].join('.')
}
export function selection(paths: Trail[], params: URLSearchParams) {
  const actor = paths.findIndex((r) => r.key === params.get('trail'))
  if (actor < 0) return
  const route = paths[actor]!
  const step = params.has('stop')
    ? route.stops.findIndex((_, i) => token(route, i) === params.get('stop'))
    : 0
  if (step >= 0) return { actor, step }
}
export function permalink(path: Trail, index: number, chapter: number | null) {
  const params = new URLSearchParams({ trail: path.key, stop: token(path, index) })
  if (chapter !== null) params.set('chapter', String(chapter))
  return '?' + params.toString()
}
