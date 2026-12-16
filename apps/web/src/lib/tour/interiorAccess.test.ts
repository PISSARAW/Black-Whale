import { it, expect } from 'vitest'
import { theShip } from './blueprint'
import { classifyAccess, interiorArrival } from './interiorAccess'
import { linkUnderfoot, wayOutOfInterior } from './navigation'

const ship = theShip()
it('distinguishes the real suite threshold, distant entry and bedroom shortcut', () => {
  const tier = ship.plans.get('interior-room-1004')!.tier
  const exit = wayOutOfInterior(ship.links, tier)!
  const { link } = exit
  const enter = linkUnderfoot(ship.links, link.from, link.at)!
  expect(classifyAccess(enter, link.from, link.at)?.shortcut).toBeFalsy()
  expect(classifyAccess(enter, link.from, [100, 100])?.shortcut).toBe(true)
  expect(classifyAccess(exit, link.to, link.atTo!)?.shortcut).toBeFalsy()
  expect(classifyAccess(exit, 'bedroom', link.atTo!)?.shortcut).toBe(true)
  expect(interiorArrival(ship, exit)?.at).toEqual(link.at)
})
it('prioritises a nearby passage over a remote shortcut', () => {
  const entrance = ship.links.find((l) => l.kind === 'door' && !l.viewOnly)!
  const local = { ...entrance, kind: 'stair' as const, at: [100, 100] as const, to: 'landing' }
  expect(linkUnderfoot([entrance, local], entrance.from, local.at)?.to).toBe('landing')
})
