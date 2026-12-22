import { describe, expect, it } from 'vitest'
import { scenario } from './chapterScene.js'

describe('Chapter references and sequenced casts', () => {
  it('364 — Air Blow cannot dispel another effect', async () => {
    const s = scenario('air-blow')
    expect(await s.cast('fire', {}, ['guest0'])).toBe(true)
    expect(s.active().attributes.emitter).toBe('left-palm')
    expect(s.world().bodyStates.body).toBe('ALIVE')
    expect(await s.cast('describe-the-full-mechanics')).toBe(false)
  })
  it('97 — the fish only injure the victim held by the original effect', async () => {
    const s = scenario('indoor-fish', (w) => {
      w.entities.room!.metadata = { sealed: true }
    })
    expect(await s.cast('release-in-the-open')).toBe(false)
    expect(await s.cast('release', { locationId: 'room' }, ['guest1'])).toBe(true)
    const effectId = s.active().id
    expect(s.world().bodyStates.body).toBe('ALIVE')
    expect(await s.cast('feel-the-bite', { effectId })).toBe(false)
    expect(await s.cast('room-opened', { effectId }, ['guest0'])).toBe(true)
    expect(s.world().bodyStates.body).toBe('INJURED')
    expect(await s.cast('room-opened', { effectId })).toBe(false)
  })
  it('77 — cannot replace the passenger on the way', async () => {
    const s = scenario('fun-fun-cloth')
    expect(await s.cast('wrap', {}, ['guest1'])).toBe(true)
    const args = { effectId: s.active().id, locationId: 'room' }
    expect(await s.cast('carry-away', args, ['guest0'])).toBe(false)
    expect(await s.cast('carry-away', args, ['guest1'])).toBe(true)
    expect(await s.cast('unwrap', args, ['guest0'])).toBe(false)
    expect(await s.cast('unwrap', args, ['guest1'])).toBe(true)
    expect(await s.cast('unwrap', args, ['guest1'])).toBe(false)
  })
  it('106 — displacement needs a destination, including speculative variants', async () => {
    const s = scenario('chrollo-teleportation')
    for (const action of [
      'displace',
      'displace-without-consent',
      'displace-through-a-wall',
      'displace-self',
    ]) {
      expect(await s.cast(action, {}, ['guest0'])).toBe(false)
      expect(await s.cast(action, { locationId: 'guest1' }, ['guest0'])).toBe(false)
      expect(
        await s.cast(action, { locationId: 'room' }, action === 'displace-self' ? [] : ['guest0']),
      ).toBe(true)
    }
  })
  it('98, 351 — one antenna suffices, removing it breaks that link only', async () => {
    const s = scenario('black-voice')
    expect(await s.cast('plant-antenna', {}, ['guest1', 'guest2'])).toBe(false)
    expect(await s.cast('plant-antenna', {}, ['guest1'])).toBe(true)
    const args = { effectId: s.active().id, order: 'stop' }
    expect(await s.cast('command-by-phone', args, ['guest1'])).toBe(true)
    expect(await s.cast('threaten-with-a-second', {}, ['guest2'])).toBe(true)
    expect(await s.cast('command', args, ['guest0'])).toBe(false)
    expect(await s.cast('plant-antenna', {}, ['guest1'])).toBe(false)
    expect(await s.cast('plant-antenna', {}, ['guest2'])).toBe(true)
    expect(await s.cast('plant-antenna', {}, ['guest3'])).toBe(false)
    expect(await s.cast('threaten-with-a-second', {}, ['guest3'])).toBe(false)
    expect(await s.cast('remove-antenna', args)).toBe(true)
    expect(await s.cast('command', args, ['guest1'])).toBe(false)
    expect(await s.cast('command', { ...args, effectId: s.active().id }, ['guest2'])).toBe(true)
  })
  it('226 — rotations accumulate and are consumed once', async () => {
    const s = scenario('ripper-cyclotron')
    expect(await s.cast('wind-up')).toBe(true)
    const effectId = s.active().id
    expect(await s.cast('wind-up')).toBe(false)
    expect(await s.cast('strike', { effectId }, ['guest0'])).toBe(false)
    for (const rotations of [0, -1, 0.5, 1, 14])
      expect(await s.cast('rotate', { effectId, rotations })).toBe(
        rotations === 1 || rotations === 14,
      )
    expect(s.active().attributes.charge).toBe(15)
    expect(await s.cast('strike', { effectId }, ['guest0'])).toBe(true)
    expect(await s.cast('strike', { effectId }, ['guest0'])).toBe(false)
  })
  it.each(['plant', 'plant-on-a-person'])(
    '225 — %s cannot eavesdrop on a different target',
    async (action) => {
      const s = scenario('surveillance-paper-dolls')
      expect(await s.cast(action, {}, ['guest1'])).toBe(true)
      const args = { effectId: s.active().id, overheardFactIds: ['heard'] }
      expect(await s.cast('report', args, ['guest0'])).toBe(false)
      expect(await s.cast('report', args, ['guest1'])).toBe(true)
      expect(await s.cast('dismiss', args)).toBe(true)
      expect(await s.cast('report', args, ['guest1'])).toBe(false)
    },
  )
  it.each(['treat', 'treat-self'])(
    '171, 201 — %s requires a complete uninterrupted session',
    async (action) => {
      const s = scenario('magical-esthetician-cookie')
      const targets = action === 'treat' ? ['guest1'] : []
      expect(await s.cast('summon')).toBe(true)
      const args = { effectId: s.active().id, elapsedMinutes: 30, uninterrupted: true }
      expect(await s.cast('summon')).toBe(false)
      expect(await s.cast(action, { ...args, elapsedMinutes: 29 }, targets)).toBe(false)
      expect(await s.cast(action, { ...args, uninterrupted: false }, targets)).toBe(false)
      expect(await s.cast(action, args, targets)).toBe(true)
      expect(s.active().attributes.sleepEquivalentHours).toBe(8)
      expect(await s.cast(action, args, targets)).toBe(false)
      expect(await s.cast('summon')).toBe(true)
    },
  )
  it('177 — full strength needs a real transformation', async () => {
    const s = scenario('biscuit-body-transformation')
    expect(await s.cast('maintain-youthful-form')).toBe(true)
    const args = { effectId: s.active().id }
    expect(await s.cast('hold-true-form', args)).toBe(false)
    expect(await s.cast('reveal-true-form', args)).toBe(true)
    expect(s.active().attributes.fullStrength).toBe(true)
    expect(await s.cast('hold-true-form', { effectId: s.active().id })).toBe(true)
  })
  it('321 — the staff must exist before its length can change', async () => {
    const s = scenario('saiyu-priest-staff')
    expect(await s.cast('lengthen-the-staff', { lengthMeters: 2 })).toBe(false)
    expect(await s.cast('conjure')).toBe(true)
    const args = { effectId: s.active().id, lengthMeters: 2 }
    expect(await s.cast('lengthen-the-staff', { ...args, lengthMeters: -1 })).toBe(false)
    expect(await s.cast('lengthen-the-staff', args)).toBe(true)
    expect(s.active().attributes.lengthMeters).toBe(2)
    expect(await s.cast('restrain', args, ['guest1'])).toBe(true)
  })
  it('320 — delivery needs a flock, destination and parcel', async () => {
    const s = scenario('bird-manipulation')
    expect(await s.cast('gather-flock')).toBe(true)
    const args = { effectId: s.active().id, locationId: 'room' }
    expect(await s.cast('deliver', args)).toBe(false)
    expect(await s.cast('deliver', { ...args, parcelId: 'ballot' })).toBe(true)
    expect(await s.cast('control-a-person', args, ['guest1'])).toBe(false)
  })
})
