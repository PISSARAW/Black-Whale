import * as THREE from 'three'
import { BanquetDetailBuilder } from '../../src/lib/tour/banquetDetailBuilder'
import { dressBanquetChair } from '../../src/lib/tour/banquetFurniture'
import { performer } from './cast'
import { groundStride } from './physicalContact'

export function banquetListener(id: string, centre: [number, number], heading: number) {
  const who = performer({ id, pose: 'seated', heading, position: [centre[0], 0, centre[1]] })
  const animate = who.update
  // Use the common adult seat pose with the chair feet on the hall deck.
  who.update = (time) => {
    who.root.position.y = 0
    animate(time)
    groundStride(who)
  }
  return who
}

export function concertTableSeats() {
  const into = new BanquetDetailBuilder(THREE)
  const seating = [
    { id: 'court-guest-72', centre: [5.42, -14.24] as [number, number], heading: -0.22 },
    { id: 'court-guest-73', centre: [6.56, -14.33] as [number, number], heading: -0.1 },
  ].map(({ id, centre, heading }) => {
    dressBanquetChair({ into, centre, angle: -Math.PI / 2 - heading, floor: 0, frontLegs: true })
    return banquetListener(id, centre, heading)
  })
  return { seating, chairs: into.finish('concert-listeners-chairs') }
}
