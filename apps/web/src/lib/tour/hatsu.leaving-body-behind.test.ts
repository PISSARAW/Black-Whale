import { describe, expect, it } from 'vitest'
import { EMPTY_WORLD, danceOffset, dancingSolidIds, solidNow, walksThroughWalls } from './hatsu'
import { ship, cast, busiest, on } from './hatsu.fixtures'

describe('leaving the body behind', () => {
  it('goes on without it, and comes back to it', () => {
    const gone = on(EMPTY_WORLD, 'projection')
    expect(gone.world.body.projected?.spaceId).toBe(busiest.space.id)
    expect(walksThroughWalls(gone.world)).toBe(true)
    const back = on(gone.world, 'projection')
    expect(back.travelTo).toBe(busiest.space.id)
    expect(back.landing).toEqual(gone.world.body.projected?.at)
    expect(back.world.body.projected).toBeNull()
    expect(walksThroughWalls(back.world)).toBe(false)
  })

  it('is pulled back the moment the body is disturbed', () => {
    const gone = on(EMPTY_WORLD, 'projection').world
    const shut = { ...gone, shut: [busiest.space.id] }
    const next = on(shut, 'enhance')
    expect(next.report).toMatchObject({ kind: 'body-disturbed', spaceId: busiest.space.id })
    expect(next.travelTo).toBe(busiest.space.id)
    expect(next.landing).toEqual(gone.body.projected?.at)
    expect(next.world.body.projected).toBeNull()
  })
})

describe('the music, the chain and the deduction', () => {
  it('needs the prologue before it can take a shape, and gives it back', () => {
    const solid = ship.structures.find((s) => s.spaceId === busiest.space.id)!
    expect(on(EMPTY_WORLD, 'mimicry', { targetSolidId: solid.id }).report).toEqual({
      kind: 'dance-needed',
    })
    const playing = on(EMPTY_WORLD, 'rhythm').world
    const worn = on(playing, 'mimicry', { targetSolidId: solid.id })
    expect(worn.world.body.mimic).toBe(solid.id)
    expect(worn.world.body.eyes).toBeGreaterThan(0)
    expect(on(worn.world, 'mimicry').world.body.mimic).toBeNull()
  })

  // Held open, not opened. The seal is another technique's hold and Melody does
  // not undo it — she plays over it — so `sealed` survives the piece and what
  // the ship's muffle actually reads is `soothed`. Put the flute down and the
  // ship closes over again, which is the ending of ch. 45.
  it('holds the three senses the monkeys sealed open, without lifting the seal', () => {
    const sealed = { ...EMPTY_WORLD, sealed: 2 }
    const soothed = on(sealed, 'melody')
    expect(soothed.world.sealed).toBe(2)
    expect(soothed.world.body.soothed).toBe(true)
    expect(soothed.report).toEqual({ kind: 'soothed', opened: true })
  })

  // Her ear reaches further than the walk draws — that is why this is worded as
  // a refusal and not as silence — but a room the visitor is not standing in is
  // a room the reconstruction cannot check.
  it('refuses to listen through a bulkhead, and says why', () => {
    const next = [...ship.spaces.values()].find((space) => space.id !== busiest.space.id)!
    const listened = on(EMPTY_WORLD, 'melody', { tune: 'bloom', targetId: next.id })
    expect(listened.report).toEqual({ kind: 'ear-refused', spaceId: next.id })
    expect(listened.world).toBe(EMPTY_WORLD)
  })

  it('puts the room the soft air was played into in flower, and takes it back', () => {
    const played = on(EMPTY_WORLD, 'melody', { tune: 'bloom' })
    expect(played.world.flowered).toEqual([busiest.space.id])
    expect(played.world.body.playing).toBe('bloom')
    // The music soothes whatever is played: the flute is Melody's either way.
    expect(played.world.body.soothed).toBe(true)
    expect(played.report).toMatchObject({ kind: 'tune-played', tune: 'bloom', on: true })

    // The flute comes down with the piece, and the senses it was holding open
    // come down with the flute: that is the ship closing over again.
    const ended = on(played.world, 'melody', { tune: 'bloom' })
    expect(ended.world.flowered).toEqual([])
    expect(ended.world.body.playing).toBeNull()
    expect(ended.world.body.soothed).toBe(false)
    expect(ended.report).toMatchObject({ kind: 'flute-lowered', tune: 'bloom' })
  })

  it('leaves the sharp air’s notes hanging without disturbing the flowers', () => {
    const flowered = on(EMPTY_WORLD, 'melody', { tune: 'bloom' }).world
    const scattered = on(flowered, 'melody', { tune: 'scatter' }).world
    expect(scattered.flowered).toEqual([busiest.space.id])
    expect(scattered.scattered).toEqual([busiest.space.id])
    expect(scattered.body.playing).toBe('scatter')
  })

  it('gets everything standing in the room dancing, and lets go when it stops', () => {
    const standing = ship.structures.filter((solid) => solid.spaceId === busiest.space.id)
    expect(standing.length).toBeGreaterThan(0)

    const dancing = on(EMPTY_WORLD, 'melody', { tune: 'dance' })
    expect(dancingSolidIds(dancing.world)).toEqual(standing.map((solid) => solid.id))
    expect(dancing.report).toMatchObject({
      kind: 'tune-played',
      tune: 'dance',
      solids: standing.length,
    })
    // Dancing is the one hold that changes nothing about the thing: it stands
    // where it stood, at the size it was.
    expect(solidNow(standing[0], dancing.world.solids[standing[0].id]).at).toEqual(standing[0].at)

    // And the hold goes with the music, so the deck bakes the room back in.
    const stopped = on(dancing.world, 'melody', { tune: 'dance' })
    expect(dancingSolidIds(stopped.world)).toEqual([])
    expect(Object.keys(stopped.world.solids)).toEqual([])
  })

  it('keeps a hold the dance did not put there when the music stops', () => {
    const moved = { ...EMPTY_WORLD }
    const solid = ship.structures.find((s) => s.spaceId === busiest.space.id)!
    const shoved = { ...moved, solids: { [solid.id]: { rotation: 40 } } }
    const dancing = on(shoved, 'melody', { tune: 'dance' }).world
    const stopped = on(dancing, 'melody', { tune: 'dance' }).world
    expect(stopped.solids[solid.id]).toEqual({ rotation: 40 })
  })

  it('hops on its own clock, and never in step with the thing beside it', () => {
    const [a, b] = ['solid:one', 'solid:two'].map((id) => danceOffset(id, 1.2))
    expect(a).not.toEqual(b)
    // Off the floor, never through it, and never far enough to leave the spot
    // the collision test still stops the visitor at.
    for (const [x, y, z] of [a, b, danceOffset('solid:one', 3.7)]) {
      expect(y).toBeGreaterThanOrEqual(0)
      expect(Math.hypot(x, z)).toBeLessThan(0.2)
    }
  })

  it('is not played at all when the flute was never raised', () => {
    const nowhere = on(EMPTY_WORLD, 'melody', { tune: 'dance', standingIn: null })
    expect(nowhere.report).toEqual({ kind: 'no-target' })
    expect(dancingSolidIds(nowhere.world)).toEqual([])
  })

  it('keeps repairs local even under Emperor Time', () => {
    const solids = ship.structures.filter((s) => s.spaceId === busiest.space.id)
    let world = on(EMPTY_WORLD, 'impact', { targetSolidId: solids[0].id }).world
    world = on(world, 'impact', { targetSolidId: solids[1].id }).world
    const far = ship.structures.find((s) => s.spaceId !== busiest.space.id)!
    world = on(world, 'impact', { targetSolidId: far.id }).world

    const here = on(world, 'healing')
    if (here.report.kind !== 'mended') throw new Error('unreachable')
    expect(here.report.solids).toBe(2)
    expect(here.world.solids[far.id]).toBeDefined()

    const enhanced = on(cast(world, 'scarlet', null).world, 'healing')
    expect(enhanced.report).toMatchObject({ kind: 'mended', solids: 2 })
    expect(enhanced.world.solids[far.id]).toBeDefined()
  })

  it('deduces holds without granting a physical enhancement', () => {
    // Two holds, from two techniques that each put exactly one on the ship.
    // Not the isolation: Marayam's beast puts a boundary *and* a room nobody
    // may leave on it, which is two, and this test is about running out.
    let world = on(EMPTY_WORLD, 'paper-spy').world
    world = on(world, 'scout').world

    const first = on(world, 'predator')
    if (first.report.kind !== 'deduced') throw new Error('unreachable')
    expect(first.report.strength).toBe(1)
    expect(first.world.body.enhance).toBe(world.body.enhance)

    const second = on(first.world, 'predator')
    expect(second.report).toMatchObject({ kind: 'deduced', strength: 2 })
    // Two holds named, and the third cast has nothing left to name.
    expect(on(second.world, 'predator').report).toEqual({ kind: 'nothing-to-deduce' })
  })

  it('starts Cookie without cancelling techniques or resetting a tunnel', () => {
    let world = on(EMPTY_WORLD, 'enhance').world
    world = on(world, 'rhythm').world
    world = { ...world, worm: { a: 'a', b: 'b', crossings: 2 } }

    const rested = on(world, 'restoration')
    expect(rested.report.kind).toBe('massage')
    expect(rested.world.body).toEqual(world.body)
    expect(rested.world.worm).toEqual(world.worm)
  })
})
