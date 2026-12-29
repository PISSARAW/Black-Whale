// Only push invalidations. All private data is fetched through the authenticated API.
export function listen(id: string, refresh: () => void) {
  if (typeof EventSource === 'undefined') return () => {}
  const feed = new EventSource('/hunter/games?' + new URLSearchParams({ scope: 'events', id }))
  let timer: ReturnType<typeof setTimeout> | undefined
  feed.onmessage = () => {
    if (timer) return
    timer = setTimeout(() => {
      timer = undefined
      refresh()
    }, 120)
  }
  return () => {
    clearTimeout(timer)
    feed.close()
  }
}
