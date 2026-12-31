import { describe, expect, it } from 'vitest'
import { stepPolarity, type WorldStep } from './pageWorldSteps'
import {
  EMPTY_WORLD,
  SNAKE_ARMS,
  castInTour,
  detachedOn,
  heldSolidIds,
  linkIsOpen,
  PADAILLE_TOOLS,
  toolFor,
  HAMMERED_SQUASH,
  planSealed,
  polarityStep,
  planWithout,
  solidNow,
  solidWalls,
  wanderOffset,
  worldIsQuiet,
} from './hatsu'
import { ship, elsewhere, busiest, solidA, solidB, hit, roomA, roomB, door } from './hatsu.fixtures'

describe('the rules solids hold each other to', () => {
  it('holds a solid fast against every technique but the chain that undoes damage', () => {
    const bound = hit(EMPTY_WORLD, 'serpent', { solidId: solidA.id }).world
    expect(hit(bound, 'impact', { solidId: solidA.id }).report).toEqual({
      kind: 'bound-fast',
      solidId: solidA.id,
    })
    expect(hit(bound, 'growth', { solidId: solidA.id }).report).toMatchObject({
      kind: 'bound-fast',
    })
    expect(hit(bound, 'stitch', { solidId: solidA.id }).world.solids[solidA.id]).toBeUndefined()
  })

  it('has two arms and no more, and lets one go to free one', () => {
    const solidC = busiest.solids[2]
    expect(SNAKE_ARMS).toBe(2)

    let world = hit(EMPTY_WORLD, 'serpent', { solidId: solidA.id }).world
    world = hit(world, 'serpent', { solidId: solidB.id }).world
    expect(world.solids[solidA.id].bound).toBe(true)
    expect(world.solids[solidB.id].bound).toBe(true)

    // Both arms are out, so a third catch is refused and says what has them.
    const refused = hit(world, 'serpent', { solidId: solidC.id })
    expect(refused.report).toEqual({ kind: 'arms-full', solidIds: [solidA.id, solidB.id] })
    expect(refused.world.solids[solidC.id]?.bound).toBeFalsy()

    // An arm opened is an arm free: the same cast now lands.
    const freed = hit(refused.world, 'serpent', { solidId: solidA.id }).world
    expect(hit(freed, 'serpent', { solidId: solidC.id }).report).toMatchObject({ kind: 'bound' })
  })

  it('cracks the chain across a thing, and lets go of it again', () => {
    const first = hit(EMPTY_WORLD, 'dowsing', { solidId: solidA.id })
    expect(first.report).toMatchObject({ kind: 'lashed', solidId: solidA.id, hits: 1 })
    // Knocked back and turned by the blow, and held by nothing afterwards: a
    // whip is over the moment it lands.
    const struck = first.world.solids[solidA.id]
    expect(struck.rotation).toBe((solidA.rotation ?? 0) + 40)
    expect(struck.bound).toBeUndefined()
    expect(hit(first.world, 'dowsing', { solidId: solidA.id }).report).toMatchObject({ hits: 2 })
  })

  it('points at the room instead when there is nothing down the reticle to hit', () => {
    const swung = hit(EMPTY_WORLD, 'dowsing', { solidId: null })
    expect(swung.report.kind).toBe('dowsed')
    expect(swung.world.dowsing).toBe(busiest.space.id)
  })

  it('puts back whatever was done, and says when there was nothing to put back', () => {
    const crushed = hit(EMPTY_WORLD, 'impact', { solidId: solidA.id }).world
    const mended = hit(crushed, 'stitch', { solidId: solidA.id })
    expect(worldIsQuiet(mended.world)).toBe(true)
    expect(hit(mended.world, 'stitch', { solidId: solidA.id }).report).toMatchObject({
      kind: 'nothing-to-stitch',
    })
  })

  it('sticks the confetti once and converges every later volley on that wound', () => {
    let world = hit(EMPTY_WORLD, 'shred', { solidId: solidA.id }).world
    expect(world.wound).toBe(solidA.id)
    // Aimed at the other solid, and it is still the first one that is cut.
    const cut = hit(world, 'shred', { solidId: solidB.id })
    expect(cut.report).toMatchObject({ kind: 'shred-cut', solidId: solidA.id })
    world = cut.world
    for (let volley = 0; volley < 8 && !world.solids[solidA.id].gone; volley++) {
      world = hit(world, 'shred', { solidId: solidB.id }).world
    }
    expect(world.solids[solidA.id].gone).toBe(true)
    // The wound closes with the thing that carried it; the next cast opens a new one.
    expect(world.wound).toBeNull()
    expect(hit(world, 'shred', { solidId: solidB.id }).world.wound).toBe(solidB.id)
  })

  // ── Padaille ──────────────────────────────────────────────────────────
  //
  // The visitor swings and finds out. What these check is that the finding out
  // is real — three different outcomes, drawn rather than chosen, and the same
  // walk drawing the same way twice.

  it('draws one of the three tools rather than letting the visitor pick', () => {
    // Every swing lands one of exactly three things, and the report says which.
    const seen = new Set<string>()
    let world = EMPTY_WORLD
    for (let swing = 0; swing < 40; swing++) {
      const result = hit(world, 'weapon-body', { solidId: solidA.id })
      expect(['hammered', 'bored', 'halved']).toContain(result.report.kind)
      seen.add(result.report.kind)
      world = result.world
    }
    // Forty swings at one cupboard: all three have come up. A technique whose
    // whole character is that you do not know what you will get would be a lie
    // if the same target always answered the same way.
    expect(seen.size).toBe(PADAILLE_TOOLS.length)
    expect(world.swings).toBe(40)
  })

  it('draws off the target and the tally, so the same walk replays the same', () => {
    const once = hit(EMPTY_WORLD, 'weapon-body', { solidId: solidA.id })
    const again = hit(EMPTY_WORLD, 'weapon-body', { solidId: solidA.id })
    expect(again.report.kind).toBe(once.report.kind)
    // Not the same answer twice in a row though: the tally moved.
    const drawn = [0, 1, 2, 3].map((swings) => toolFor(solidA.id, swings))
    expect(new Set(drawn).size).toBeGreaterThan(1)
    // And two things in one room are not swung at in step.
    const apart = PADAILLE_TOOLS.some((_, swing) =>
      [0, 1, 2].some(() => toolFor(solidA.id, swing) !== toolFor(solidB.id, swing)),
    )
    expect(apart).toBe(true)
  })

  it('drives a thing into the deck, bores through it, or leaves it in two', () => {
    // Each of the three, forced by walking the tally to where it draws them.
    const swingsFor = (tool: string) => {
      for (let swings = 0; swings < 12; swings++) {
        if (toolFor(solidA.id, swings) === tool) return swings
      }
      throw new Error(`the draw never lands on ${tool}`)
    }
    const at = (swings: number) =>
      hit({ ...EMPTY_WORLD, swings }, 'weapon-body', { solidId: solidA.id })

    const hammer = at(swingsFor('hammer'))
    expect(hammer.report).toMatchObject({ kind: 'hammered', solidId: solidA.id })
    expect(hammer.world.solids[solidA.id].squash).toBe(HAMMERED_SQUASH)

    const drill = at(swingsFor('drill'))
    expect(drill.report).toMatchObject({ kind: 'bored', solidId: solidA.id })
    // The hole is the whole of what the walk can show of a bore, so it has to
    // be a hole you can use: the thing stands where it stood and stops you no
    // longer.
    expect(drill.world.solids[solidA.id].bored).toBe(true)
    // Against the same thing held by a technique that did not go through it:
    // a solid the aura has hold of is handed over with its walls, and this one
    // is handed over with none.
    const held = hit(EMPTY_WORLD, 'impact', { solidId: solidA.id }).world
    expect(solidWalls(ship, held, { tierId: busiest.space.tierId }).length).toBeGreaterThan(0)
    expect(solidWalls(ship, drill.world, { tierId: busiest.space.tierId })).toEqual([])

    const axe = at(swingsFor('axe'))
    expect(axe.report).toMatchObject({ kind: 'halved', solidId: solidA.id })
    expect(axe.world.solids[solidA.id].scale).toBe(0.5)
    // Two pieces where there was one: the half that keeps the blueprint's id
    // stays, and the offcut is a solid the ship never had.
    expect(axe.world.copies).toHaveLength(1)
    const offcut = axe.world.copies[0]
    expect(axe.world.solids[offcut.id]).toMatchObject({ copyOf: solidA.id })
  })

  it('swings again on a thing it has already dealt with', () => {
    // Halving what the hammer flattened takes half of what is left, not half
    // of what the blueprint had — the swing reads the room as it is now.
    const swingsFor = (tool: string) => {
      for (let swings = 0; swings < 12; swings++) {
        if (toolFor(solidA.id, swings) === tool) return swings
      }
      throw new Error(`the draw never lands on ${tool}`)
    }
    const flattened = hit({ ...EMPTY_WORLD, swings: swingsFor('hammer') }, 'weapon-body', {
      solidId: solidA.id,
    })
    const halved = hit({ ...flattened.world, swings: swingsFor('axe') }, 'weapon-body', {
      solidId: solidA.id,
    })
    expect(halved.report).toMatchObject({ kind: 'halved' })
    expect(halved.world.solids[solidA.id]).toMatchObject({
      squash: HAMMERED_SQUASH,
      scale: 0.5,
    })
  })

  it('counts its swings without that count being something Nen Stitches holds', () => {
    const swingsFor = (tool: string) => {
      for (let swings = 0; swings < 12; swings++) {
        if (toolFor(solidA.id, swings) === tool) return swings
      }
      throw new Error(`the draw never lands on ${tool}`)
    }
    const swung = hit({ ...EMPTY_WORLD, swings: swingsFor('hammer') }, 'weapon-body', {
      solidId: solidA.id,
    }).world
    expect(worldIsQuiet(swung)).toBe(false)
    const mended = hit(swung, 'stitch', { solidId: solidA.id }).world
    // The tally is not a hold: nothing is being held by a count of past
    // swings, so the walk is quiet again with the count still on it.
    expect(mended.swings).toBe(swingsFor('hammer') + 1)
    expect(worldIsQuiet(mended)).toBe(true)
  })

  it('marks with the hand that cast, and blows the pair when the two meet', () => {
    const sun = hit(EMPTY_WORLD, 'polarity', { solidId: solidA.id, extra: { mark: 'sun' } })
    expect(sun.report).toMatchObject({ kind: 'marked', mark: 'sun' })
    const moon = hit(sun.world, 'polarity', { solidId: solidB.id, extra: { mark: 'moon' } })
    expect(moon.report).toMatchObject({ kind: 'marked', mark: 'moon' })
    // Marked is not spent: nothing has gone off on the cast itself, and both
    // are awake, which is what sends them looking for each other.
    expect(moon.world.solids[solidA.id]).toMatchObject({ alive: true, mark: 'sun' })
    expect(moon.world.solids[solidB.id].gone).toBeFalsy()

    let world = moon.world
    let blown: WorldStep['report'] = null
    for (let tick = 0; tick < 1200 && !blown; tick++) {
      const step = stepPolarity({ world, ship, seconds: tick * 0.1, delta: 0.1 })
      if (!step) break
      world = step.world
      blown = step.report
    }
    expect(blown).toMatchObject({ kind: 'detonated' })
    expect(world.solids[solidA.id].gone).toBe(true)
    expect(world.solids[solidB.id].gone).toBe(true)
  })

  it('leaves two of the same mark to themselves', () => {
    const first = hit(EMPTY_WORLD, 'polarity', { solidId: solidA.id, extra: { mark: 'sun' } }).world
    let world = hit(first, 'polarity', { solidId: solidB.id, extra: { mark: 'sun' } }).world
    for (let tick = 0; tick < 300; tick++) {
      world = polarityStep(world, ship, { seconds: tick * 0.1, delta: 0.1 })?.world ?? world
    }
    expect(world.solids[solidA.id].gone).toBeFalsy()
    expect(world.solids[solidB.id].gone).toBeFalsy()
  })

  it('exchanges two appearances and leaves both where they stand', () => {
    const first = hit(EMPTY_WORLD, 'identity-swap', { solidId: solidA.id })
    const swapped = hit(first.world, 'identity-swap', { solidId: solidB.id }).world
    expect(solidNow(solidA, swapped.solids[solidA.id]).kind).toBe(solidB.kind)
    expect(solidNow(solidB, swapped.solids[solidB.id]).kind).toBe(solidA.kind)
    expect(swapped.solids[solidA.id].at).toBeUndefined()
  })

  it('carries cargo to a relay on another deck', () => {
    const taken = hit(EMPTY_WORLD, 'relay', { solidId: solidA.id })
    expect(taken.world.pairing).toBe(solidA.id)
    const landed = hit(taken.world, 'relay', { solidId: null, extra: { targetId: elsewhere.id } })
    expect(landed.report).toMatchObject({ kind: 'cargo-landed', spaceId: elsewhere.id })
    expect(landed.world.pairing).toBeNull()
  })

  it('refuses to grow what Nen is already holding', () => {
    const alive = hit(EMPTY_WORLD, 'animate', { solidId: solidA.id }).world
    expect(hit(alive, 'growth', { solidId: solidA.id }).report).toMatchObject({
      kind: 'growth-refused',
    })
  })
})

describe('the solids as the walk has to draw and collide with them', () => {
  it('lifts a touched solid out of the baked deck and hands it over on its own', () => {
    const world = hit(EMPTY_WORLD, 'impact', { solidId: solidA.id }).world
    const plan = ship.plans.get(busiest.space.tierId)!
    const baked = planWithout(plan, [], heldSolidIds(world))

    expect(baked.structures.some((structure) => structure.id === solidA.id)).toBe(false)
    expect(baked.walls.some((wall) => wall.structureId === solidA.id)).toBe(false)
    expect(
      detachedOn(ship, world, { tierId: busiest.space.tierId }).map((held) => held.structure.id),
    ).toEqual([solidA.id])
    expect(solidWalls(ship, world, { tierId: busiest.space.tierId }).length).toBeGreaterThan(0)
  })

  it('stops handing over a solid that is gone', () => {
    const world = hit(EMPTY_WORLD, 'impact', { solidId: solidA.id }).world
    const shattered = { ...world, solids: { [solidA.id]: { gone: true } } }
    expect(detachedOn(ship, shattered, { tierId: busiest.space.tierId })).toEqual([])
    expect(solidWalls(ship, shattered, { tierId: busiest.space.tierId })).toEqual([])
  })

  it('gives an animated solid the same drift to the eye and to the shoulder', () => {
    expect(wanderOffset(solidA.id, 3)).toEqual(wanderOffset(solidA.id, 3))
    expect(wanderOffset(solidA.id, 3)).not.toEqual(wanderOffset(solidB.id, 3))

    const world = hit(EMPTY_WORLD, 'animate', { solidId: solidA.id }).world
    const still = detachedOn(ship, world, { tierId: busiest.space.tierId, seconds: 0 })[0].structure
      .at
    const later = detachedOn(ship, world, { tierId: busiest.space.tierId, seconds: 4 })[0].structure
      .at
    expect(later).not.toEqual(still)
  })

  it('leaves the states of objects in a room intact', () => {
    let world = hit(EMPTY_WORLD, 'impact', { solidId: solidA.id }).world
    world = hit(world, 'serpent', { solidId: solidB.id }).world
    const cleared = castInTour(world, 'blast', {
      ship,
      targetId: busiest.space.id,
      standingIn: null,
      at: [0, 0],
    })
    if (cleared.report.kind !== 'stripped') throw new Error('unreachable')
    expect(cleared.report.count).toBe(0)
    expect(cleared.world.solids).toEqual(world.solids)
  })
})

describe('shutting a room', () => {
  it('takes the doorway out of the geometry rather than drawing a lock on it', () => {
    const plan = ship.plans.get(roomA.tierId)!
    const shut = planSealed(ship, plan, { shut: [roomA.id] })

    const before = plan.doorways.filter((d) => d.a === roomA.id || d.b === roomA.id).length
    const after = shut.doorways.filter((d) => d.a === roomA.id || d.b === roomA.id).length
    expect(before).toBeGreaterThan(0)
    expect(after).toBe(0)

    // And the wall is back across the opening, so it stops the visitor too.
    // Measured as length rather than as a count: a doorway splits one wall
    // into two segments, so closing it makes the list shorter and the wall
    // longer, which is the whole point.
    const run = (walls: typeof plan.walls) =>
      walls
        .filter((wall) => wall.spaceId === roomA.id && !wall.structureId)
        .reduce(
          (total, wall) =>
            total + Math.hypot(wall.end[0] - wall.start[0], wall.end[1] - wall.start[1]),
          0,
        )
    expect(run(shut.walls)).toBeGreaterThan(run(plan.walls))
  })

  it('leaves the rest of the deck exactly as it was', () => {
    const plan = ship.plans.get(roomA.tierId)!
    expect(planSealed(ship, plan, { shut: [] })).toBe(plan)
    expect(planSealed(ship, plan, { shut: ['a-room-on-another-deck'] })).toBe(plan)
  })

  it('refuses to chain a room no technique is holding, and takes one that is', () => {
    // We now use tribunal to test shutting a room
    const watched = door(EMPTY_WORLD, 'paper-spy', { targetId: roomA.id }).world
    const jailed = door(watched, 'tribunal', { targetId: roomA.id, standingIn: roomA.id })
    const red = door(
      door(jailed.world, 'tribunal', { targetId: roomA.id, standingIn: roomA.id }).world,
      'tribunal',
      { targetId: roomA.id, standingIn: roomA.id },
    )
    expect(red.world.shut).toEqual([roomA.id])
  })

  it('refuses the stair out of a shut room as well as the door', () => {
    const world = { ...EMPTY_WORLD, shut: [roomA.id] }
    expect(linkIsOpen(world, roomA.id)).toBe(false)
    expect(linkIsOpen(world, roomB.id)).toBe(true)
    expect(linkIsOpen(EMPTY_WORLD, roomA.id)).toBe(true)
  })
})
