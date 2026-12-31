import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { FIGHTING_ROSTER } from '../packages/clash/src/lib/fighting/roster'
import { REPLAY_RULESET } from '../packages/clash/src/lib/fighting/fightReplayTypes'
import { FIGHT_FPS } from '../packages/clash/src/lib/fighting/fightClock'
import { auditBalance } from '../apps/web/src/lib/fighting/balanceAudit'
import type { Trial } from '../apps/web/src/lib/fighting/balanceTrials'

const workers = 4
async function simulate(index: number): Promise<Trial[]> {
  const args = ['--import', 'tsx', 'scripts/clash-trials.ts', String(index), String(workers)]
  const { stdout } = await promisify(execFile)(process.execPath, args, {
    maxBuffer: 4 * 1024 * 1024,
  })
  return JSON.parse(stdout)
}
const rows = (await Promise.all(Array.from({ length: workers }, (_, i) => simulate(i)))).flat()
const { moves, ...summary } = auditBalance(
  FIGHTING_ROSTER.map((f) => f.id),
  rows,
)
const output = process.env.FIGHT_BALANCE_OUTPUT ?? '/tmp/black-whale-fighting-balance'
await mkdir(output, { recursive: true })
const report = {
  ruleset: REPLAY_RULESET,
  fps: FIGHT_FPS,
  protocol: 'right-corner-guard-after-three-v1',
  ...summary,
  moves,
  rows,
}
await writeFile(join(output, 'clash.json'), JSON.stringify(report, null, 2) + '\n')
console.log(summary)
if (!summary.pass) process.exitCode = 1
