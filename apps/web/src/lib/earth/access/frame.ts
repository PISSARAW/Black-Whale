export function frames(paint: () => void) {
  let pending: number | undefined
  let disposed = false
  function refresh() {
    if (disposed || pending !== undefined) return
    pending = requestAnimationFrame(() => {
      pending = undefined
      if (!disposed) paint()
    })
  }
  function destroy() {
    disposed = true
    if (pending !== undefined) cancelAnimationFrame(pending)
    pending = undefined
  }
  return { refresh, destroy }
}
