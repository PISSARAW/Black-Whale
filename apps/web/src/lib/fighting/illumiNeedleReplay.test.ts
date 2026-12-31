import { expectReplayMatches } from './fightReplayAssertions'
import { describe, expect, it } from 'vitest'
import {
  needleFaceSetup,
  needleCommand,
  beginNeedleFace,
  needleFrames,
} from './illumiNeedleFaceTestSetup'
import { createReplayRecorder } from './fightReplayRecorder'
import { executeReplayPacket } from './fightReplayCommands'
import { panelReplayCommand } from '@black-whale/clash/fightReplayPanels'
import { privatePvpState } from '@black-whale/clash/pvp/view'
import type { ArsenalCommand } from '@black-whale/clash/retrospectiveTypes'
import type { ReplayPacket } from '@black-whale/clash/fightReplayTypes'

describe('three forehead pins use actual commands in replays and P2 prediction', () => {
  it('reproduces P2’s selected attack and P1’s physical removal without recording an outcome', () => {
    let state = needleFaceSetup('opponent')
    const recorder = createReplayRecorder(state)!
    const commands: Partial<Record<number, ArsenalCommand>> = {
      0: { action: 'illumi-needle-mode', target: 'face-warp' },
      1: { action: 'illumi-needle-apply' },
      60: { action: 'needle-face-remove' },
    }
    for (let frame = 0; frame < 90; frame++) {
      const action = commands[frame]
      const side = frame === 60 ? 'player' : 'opponent'
      const preview = action ? needleCommand(state, action, side) : state
      if (action) expect(preview).not.toBe(state)
      const packet: ReplayPacket = [
        1 / 60,
        0,
        0,
        action ? [panelReplayCommand(state, preview)] : [],
      ]
      const next = executeReplayPacket(state, packet)
      recorder.append(state, packet, next)
      state = next
      if (frame === 50) expect(state.player.needleFace?.needles).toHaveLength(3)
    }
    expectReplayMatches(recorder.snapshot(), state, 100)
  })
  it('retains canonical physical pin IDs when P2 starts the same real attack locally', () => {
    const base = needleFaceSetup('opponent')
    const actual = needleFrames(beginNeedleFace(base, 'opponent'))
    const predicted = needleFrames(beginNeedleFace(privatePvpState(base, 'opponent')))
    expect(predicted.opponent.needleFace?.needles).toEqual(actual.player.needleFace?.needles)
    expect(predicted.opponent.needleFace?.owner).toBe('player')
    expect(predicted.opponent.needlePuppet).toBeUndefined()
  })
})
