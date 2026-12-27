import { describe, it, expect } from 'vitest'
import { scenario } from './chapterScene.js'
import { play, type Scene } from './preparedScene.js'
import { variants } from './variantScenes.js'
import { tableMove, gameSteps } from './tableScene.js'
import { readPoem } from '../src/zodiacs/poem.js'

describe('target continuity and cost of a successful variant', () => {
  it('Phinks can release one full rotation once', async () => {
    const s = scenario('ripper-cyclotron')
    await s.cast('wind-up')
    const effectId = s.active().id
    const release = () => s.cast('release-early', { effectId }, ['guest1'])
    expect(await release()).toBe(false)
    expect(await s.cast('rotate', { effectId, rotations: 1 })).toBe(true)
    expect(await release()).toBe(true)
    expect(s.active()).toMatchObject({ targets: [{ id: 'guest1' }], attributes: { rotations: 1 } })
    expect(await release()).toBe(false)
  })
  it('Basho can invoke light without a seasonal word and cannot substitute fire', async () => {
    const s = scenario('great-haiku')
    const haiku = 'Sur le pont / la lumière revient / les ombres se dissipent'
    expect(await s.cast('compose-without-a-season-word', { haiku })).toBe(true)
    const effectId = s.active().id
    expect(await s.cast('invoke', { effectId, invokedEffect: 'fire' })).toBe(true)
    expect(s.active().attributes).toMatchObject({ enhanced: false, invokedEffect: 'purification' })
    expect(await s.cast('invoke', { effectId })).toBe(false)
    expect(readPoem('En hiver / une flamme / sur le pont')).toMatchObject({
      invocation: 'fire',
      enhanced: true,
    })
    expect(readPoem('a flash of lightning').invocation).toBeUndefined()
  })
  it('the passenger and the return travel between the same two rooms', async () => {
    const s = scenario('magical-worm', (w) => {
      w.entities.origin = { id: 'origin', kind: 'LOCATION', label: 'Origin' }
      w.entities.other = { id: 'other', kind: 'LOCATION', label: 'Other' }
    })
    expect(
      await s.cast(
        'dig',
        { fromLocationId: 'origin', locationId: 'room', visitedLocationIds: ['room'] },
        ['room'],
      ),
    ).toBe(true)
    const effectId = s.active().id
    const travel = (locationId: string) =>
      s.cast('carry-a-passenger', { effectId, locationId }, ['guest1'])
    expect(await travel('other')).toBe(false)
    expect(await travel('room')).toBe(true)
    expect(s.world().presences.guest1?.locationId).toBe('room')
    const door = { effectId, fromLocationId: 'origin', kachoOpensReturn: true, fullyExited: false }
    for (const invalid of [
      { fromLocationId: 'other' },
      { kachoOpensReturn: false },
      { fullyExited: true },
    ])
      expect(await s.cast('return-through', { ...door, ...invalid })).toBe(false)
    expect(await s.cast('return-through', door)).toBe(true)
    expect(s.world().presences['prince-fugetsu']?.locationId).toBe('origin')
    expect(Object.values(s.world().effects).every((e) => e.state === 'ENDED')).toBe(true)
    expect(await travel('room')).toBe(false)
  })
  it('Voconte cannot redirect an existing threshold by changing the submitted room', async () => {
    const s = scenario('voconte-hideout-doors', (w) => {
      w.entities.origin = { id: 'origin', kind: 'LOCATION', label: 'Origin' }
    })
    await s.cast('open-door', { fromLocationId: 'origin', locationId: 'room' }, ['room'])
    const actor = s.active().source.id
    expect(await s.cast('walk-through', { effectId: s.active().id, locationId: 'origin' })).toBe(
      true,
    )
    expect(s.world().presences[actor]?.locationId).toBe('room')
  })
  it('Morena cannot use one negotiation for a substitute or award another member the awakening', async () => {
    const variant = variants.find(
      (v) => v.abilityId === 'contagion' && v.actionId === 'grant-unique-ability',
    )!
    const world = structuredClone(variant.context.worldState!)
    world.cursor = { ...world.cursor, branchId: 'simulation' }
    const scene: Scene = { variant, world, branch: 'simulation' }
    for (const action of gameSteps(variant.actionId)) {
      const move = tableMove(scene, action)
      if (action === 'infect' || action === 'witness-murder')
        await expect(play(scene, { ...move, targets: ['guest1'] })).rejects.toThrow()
      await play(scene, move)
      if (action === 'infect') await expect(play(scene, move)).rejects.toThrow()
    }
    const grant = tableMove(scene, variant.actionId)
    await expect(play(scene, { ...grant, targets: ['guest1'] })).rejects.toThrow()
    await play(scene, {
      ...grant,
      parameters: { ...grant.parameters, targetAbilityId: 'skill-hunter' },
    })
    expect(scene.world.abilitiesByOwner.person).toContain('contagion-awakening:person')
    expect(scene.world.abilitiesByOwner.person).not.toContain('skill-hunter')
    await expect(play(scene, grant)).rejects.toThrow()
  })
})

it('409 — an earlier witnessed murder still requires the kiss and the affirmative verdict', async () => {
  const variant = variants.find((v) => v.abilityId === 'contagion' && v.actionId === 'infect')!
  const world = structuredClone(variant.context.worldState!)
  world.cursor = { ...world.cursor, branchId: 'simulation' }
  const scene: Scene = { variant, world, branch: 'simulation' }
  for (const step of ['open-network', 'open-game', 'witness-murder'])
    await play(scene, tableMove(scene, step))
  await expect(play(scene, tableMove(scene, 'infect'))).rejects.toThrow()
  await play(scene, tableMove(scene, 'settle'))
  await play(scene, tableMove(scene, 'infect'))
  expect(
    Object.values(scene.world.effects).find((e) => e.attributes.memberId === 'person')?.attributes
      .level,
  ).toBe(0)
})
