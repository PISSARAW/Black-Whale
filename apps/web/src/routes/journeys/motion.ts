export const mix = (from: number, to: number, t: number) => from + (to - from) * t
export function bearing(from: number, to: number, t: number) {
  const turn = to - from
  return from + Math.atan2(Math.sin(turn), Math.cos(turn)) * t
}
export function move(duration: number, frame: (t: number) => void) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    frame(1)
    return () => {}
  }
  const start = performance.now()
  let id = 0
  function tick(now: number) {
    const t = Math.max(0, Math.min((now - start) / duration, 1))
    frame(t * t * (3 - 2 * t))
    if (t < 1) id = requestAnimationFrame(tick)
  }
  tick(start)
  return () => cancelAnimationFrame(id)
}
