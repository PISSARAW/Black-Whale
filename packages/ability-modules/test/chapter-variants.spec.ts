import { describe, it, expect } from 'vitest'
import { scenario, people, cursor } from './chapterScene.js'
describe('chapter-specific variants', () => {
  it('ch. 406 — retries use the same number and spend the daily balance', async () => {
    const scene = scenario('love-dial-6700')
    const params = { criteria: 'ideal', callsToday: 2, inRange: false }
    expect(await scene.cast('dial', params, ['guest0'])).toBe(true)
    const phone = scene.active()
    expect(phone.attributes.guidingNumber).toMatch(/^\d{6,20}$/)
    expect(await scene.cast('dial', params, ['guest0'])).toBe(false)
    const retry = {
      effectId: phone.id,
      guidingNumber: phone.attributes.guidingNumber,
      retryReady: true,
      inRange: true,
    }
    expect(await scene.cast('narrow-down', { ...retry, guidingNumber: '00' })).toBe(false)
    expect(await scene.cast('narrow-down', retry)).toBe(true)
    expect(await scene.cast('narrow-down', retry)).toBe(false)
    expect(await scene.cast('reset-quota', { effectId: phone.id, nextDay: false })).toBe(false)
    expect(await scene.cast('reset-quota', { effectId: phone.id, nextDay: true })).toBe(true)
  })
  it('ch. 370 — all four snakes still need a separate victim and eleven seconds', async () => {
    const scene = scenario('silent-majority')
    expect(await scene.cast('summon', { candidateIds: people }, ['guest0'])).toBe(true)
    const effectId = scene.active().id
    const params = { effectId, inRange: true }
    expect(await scene.cast('send-all-four', params, ['guest0'])).toBe(false)
    for (const snakes of [0, 1.5, 5])
      expect(await scene.cast('bite', { ...params, snakes }, ['guest1'])).toBe(false)
    expect(await scene.cast('send-all-four', params, ['guest1'])).toBe(true)
    const end = { ...params, bodyId: 'body', secondsElapsed: 11 }
    expect(await scene.cast('finish-drain', { ...end, secondsElapsed: 10 })).toBe(false)
    expect(await scene.cast('finish-drain', { ...end, inRange: false })).toBe(false)
    expect(await scene.cast('finish-drain', end)).toBe(true)
    expect(scene.world().bodyStates.body).toBe('DEAD')
    expect(await scene.cast('abort-early', { effectId })).toBe(false)
  })
  it('ch. 413 and 415 — interrupted fabrication resets without losing the reading', async () => {
    const scene = scenario('combo-master', (w) => {
      w.effects.mark = {
        id: 'mark',
        abilityId: 'beyond-sacrificial-curse',
        kind: 'CURSE',
        state: 'DORMANT',
        source: { id: 'guest0', kind: 'CHARACTER' },
        targets: [],
        attributes: {},
        startedAt: cursor,
      }
    })
    expect(await scene.cast('conjure')).toBe(true)
    const args = {
      effectId: scene.active().id,
      subjectEffectId: 'mark',
      coPresent: true,
      slot: 'TOOL',
    }
    const work = (action: string, days: number) => scene.cast(action, { ...args, days })
    expect(await work('decipher', 364)).toBe(true)
    expect(await scene.cast('read-out', args)).toBe(false)
    expect(await scene.cast('interrupt', args)).toBe(true)
    expect(await work('decipher', 1)).toBe(true)
    expect(await scene.cast('read-out', args)).toBe(true)
    expect(await work('fabricate', 699)).toBe(true)
    expect(await scene.cast('interrupt', args)).toBe(true)
    expect(await work('fabricate', 1)).toBe(true)
    expect(await scene.cast('remove-curse', args)).toBe(false)
    expect(await work('fabricate', 699)).toBe(true)
    expect(await scene.cast('remove-curse', args)).toBe(true)
    expect(scene.world().effects.mark?.state).toBe('ENDED')
  })
  it('ch. 404 — ten days with one holder and no speculative further denomination', async () => {
    const scene = scenario('zhanglei-guardian-coins')
    expect(await scene.cast('mint', { serial: 'A' })).toBe(true)
    const effectId = scene.active().id
    for (const [days, value] of [
      [9, 1],
      [1, 10],
      [10, 10],
    ]) {
      expect(await scene.cast('accrue', { effectId, days })).toBe(true)
      expect(scene.active().attributes.value).toBe(value)
    }
    expect(await scene.cast('transfer', { effectId, holderId: 'guest1' })).toBe(true)
    expect(scene.active().attributes).toMatchObject({ days: 0, value: 1 })
    expect(await scene.cast('transfer', { effectId, holderId: 'guest1' })).toBe(false)
  })
  it('ch. 343 — crowd restraint cannot bypass or reuse a warning', async () => {
    const scene = scenario('cross-game')
    const restrain = () => scene.cast('restrain-a-crowd', { warned: true }, ['guest0', 'guest1'])
    expect(await scene.cast('yellow-card', {}, ['guest0'])).toBe(true)
    expect(await restrain()).toBe(false)
    expect(await scene.cast('yellow-card', {}, ['guest1'])).toBe(true)
    expect(await restrain()).toBe(true)
    expect(await restrain()).toBe(false)
  })
  it('ch. 361 — a different guest cannot accept the offer', async () => {
    const scene = scenario('momoze-guardian-solicitation')
    expect(await scene.cast('solicit', {}, ['guest0'])).toBe(true)
    const p = { effectId: scene.active().id, consented: true }
    expect(await scene.cast('accept', p, ['guest1'])).toBe(false)
    expect(await scene.cast('accept', p, ['guest0'])).toBe(true)
    expect(await scene.cast('accept', p, ['guest0'])).toBe(false)
  })
  it('ch. 381 — smoke requires exposure and an actual carrier', async () => {
    const scene = scenario('salesale-guardian-smoke')
    expect(await scene.cast('diffuse', { locationId: 'room' }, ['room'])).toBe(true)
    const effectId = Object.values(scene.world().effects).find((e) => e.attributes.memberIds)?.id
    const p = {
      effectId,
      locationId: 'room',
      exposureSeconds: 7200,
      exposureComplete: true,
      holdingBreath: false,
    }
    expect(await scene.cast('convert', { ...p, holdingBreath: true }, ['guest0'])).toBe(false)
    expect(await scene.cast('convert', p, ['guest0'])).toBe(true)
    const spread = (carrierId: string) =>
      scene.cast('spread-by-a-convert', { ...p, carrierId }, ['guest1'])
    expect(await spread('guest2')).toBe(false)
    expect(await spread('guest0')).toBe(true)
  })
})

describe('target continuity across variants', () => {
  it('keeps the original scout and only records confirmed subjects in its room', async () => {
    const scene = scenario('little-eye', (world) => {
      world.presences.guest1 = {
        entity: { id: 'guest1', kind: 'CHARACTER' },
        locationId: 'room',
        precision: 'EXACT_ROOM',
        certainty: 'CONFIRMED',
      }
    })
    expect(await scene.cast('attach', { animalId: 'roach', smallHost: true })).toBe(true)
    const params = {
      effectId: scene.active().id,
      animalId: 'roach',
      locationId: 'room',
      observedEntityIds: ['guest1'],
    }
    expect(await scene.cast('film', params)).toBe(false)
    expect(await scene.cast('pilot', { ...params, animalId: 'substitute' })).toBe(false)
    expect(await scene.cast('scout', params)).toBe(true)
    expect(await scene.cast('film', { ...params, observedEntityIds: ['guest0'] })).toBe(false)
    expect(await scene.cast('film', params)).toBe(true)
    expect(await scene.cast('dismiss', params)).toBe(true)
    expect(await scene.cast('film', params)).toBe(false)
  })
  it('requires an open relay and preserves cargo and passenger identity', async () => {
    const scene = scenario('transport-portals', (world) => {
      world.entities.port = { id: 'port', kind: 'LOCATION', label: 'Port' }
      world.entities.crate = { id: 'crate', kind: 'OBJECT', label: 'Crate' }
    })
    expect(await scene.cast('open-relay', { fromLocationId: 'port', locationId: 'room' })).toBe(
      true,
    )
    const args = { effectId: scene.active().id, locationId: 'room', cargoId: 'crate' }
    expect(await scene.cast('ship', { ...args, locationId: 'port' })).toBe(false)
    expect(await scene.cast('ship', args)).toBe(true)
    expect(scene.world().presences.crate?.locationId).toBe('room')
    expect(await scene.cast('ship-a-person', args)).toBe(false)
    const passenger = { ...args, cargoId: 'guest1' }
    expect(await scene.cast('ship', passenger)).toBe(false)
    expect(await scene.cast('ship-a-person', passenger)).toBe(true)
    expect(scene.world().presences.guest1?.entity.kind).toBe('CHARACTER')
  })
})

it('Convert Hands crosses two masks, exposes the tell and restores both identities', async () => {
  const s = scenario('convert-hands')
  expect(await s.cast('swap', { appearsAs: 'guest2' }, ['guest0'])).toBe(true)
  const [right, left] = Object.values(s.world().effects)
  expect(right).toMatchObject({
    targets: [{ id: 'guest0' }],
    attributes: { appearsAs: 'chrollo-lucilfer' },
  })
  expect(left).toMatchObject({
    targets: [{ id: 'chrollo-lucilfer' }],
    attributes: { appearsAs: 'guest0' },
  })
  expect(await s.cast('check-palms', { effectId: right!.id }, ['guest1'])).toBe(false)
  expect(await s.cast('check-palms', { effectId: right!.id }, ['guest0'])).toBe(true)
  expect(s.world().effects[right!.id]?.state).toBe('ACTIVE')
  expect(await s.cast('revert', { effectId: left!.id })).toBe(true)
  expect(Object.values(s.world().effects).every((e) => e.state === 'ENDED')).toBe(true)
  expect(await s.cast('swap-to-flee', {}, ['guest1'])).toBe(true)
  expect(s.active()).toMatchObject({
    targets: [{ id: 'chrollo-lucilfer' }],
    attributes: { appearsAs: 'guest1' },
  })
})

it('Hanzo must leave his own occupied body and can project again on return', async () => {
  const s = scenario('hanzo-skill-4', (w) => {
    const actor = Object.keys(w.abilitiesByOwner)[0]!
    w.entities.body!.originalCharacterId = actor
    w.entities.mind = {
      id: 'mind',
      label: 'Hanzo',
      kind: 'CONSCIOUSNESS',
      originalCharacterId: actor,
    }
    w.consciousnessByBody.body = 'mind'
  })
  const params = { consciousnessId: 'mind', fromBodyId: 'body' }
  expect(await s.cast('project', { ...params, consciousnessId: 'guest2' })).toBe(false)
  for (const action of ['recall', 'interrupt-by-contact']) {
    expect(await s.cast('project', params)).toBe(true)
    expect(s.world().consciousnessByBody.body).toBeNull()
    expect(await s.cast('project', params)).toBe(false)
    expect(await s.cast(action, { effectId: s.active().id })).toBe(true)
    expect(s.world().consciousnessByBody.body).toBe('mind')
  }
})
