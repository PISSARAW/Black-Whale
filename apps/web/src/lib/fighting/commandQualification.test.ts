import { fileURLToPath } from 'node:url'
import { beforeAll, describe, expect, it } from 'vitest'
import { loadFrozenCombatTapes } from '../../../../../scripts/clash-frozen-tapes'
import { BASELINE_FIGHTERS } from './combatBaseline'
import { runBaselineRoute } from './combatBaselineRoutes'
import { combatRoute } from '@black-whale/clash/combatRoutes'
import { INPUT_BUFFER_FRAMES } from '@black-whale/clash/fightClock'
import { qualificationState, probeCommandQueue, probeRouteWindows } from './commandQualification'
import { createKeyboardMapper, defaultBindings } from './fightInputBindings'
import { createGamepadReader, type FightPad } from './fightGamepad'
import { EMPTY_INPUT } from '@black-whale/clash/types'
import { revalidateCombatReference } from './revalidateCombatReference'
import { REPLAY_RULESET } from '@black-whale/clash/fightReplayTypes'
import { probeRecoveryLink } from './linkQualification'
import { markFightRender } from './fightRenderObservation'
import { initialReplayState } from './fightReplayCommands'
import { fightReplayHash } from '@black-whale/clash/fightReplayHash'

const current = new Map<string, ReturnType<typeof runBaselineRoute>>()
beforeAll(() => {
  const routes = [
    ...BASELINE_FIGHTERS.map((fighter) => `${fighter}:confirm`),
    'kurapika:recovery-sweep',
    'benjamin:recovery-sweep',
  ]
  for (const id of routes)
    current.set(
      id,
      runBaselineRoute({
        route: combatRoute(id),
        terrain: 'neutral',
        mirrored: false,
        corner: false,
        gap: 6,
      }),
    )
}, 60_000)

function tape(id: string) {
  return current.get(id)!.replay
}

describe('command qualification from six-fighter replay states', () => {
  it('keeps the original archive and v20 input packets intact', async () => {
    const historical = await loadFrozenCombatTapes(
      fileURLToPath(new URL('../../../ui-tests/fighting-reference/reference', import.meta.url)),
    )
    expect(historical.archiveSha256).toBe(
      'd4e27df52932d61bfd526cc94d145111947103190208e4c2aae3c4a00e416900',
    )
    const previous = await loadFrozenCombatTapes(
      fileURLToPath(new URL('../../../ui-tests/fighting-reference/reference/v20', import.meta.url)),
    )
    expect(previous.ruleset).toBe('clash-combat-20')
    expect(Object.keys(previous.tapes).sort()).toEqual(Object.keys(historical.tapes).sort())
    for (const [id, replay] of Object.entries(historical.tapes))
      expect(previous.tapes[id].packets).toEqual(replay.packets)
  })
  it('still rejects promotion of the original Kurapika trace when its checkpoints differ', async () => {
    const historical = await loadFrozenCombatTapes(
      fileURLToPath(new URL('../../../ui-tests/fighting-reference/reference', import.meta.url)),
    )
    expect(() =>
      revalidateCombatReference(historical.tapes['route-kurapika-confirm-neutral-right-center-6']),
    ).toThrow(/Reference changed|invalid-replay/)
  })

  it('keeps the v17 archive immutable and rejects its changed observation checkpoints', async () => {
    const legacy = await loadFrozenCombatTapes(
      fileURLToPath(new URL('../../../ui-tests/fighting-reference/reference/v17', import.meta.url)),
    )
    expect(legacy.ruleset).toBe('clash-combat-17')
    for (const fighter of ['kurapika', 'benjamin', 'hisoka', 'chrollo'])
      expect(() =>
        revalidateCombatReference(legacy.tapes[`route-${fighter}-confirm-neutral-right-center-6`]),
      ).toThrow(/Reference changed|invalid-replay/)
  })

  for (const fighter of BASELINE_FIGHTERS)
    it(`${fighter}: revalidates its current recording and rejects altered checkpoints`, () => {
      const original = tape(`${fighter}:confirm`)
      const before = JSON.stringify(original)
      const verified = revalidateCombatReference(original)
      expect(verified.measuredRuleset).toBe(REPLAY_RULESET)
      expect(verified.checkpointsVerified).toBe(original.checkpoints.length)
      expect(JSON.stringify(original)).toBe(before)
      const tampered = structuredClone(original)
      tampered.checkpoints.at(-1)!.hash = '00000000'
      expect(() => revalidateCombatReference(tampered)).toThrow(/checkpoint/)
    })
  for (const fighter of BASELINE_FIGHTERS)
    for (const side of ['player', 'opponent'] as const)
      for (const mirrored of [false, true])
        for (const hz of [120, 60, 30, 20])
          it(`${fighter}/${side}/mirrored=${mirrored}/${hz}Hz: recovery buffer boundary`, () => {
            const replay = tape(`${fighter}:confirm`)
            for (const stun of [
              0,
              1,
              INPUT_BUFFER_FRAMES - 1,
              INPUT_BUFFER_FRAMES,
              INPUT_BUFFER_FRAMES + 1,
            ]) {
              const row = probeCommandQueue({
                initial: qualificationState(replay, { side, mirrored }),
                side,
                hz,
                stun,
              })
              expect(row.pass, JSON.stringify(row)).toBe(true)
              if (stun <= INPUT_BUFFER_FRAMES) {
                expect(row.executedFrame).toBeGreaterThanOrEqual(stun)
                expect(row.executedFrame).toBeLessThanOrEqual(stun + 3)
              }
            }
            for (const slot of ['forwardHeavy', 'backHeavy', 'lowLight', 'airLight'] as const)
              expect(
                probeCommandQueue({
                  initial: qualificationState(replay, { side, mirrored }),
                  side,
                  hz,
                  stun: 0,
                  slot,
                }).pass,
              ).toBe(true)
          })
  for (const fighter of BASELINE_FIGHTERS)
    it(`${fighter}: hitstop preserves the buffered command and focus cancellation removes queued commands`, () => {
      const replay = tape(`${fighter}:confirm`)
      const initial = qualificationState(replay, { side: 'player', mirrored: false })
      for (const hitstop of [1, 6, 12])
        expect(probeCommandQueue({ initial, side: 'player', hz: 60, stun: 3, hitstop }).pass).toBe(
          true,
        )
      expect(
        probeCommandQueue({ initial, side: 'player', hz: 60, stun: 0, cancel: true }),
      ).toMatchObject({ pass: true, outcome: 'cancelled', executedFrame: null })
    })
  for (const fighter of BASELINE_FIGHTERS)
    it(`${fighter}: reports the recorded result and command windows`, () => {
      const id = `${fighter}:confirm`
      const row = probeRouteWindows(tape(id))
      expect(row.finalHash).toBe(current.get(id)!.measurement.finalHash)
      expect(row.observations.length).toBeGreaterThan(0)
      expect(row.observations.filter((sample) => sample.admitted)).not.toHaveLength(0)
      expect(row.observations.every((sample) => sample.admitted === sample.started)).toBe(true)
    })
})

describe('recovery links use real guard and one-frame timing offsets', () => {
  for (const [fighter, route, from, to] of [
    ['kurapika', 'recovery-sweep', 'backHeavy', 'forwardLight'],
    ['benjamin', 'recovery-sweep', 'backHeavy', 'forwardLight'],
  ] as const)
    it(`${fighter}: before recovery, first free tick, and the first late tick`, () => {
      const result = probeRecoveryLink({
        replay: tape(`${fighter}:${route}`),
        from,
        to,
      })
      expect(result.pass, JSON.stringify(result)).toBe(true)
      expect(result.rows[0].startedImmediately).toBe(false)
      expect(result.rows.find((row) => row.offset === 0)?.guaranteed).toBe(true)
      expect(result.rows.at(-1)?.guaranteed).toBe(false)
    })
})

function pad(buttons: number[] = [], axes: number[] = [0, 0]): FightPad {
  return {
    index: 0,
    id: 'Simulated Xbox standard controller',
    mapping: 'standard',
    connected: true,
    axes,
    buttons: Array.from({ length: 16 }, (_, index) => ({
      pressed: buttons.includes(index),
      value: Number(buttons.includes(index)),
    })),
  }
}

describe('held inputs and neutral gating', () => {
  it('retains the logical key across a binding change, then clears lost-focus input', () => {
    const mapper = createKeyboardMapper(),
      bindings = defaultBindings()
    const event = { key: 'd', code: 'KeyD' }
    expect(mapper.key(event, true, bindings)).toBe('direct:playerRight')
    expect(mapper.key({ ...event, key: 'x' }, false, { ...bindings, playerRight: 'x' })).toBe(
      'direct:playerRight',
    )
    mapper.key({ key: 'l', code: 'KeyL' }, true, bindings)
    mapper.clear()
    expect(mapper.key({ key: 'l', code: 'KeyL' }, false, bindings)).toBeNull()
  })
  it('has no held-button attack after reconnect or resume and emits one special on press', () => {
    const reader = createGamepadReader()
    reader.poll([pad()], true)
    reader.poll([pad()], true)
    expect(reader.poll([pad([0])], true).actions).toEqual([{ side: 'player', action: 'light' }])
    expect(reader.poll([pad([0])], true).actions).toEqual([])
    reader.poll([], true)
    expect(reader.poll([pad([0])], true).actions).toEqual([])
    reader.poll([pad()], true)
    expect(reader.poll([pad([2])], true).actions).toEqual([{ side: 'player', action: 'special' }])
    expect(reader.poll([pad([2])], true).actions).toEqual([])
    expect(reader.poll([pad()], true).actions).toEqual([])
    reader.release()
    expect(reader.inputs.player).toEqual(EMPTY_INPUT)
    expect(reader.poll([pad([0])], false).actions).toEqual([])
    expect(reader.poll([pad([0])], true).actions).toEqual([])
  })
  it('keeps stick hysteresis and reverses direction without sticking', () => {
    const reader = createGamepadReader()
    reader.poll([pad()], true)
    reader.poll([pad()], true)
    reader.poll([pad([], [0.51, 0])], true)
    expect(reader.inputs.player.right).toBe(true)
    reader.poll([pad([], [0.4, 0])], true)
    expect(reader.inputs.player.right).toBe(true)
    reader.poll([pad([], [-0.6, 0])], true)
    expect(reader.inputs.player.left).toBe(true)
    expect(reader.inputs.player.right).toBe(false)
    reader.poll([pad([], [0, 0])], true)
    expect(Object.values(reader.inputs.player).some(Boolean)).toBe(false)
  })
})

describe('draw observation stays outside the simulation', () => {
  it('does not record render metadata unless a probe is enabled', () => {
    const state = initialReplayState(tape('kurapika:confirm').setup)
    const scene = { userData: {} }
    markFightRender(scene, state)
    expect(scene.userData).toEqual({})
  })
  it('reports the posed frame without altering any combat or replay state', () => {
    const state = initialReplayState(tape('kurapika:confirm').setup)
    const before = fightReplayHash(state)
    const scene = { userData: { measureFight: true } as Record<string, unknown> }
    markFightRender(scene, state)
    expect(scene.userData.drawnFight).toEqual({
      frame: state.frame,
      player: 'kurapika',
      moveId: null,
      attackFrame: null,
    })
    expect(fightReplayHash(state)).toBe(before)
  })
})
