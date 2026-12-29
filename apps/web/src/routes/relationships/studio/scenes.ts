import type { Scene } from './document'
export function validFrame(s: Pick<Scene, 'x' | 'y' | 'w' | 'h'>) {
  if (!s || ![s.x, s.y, s.w, s.h].every((v) => Number.isFinite(v) && Math.abs(v) < 1e7))
    return false
  return s.w > 0 && s.h > 0
}
function validScene(s: Scene) {
  return (
    validFrame(s) &&
    typeof s.id === 'string' &&
    /^[a-zA-Z0-9-]{1,60}$/.test(s.id) &&
    typeof s.title === 'string' &&
    s.title.length <= 100 &&
    Number.isFinite(s.order)
  )
}
export function validScenes(list?: Scene[]) {
  if (list === undefined) return true
  return (
    Array.isArray(list) &&
    list.length <= 60 &&
    list.every(validScene) &&
    new Set(list.map((s) => s.id)).size === list.length
  )
}
