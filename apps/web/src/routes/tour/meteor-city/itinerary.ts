import { exits } from './walking'

export function itinerary(from: string, to: string) {
  const paths = [[from]]
  const seen = new Set([from])
  for (const path of paths) {
    const id = path[path.length - 1]
    if (id === to) return path
    for (const exit of exits[id] ?? []) {
      if (seen.has(exit.to)) continue
      seen.add(exit.to)
      paths.push([...path, exit.to])
    }
  }
  return []
}
