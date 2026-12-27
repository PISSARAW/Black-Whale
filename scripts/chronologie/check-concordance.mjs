// Rebuild first so the compiler compares the current scenes, not yesterday's feed.
import './build.mjs'
import { execFileSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'

const require = createRequire(import.meta.url)
const vitest = join(
  dirname(require.resolve('vitest/package.json')),
  require('vitest/package.json').bin.vitest,
)
execFileSync(process.execPath, [vitest, 'run', 'test/voyage-concordance.spec.ts'], {
  cwd: new URL('../../packages/canon-compiler/', import.meta.url),
  stdio: 'inherit',
})
