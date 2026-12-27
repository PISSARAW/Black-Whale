import { it, expect } from 'vitest'
import { createEmptyWorld } from '@black-whale/canon-engine'
import { confirmedHatsuTargets } from './hatsuTargets'
function mission(): Parameters<typeof confirmedHatsuTargets>[0] {
  const state = createEmptyWorld({
    branchId: 'test',
    eventId: 'test',
    chapterNumber: 400,
    localSequence: 0,
    ordinal: 1,
  })
  state.entities.body = { id: 'body', kind: 'BODY', originalCharacterId: 'phinks', label: 'Body' }
  state.entities.mind = {
    id: 'mind',
    kind: 'CONSCIOUSNESS',
    originalCharacterId: 'hisoka',
    label: 'Mind',
  }
  state.entities.phinks = { id: 'phinks', kind: 'CHARACTER', label: 'Phinks' }
  state.abilitiesByOwner.phinks = ['ripper-cyclotron']
  return {
    state,
    allowedCharacters: new Set(),
    unitConditions: {},
    factions: [
      {
        id: 'phantom-troupe',
        name: 'Brigade',
        members: [{ character: { id: 'phinks', canonicalName: 'Phinks' }, role: 'member' }],
      },
    ],
    intel: {
      seen: { entityId: 'body', locationId: 'room', observedTurn: 1, certainty: 'CONFIRMED' },
    },
  }
}
const absent = { confirmedHostilesAtTarget: 0, targetUsesNen: false, targetHasSpider: false }
it('deduplicates the body and its confirmed character', () => {
  const world = mission()
  world.intel.second = { ...world.intel.seen!, entityId: 'phinks' }
  expect(confirmedHatsuTargets(world, 'room')).toEqual({
    confirmedHostilesAtTarget: 1,
    targetUsesNen: true,
    targetHasSpider: true,
  })
})
it('does not lend the former occupant’s affiliation or ability to a replacement', () => {
  const world = mission()
  world.state.consciousnessByBody.body = 'mind'
  world.state.abilitiesByOwner.body = ['ripper-cyclotron']
  expect(confirmedHatsuTargets(world, 'room')).toEqual({ ...absent, confirmedHostilesAtTarget: 1 })
  world.state.consciousnessByBody.body = null
  expect(confirmedHatsuTargets(world, 'room')).toEqual(absent)
})
it('excludes allied and eliminated characters, and inanimate objects', () => {
  const world = mission()
  world.allowedCharacters.add('phinks')
  expect(confirmedHatsuTargets(world, 'room')).toEqual(absent)
  world.allowedCharacters.clear()
  world.unitConditions.body = 'ELIMINATED'
  expect(confirmedHatsuTargets(world, 'room')).toEqual(absent)
  world.unitConditions.body = 'READY'
  world.state.entities.body = { id: 'body', kind: 'OBJECT', label: 'Chair' }
  expect(confirmedHatsuTargets(world, 'room')).toEqual(absent)
})
