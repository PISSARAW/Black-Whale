import { describe, expect, it } from 'vitest'
import { groundForMission, missionSetup } from './missions/setup'
import { selectMission } from './missions/definitions'
import { decodeSave, encodeSave } from './persistence'
import { infiltrationReducer, initialInfiltrationState } from './state'
import { NO_CAMPAIGN_PRESSURE } from './campaign'

const state = initialInfiltrationState({
  playerAt: { position: [0, 0], spaceId: 'a' },
  objectiveSpaceId: 'b',
  extractionSpaceId: 'a',
  witnesses: [],
  selection: selectMission('courier', 42),
})
describe('versioned infiltration saves', () => {
  it('round-trips the mission and camera heading', () =>
    expect(decodeSave(encodeSave(state, '2026-01-01T00:00:00Z', Math.PI / 2))).toEqual({
      version: 4,
      savedAt: '2026-01-01T00:00:00Z',
      heading: Math.PI / 2,
      state,
    }))
  it('rejects corrupt saves and migrates V2', () => {
    expect(decodeSave('{')).toBeNull()
    expect(decodeSave('{"version":1}')).toBeNull()
    const legacy = JSON.parse(encodeSave(state))
    legacy.version = 2
    delete legacy.state.journal
    expect(decodeSave(JSON.stringify(legacy))?.version).toBe(4)
  })
  it('initializes the camera and campaign data in an older V3 save', () => {
    const legacy = JSON.parse(encodeSave(state))
    legacy.version = 3
    delete legacy.heading
    delete legacy.state.visitedSpaceIds
    delete legacy.state.campaignPressure
    const save = decodeSave(JSON.stringify(legacy))
    expect(save?.heading).toBe(0)
    expect(save?.state.visitedSpaceIds).toEqual(['a'])
    expect(save?.state.campaignPressure).toEqual(NO_CAMPAIGN_PRESSURE)
  })
  it('rejects unknown and cross-mission variant ids', () => {
    const save = JSON.parse(encodeSave(state))
    for (const id of ['courier-unknown', 'report-a']) {
      save.state.mission.variantId = id
      expect(decodeSave(JSON.stringify(save))).toBeNull()
    }
  })
  it('retains the progress of a saved witness mission when trust becomes its own action', () => {
    const witness = initialInfiltrationState({
      playerAt: { position: state.player.position, spaceId: 'a' },
      objectiveSpaceId: 'b',
      extractionSpaceId: 'a',
      witnesses: [],
      selection: selectMission('impossible-witness', 42),
    })
    const legacy = JSON.parse(encodeSave(witness))
    legacy.state.objectives[0].kind = 'identify'
    legacy.state.objectives[0].state = 'confirmed'

    expect(decodeSave(JSON.stringify(legacy))?.state.objectives[0]).toMatchObject({
      id: 'gain-trust',
      kind: 'trust',
      state: 'confirmed',
    })
  })
  it('rebuilds the two required sites in an old save and preserves distinct deposits', () => {
    const ground = groundForMission(selectMission('three-princes', 7, 'princes-a'))
    const fresh = initialInfiltrationState(missionSetup(ground))
    const [first, second] = fresh.missionProgress!.objectiveSpaces!['place-sources']
    const points = fresh.missionProgress!.placementPoints!
    const legacy = JSON.parse(encodeSave(fresh))
    legacy.version = 3
    delete legacy.state.missionProgress

    const at = (state: typeof fresh, spaceId: string) =>
      infiltrationReducer(state, {
        type: 'WALKED',
        spaceId,
        position: points[spaceId],
        moving: false,
      })
    const deposit = (state: typeof fresh, spaceId: string) =>
      infiltrationReducer(at(state, spaceId), { type: 'PLANT' })

    const migrated = decodeSave(JSON.stringify(legacy))!.state
    expect(migrated.missionProgress?.objectiveSpaces?.['place-sources']).toEqual([first, second])
    const one = deposit(migrated, first)
    expect(one.objectives.find((item) => item.id === 'place-sources')?.state).toBe('unknown')
    const resumed = decodeSave(encodeSave(one))!.state
    expect(deposit(resumed, first).missionProgress?.placedSourceSpaces).toEqual([first])
    const both = deposit(resumed, second)
    expect(decodeSave(encodeSave(both))!.state.missionProgress?.placedSourceSpaces).toEqual([
      first,
      second,
    ])
    expect(both.objectives.find((item) => item.id === 'place-sources')?.state).toBe('believed')
  })
  it('keeps the walk out of the journal, and out of the save', () => {
    let walked = state
    for (let frame = 0; frame < 600; frame++) {
      walked = infiltrationReducer(walked, {
        type: 'WALKED',
        position: [frame / 100, 0],
        spaceId: 'a',
        moving: true,
      })
    }
    expect(walked.journal).toHaveLength(0)
    const bloated = { ...state, journal: [{ id: 'w', at: 0, type: 'WALKED', actor: 'player' }] }
    expect(decodeSave(encodeSave(bloated as typeof state))?.state.journal).toEqual([])
  })
})
