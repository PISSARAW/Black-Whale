import { performance } from 'node:perf_hooks'
import { FIXED_STEP } from '../src/lib/fighting/fightClock'
import { fightReplayHash } from '../src/lib/fighting/fightReplayHash'
import { createReplayPlayer } from '../src/lib/fighting/fightReplayPlayer'
import { REPLAY_RULESET } from '../src/lib/fighting/fightReplayTypes'
import { rosterMotionScorecard } from '../src/lib/fighting/rosterMotionScorecard'
import { createLiveDriver } from '../ui-tests/fighting-performance/liveDriver'
import { performanceTape } from '../ui-tests/fighting-performance/scenario'
import {
  STRESS_FIGHTERS,
  stressManifested,
  type StressScenario,
} from '../ui-tests/fighting-performance/stressScenario'

function auditMotion() {
  const roster = rosterMotionScorecard()
  const moves = roster.flatMap(({ id, moves }) =>
    moves.map((move) => ({ ...move, name: id + '/' + move.slot })),
  )
  return {
    fighters: roster.length,
    moves: moves.length,
    dedicated: moves.filter((move) => move.source === 'dedicated').length,
    average: roster.reduce((sum, fighter) => sum + fighter.score, 0) / roster.length,
    noStaticHold: moves.filter((move) => !move.activeHold).map((move) => move.name),
    noLowerBodyKey: moves.filter((move) => !move.lowerBody).map((move) => move.name),
  }
}

function auditScenario(scenario: StressScenario) {
  const tape = performanceTape({
    fighter: STRESS_FIGHTERS[scenario],
    stage: scenario === 'guards' ? 'heilly-hideout' : 'banquet-hall',
    effects: true,
    live: true,
    scenario,
  })
  const live = createLiveDriver(tape)
  const replay = createReplayPlayer(tape)
  const times: number[] = []
  let manifested = false
  while (!live.done && times.length < 1300) {
    const start = performance.now()
    live.advance(FIXED_STEP)
    times.push(performance.now() - start)
    manifested ||= stressManifested(live.state, scenario)
    replay.advance(FIXED_STEP)
  }
  times.sort((a, b) => a - b)
  const same = fightReplayHash(live.state) === fightReplayHash(replay.state)
  return {
    scenario,
    calls: times.length,
    p95Ms: times[Math.ceil(times.length * 0.95) - 1],
    maxMs: times.at(-1),
    overBudget: times.filter((ms) => ms > FIXED_STEP * 1000).length,
    manifested,
    same,
    liveError: live.error,
    replayError: replay.error,
    pass: manifested && live.done && replay.done && !live.error && !replay.error && same,
  }
}

const motion = auditMotion()
const scenarios = (Object.keys(STRESS_FIGHTERS) as StressScenario[]).map(auditScenario)
console.log(JSON.stringify({ ruleset: REPLAY_RULESET, motion, scenarios }, null, 2))
if (scenarios.some((entry) => !entry.pass)) process.exitCode = 1
