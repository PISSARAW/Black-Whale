import { expect, it } from 'vitest'
import { PerspectiveCamera, Scene } from 'three'
import { createEncounters, type Encounter } from './encounters'
import { children } from './players'
import { createWalk } from './roaming'
import { district } from './walking'

function setup() {
  const scene = new Scene()
  const camera = new PerspectiveCamera()
  camera.position.set(0, 1.62, 16)
  camera.rotation.y = Math.PI
  const terrain = { floor: () => 0, canRise: () => true, obstructed: () => false }
  const events: Encounter[] = []
  const parties: string[][] = []
  const crowd = createEncounters(
    scene,
    (event) => events.push(event),
    (ids) => parties.push(ids),
  )
  const tick = (time: number) =>
    crowd.tick({
      camera,
      area: 'city',
      time,
      terrain,
      walking: true,
      fast: false,
      motion: { feet: 0, ground: 0, velocity: 0, grip: null, airborne: false },
    })
  return { crowd, tick, scene, camera, events, terrain, parties }
}

it('pauses for a conversation, resumes walking and removes the selected child', () => {
  const { crowd, tick, scene, events } = setup()
  tick(100)
  expect(events.at(-1)).toEqual({ id: 'uvogin', talking: false })
  const actor = scene.getObjectByName('meteor-city-uvogin-child')!
  const start = actor.position.clone()
  crowd.interact()
  tick(9000)
  expect(events.at(-1)?.talking).toBe(true)
  expect(actor.position.distanceTo(start)).toBeLessThan(0.01)
  crowd.close()
  tick(9200)
  expect(actor.position.distanceTo(start)).toBeGreaterThan(0.1)
  crowd.exclude('uvogin')
  tick(9300)
  expect(actor.parent).toBeNull()
  crowd.dispose()
  expect(scene.children).toHaveLength(0)
})

it('requires a clear line of sight and closes the conversation on departure', () => {
  const { crowd, tick, camera, events, terrain } = setup()
  terrain.obstructed = () => true
  tick(100)
  expect(events).toHaveLength(0)
  terrain.obstructed = () => false
  tick(200)
  crowd.interact()
  expect(events.at(-1)?.talking).toBe(true)
  camera.position.z = 10
  tick(300)
  expect(events.at(-1)).toBeNull()
  crowd.dispose()
})

it('the walks reach all twelve locations', () => {
  const visited = new Set<string>()
  for (const [id] of children) {
    const walk = createWalk(id)
    for (let i = 0; i < 1400; i++) {
      walk.advance(0.15)
      visited.add(district(walk.p.area, walk.p))
    }
  }
  expect(visited.size).toBe(12)
})

it('invites multiple children, releases one and excludes the playable child', () => {
  const { crowd, tick, scene, camera, parties, events } = setup()
  tick(100)
  crowd.invite()
  expect(parties).toHaveLength(0)
  crowd.interact()
  crowd.invite()
  expect(events.at(-1)).toBeNull()
  expect(parties.at(-1)).toEqual(['uvogin'])
  camera.position.z = 21
  crowd.regroup()
  tick(200)
  crowd.interact()
  crowd.invite()
  expect(parties.at(-1)).toEqual(['uvogin', 'franklin-bordeau'])
  tick(500)
  crowd.release('uvogin')
  expect(parties.at(-1)).toEqual(['franklin-bordeau'])
  crowd.exclude('franklin-bordeau')
  tick(600)
  expect(parties.at(-1)).toEqual([])
  expect(scene.getObjectByName('meteor-city-franklin-bordeau-child')).toBeUndefined()
  crowd.dispose()
})

it('only lets nearby visible children speak and yields to a direct conversation', () => {
  const { crowd, tick } = setup()
  const events: (string | null)[] = []
  crowd.listen((line) => events.push(line?.speaker ?? null))
  crowd.exclude('franklin-bordeau')
  tick(100)
  tick(1200)
  expect(events).toEqual(['uvogin'])
  crowd.interact()
  tick(8000)
  expect(events).toEqual(['uvogin', null])
  crowd.dispose()
})
