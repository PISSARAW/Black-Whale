import type { RoomShape, RoutePlace } from '$lib/shipRoutes'

type Point = readonly [number, number]
interface Space extends RoutePlace {
  shape: RoomShape
}

export function previewSpaces(places: RoutePlace[]) {
  const rooms = places.filter((place): place is Space => Boolean(place.shape?.footprint.length))
  const level =
    rooms.find((room) => room.shape.level !== room.deck)?.shape.level ?? rooms[0]?.shape.level
  // The cutaway and the envelope on the deck use different coordinate frames.
  return rooms.filter((room) => room.shape.level === level)
}

/** Orthographic projection, with depth-sorted translucent walls and an open roof. */
export function roomModel(rooms: Space[], angle: number) {
  const points = rooms.flatMap(({ shape }) => shape.footprint)
  if (!points.length) return null
  const xs = points.map(([x]) => x)
  const zs = points.map(([, z]) => z)
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2
  const cz = (Math.min(...zs) + Math.max(...zs)) / 2
  const radians = (angle * Math.PI) / 180
  const sin = Math.sin(radians)
  const cos = Math.cos(radians)
  const radius = Math.max(...points.map(([x, z]) => Math.hypot(x - cx, z - cz)), 1)
  const height = Math.max(...rooms.map(({ shape }) => shape.height))
  const scale = Math.min(148 / radius, 174 / (radius * 1.16 + height * 0.815))
  function rotate([x, z]: Point) {
    return { x: (x - cx) * cos - (z - cz) * sin, z: (x - cx) * sin + (z - cz) * cos }
  }
  function project(point: Point, elevation = 0) {
    const { x, z } = rotate(point)
    return [160 + x * scale, 100 + (z * 0.58 + (0.5 * height - elevation) * 0.815) * scale].join(
      ',',
    )
  }
  const floors = rooms.map(({ shape }) => shape.footprint.map((point) => project(point)).join(' '))
  const walls = rooms.flatMap(({ shape }, index) =>
    shape.footprint.map((a, i, polygon) => {
      const b = polygon[(i + 1) % polygon.length]
      const depth = (rotate(a).z + rotate(b).z) / 2
      return {
        index,
        depth,
        points: [project(a), project(b), project(b, shape.height), project(a, shape.height)].join(
          ' ',
        ),
      }
    }),
  )
  return { floors, walls: walls.sort((a, b) => a.depth - b.depth) }
}
