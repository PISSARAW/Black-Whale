import { describe, expect, it } from 'vitest'
import { roomModel, previewSpaces } from './roomModel'

const space = (level: string) => ({
  name: 'Cabin',
  nameFr: 'Cabine',
  location: 'room',
  deck: 'tier-1',
  shape: {
    level,
    height: 2.5,
    footprint: [
      [0, 0],
      [6, 0],
      [6, 3],
      [0, 3],
    ] as [number, number][],
  },
})

describe('room cutaway', () => {
  it('keeps the deck envelope out of interior coordinates', () => {
    const rooms = previewSpaces([space('tier-1'), space('interior'), space('interior')])
    expect(rooms.map((room) => room.shape.level)).toEqual(['interior', 'interior'])
  })
  it('rotates all faces inside the view and leaves an unknown room empty', () => {
    expect(roomModel([], 0)).toBeNull()
    const rooms = previewSpaces([space('tier-1')])
    const front = roomModel(rooms, 0)!
    expect(front.walls).toHaveLength(4)
    expect(roomModel(rooms, 90)?.floors).not.toEqual(front.floors)
    for (let angle = 0; angle < 360; angle += 15) {
      const model = roomModel(rooms, angle)!
      for (const wall of model.walls) {
        for (const point of wall.points.split(' ')) {
          const [x, y] = point.split(',').map(Number)
          expect(x >= 0 && x <= 320 && y >= 0 && y <= 200).toBe(true)
        }
      }
    }
  })
})
