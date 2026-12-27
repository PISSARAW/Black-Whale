import type { Street } from '../urban/streets'
export function network(roads: Street[]) {
  const links = new Map<number, number[]>()
  for (const { a, b } of roads) {
    links.set(a, [...(links.get(a) ?? []), b])
    links.set(b, [...(links.get(b) ?? []), a])
  }
  function path(start: number, end: number) {
    const parent = new Map([[start, -1]]),
      queue = [start]
    for (const i of queue) {
      if (i === end) break
      for (const j of links.get(i) ?? [])
        if (!parent.has(j)) {
          parent.set(j, i)
          queue.push(j)
        }
    }
    if (!parent.has(end)) return []
    const route: number[] = []
    for (let i = end; i !== -1; i = parent.get(i)!) route.push(i)
    return route.reverse()
  }
  return { links, path }
}
