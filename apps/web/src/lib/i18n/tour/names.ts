import places from './places.ar.json'
import objects from './objects.ar.json'

const rooms: Record<string, string> = places
const furnishings: Record<string, string> = objects

export function arabicName(name: string): string {
  if (Object.hasOwn(rooms, name)) return rooms[name]
  const key = name.replace(/\d+/g, '#')
  if (!Object.hasOwn(furnishings, key)) return name
  const numbers = name.match(/\d+/g) ?? []
  let i = 0
  return furnishings[key].replace(/#/g, () => numbers[i++])
}
