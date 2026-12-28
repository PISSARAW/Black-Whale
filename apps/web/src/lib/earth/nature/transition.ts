export function feather(u: number, v: number, width = 0.036) {
  const distance = Math.min(u, v, 1 - u, 1 - v)
  const t = Math.min(1, Math.max(0, distance / width))
  return t * t * (3 - 2 * t)
}
