import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import {
  archiveReferenceReplays,
  referenceSources,
  writeReferenceReplay,
} from './combat-reference-files'
import { createHash } from 'node:crypto'
import {
  BASELINE_FIGHTERS,
  BASELINE_TERRAINS,
  type BaselineTerrain,
} from '../apps/web/src/lib/fighting/combatBaseline'
import { runBaselineRoute } from '../apps/web/src/lib/fighting/combatBaselineRoutes'
import { combatRoutesFor } from '../packages/clash/src/lib/fighting/combatRoutes'
import { REPLAY_RULESET } from '../packages/clash/src/lib/fighting/fightReplayTypes'

const version = REPLAY_RULESET.replace('clash-combat-', 'v')
const directory = resolve(
  process.env.CLASH_COMBO_REFERENCE_OUTPUT ??
    'apps/web/ui-tests/fighting-reference/reference/' + version,
)
const output = await mkdtemp(join(tmpdir(), 'clash-commands-'))

async function record() {
  const sources = await referenceSources()
  const rows = []
  for (const fighter of BASELINE_FIGHTERS) {
    for (const terrain of Object.keys(BASELINE_TERRAINS) as BaselineTerrain[]) {
      for (const route of combatRoutesFor(fighter)) {
        const id = 'route-' + route.id.replace(':', '-') + '-' + terrain + '-right-center-6'
        const result = runBaselineRoute({ route, terrain, mirrored: false, corner: false, gap: 6 })
        const file = await writeReferenceReplay(output, id, result.replay)
        const { initialHash, finalHash } = result.measurement
        rows.push({ id, file, initialHash, finalHash, completed: result.route.completed })
      }
    }
  }
  if (new Set(rows.map((row) => row.id)).size !== 112 || rows.length !== 112)
    throw Error('Unexpected route matrix')
  return {
    version: 1,
    ruleset: REPLAY_RULESET,
    sourceFingerprint: sources.fingerprint,
    evidence: 'current-engine-routes',
    rows,
  }
}

try {
  const baseline = await record()
  if ((await referenceSources()).fingerprint !== baseline.sourceFingerprint)
    throw Error('Sources changed')
  await mkdir(directory)
  const destination = join(directory, 'replays.tar.gz')
  archiveReferenceReplays({ output, destination })
  const checksum = createHash('sha256')
    .update(await readFile(destination))
    .digest('hex')
  await writeFile(join(directory, 'SHA256SUMS'), checksum + '  replays.tar.gz\n')
  await writeFile(join(directory, 'baseline.json'), JSON.stringify(baseline, null, 2) + '\n')
} finally {
  await rm(output, { recursive: true, force: true })
}
