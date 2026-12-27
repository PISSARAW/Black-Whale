import { describe, expect, it } from 'vitest'
import { selectMission } from './missions/definitions'
import { groundForMission, missionSetup } from './missions/setup'
import { borrowableHatsu, hatsuIntel, planHatsu } from './hatsu'
import { filamentTargets, updateFilament } from './hatsuFilament'
import { updateInfiltration } from './loop'
import { infiltrationReducer, initialInfiltrationState, type InfiltrationState } from './state'

const ground = groundForMission(selectMission('missing-report', 0x5eed))
const start = () => initialInfiltrationState(missionSetup(ground))

function enterWitnessRoom(
  state: InfiltrationState,
  id: InfiltrationState['witnesses'][number]['id'],
) {
  const witness = state.witnesses.find((candidate) => candidate.id === id)!
  const walking = infiltrationReducer(state, {
    type: 'WALKED',
    position: witness.position,
    spaceId: witness.spaceId,
    moving: false,
  })
  return infiltrationReducer(walking, { type: 'TARGET_HATSU', witnessId: id })
}

describe('playable Hatsu consequences', () => {
  it('keeps Body and Soul exposure after the pressure gauges are recomputed', () => {
    const selected = infiltrationReducer(start(), { type: 'SELECT_HATSU', id: 'body-and-soul' })
    const cast = infiltrationReducer(enterWitnessRoom(selected, 'guard'), { type: 'CAST_HATSU' })
    const advanced = updateInfiltration(cast, { ...ground, dt: 0.1 })
    expect(advanced.alert).toBeGreaterThanOrEqual(28)
    expect(advanced.coverIntegrity).toBeLessThanOrEqual(65)
    expect(advanced.journal.some((entry) => entry.type === 'HATSU_EXPOSURE')).toBe(true)
  })

  it('catches a patrolling witness only when they cross the selected passage', () => {
    const selected = infiltrationReducer(start(), { type: 'SELECT_HATSU', id: 'bungee-gum' })
    const { at, spaceId } = filamentTargets(selected)[0]
    const close = infiltrationReducer(selected, {
      type: 'WALKED',
      position: at,
      spaceId: selected.player.spaceId,
      moving: false,
    })
    const cast = infiltrationReducer(
      infiltrationReducer(close, { type: 'TARGET_HATSU', spaceId }),
      { type: 'CAST_HATSU' },
    )
    const from = cast.player.spaceId!
    expect(cast.social?.filament).toMatchObject({ from, to: spaceId })
    const approaching = {
      ...cast,
      witnesses: cast.witnesses.map((item) =>
        item.id === 'guard' ? { ...item, spaceId: from } : item,
      ),
    }
    expect(updateFilament(approaching, approaching.witnesses).social?.restrained).toBeUndefined()
    const crossing = approaching.witnesses.map((item) =>
      item.id === 'guard' ? { ...item, spaceId } : item,
    )
    const triggered = updateFilament(approaching, crossing)
    expect(triggered.social?.filament).toBeUndefined()
    expect(triggered.social?.restrained?.witnessId).toBe('guard')
  })

  it('binds the four steps of Skill Hunter to one witness and one hour', () => {
    const selected = infiltrationReducer(start(), { type: 'SELECT_HATSU', id: 'skill-hunter' })
    const target = infiltrationReducer(enterWitnessRoom(selected, 'nenGuard'), {
      type: 'TARGET_HATSU',
      abilityId: 'secret-window',
    })
    const cast = (s: InfiltrationState) => infiltrationReducer(s, { type: 'CAST_HATSU' })
    const answered = cast(cast(cast(target)))
    expect(answered.social?.borrowed).toBeUndefined()
    expect(cast({ ...answered, clock: 3600 }).social?.acquisition?.stage).toBe(1)
    expect(cast(answered).social?.borrowed?.abilityId).toBe('secret-window')
  })

  it('acquires a selected power before activating it, and exhausts the Dolphin loan', () => {
    const selected = infiltrationReducer(start(), { type: 'SELECT_HATSU', id: 'stealth-dolphin' })
    const atGuard = enterWitnessRoom(selected, 'nenGuard')
    expect(borrowableHatsu(atGuard).map((ability) => ability.id)).toContain('secret-window')
    const targeting = infiltrationReducer(atGuard, {
      type: 'TARGET_HATSU',
      abilityId: 'secret-window',
    })
    const drained = infiltrationReducer(targeting, { type: 'CAST_HATSU' })
    const active = infiltrationReducer(drained, { type: 'CAST_HATSU' })
    expect(active.social?.borrowed).toBeUndefined()
    const acquired = infiltrationReducer(active, { type: 'CAST_HATSU' })
    expect(acquired.hatsu.effect?.kind).toBe('loaned-ability')
    expect(acquired.authorConfirmed).toBe(false)
    expect(acquired.social?.borrowed).toMatchObject({
      witnessId: 'nenGuard',
      abilityId: 'secret-window',
      remainingUses: 1,
    })
    const attached = infiltrationReducer(acquired, { type: 'CAST_HATSU' })
    expect(attached.hatsu.effect?.kind).toBe('attached-owl')
    expect(hatsuIntel(attached)).toEqual([
      expect.objectContaining({ witnessId: 'nenGuard', reporting: false }),
    ])
    expect(planHatsu(attached).available).toBe(false)
    expect(infiltrationReducer(attached, { type: 'CAST_HATSU' })).toBe(attached)
  })
})
