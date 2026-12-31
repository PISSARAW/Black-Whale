import { expect, it } from 'vitest'
import { RollbackSession } from './session'
import { longDuel } from './sessionFixture'
import { stepPvpFrame, IDLE_SEAT } from './frameInput'
import { fightReplayHash } from '@black-whale/clash/fightReplayHash'

it('holds the most recent known direction across a hole and settles without a spurious rollback', () => {
  const initial = longDuel('bill', 'theta')
  const session = new RollbackSession({ initial, local: 'player', inputDelay: 0, maxRollback: 8 })
  const held = { input: 1, commands: [] }
  session.receive({ inputs: [{ frame: 1, seat: held }], ack: -1, checksums: [] })
  let expected = initial
  for (let frame = 0; frame < 4; frame++) {
    session.addLocalInput(IDLE_SEAT)
    session.advance()
    expected = stepPvpFrame(expected, { player: IDLE_SEAT, opponent: frame ? held : IDLE_SEAT })
    expect(fightReplayHash(session.state)).toBe(fightReplayHash(expected))
  }
  session.receive({
    inputs: [
      { frame: 0, seat: IDLE_SEAT },
      { frame: 2, seat: held },
      { frame: 3, seat: held },
    ],
    ack: -1,
    checksums: [],
  })
  session.addLocalInput(IDLE_SEAT)
  session.advance()
  expect(session.stats.rollbacks).toBe(0)
})
