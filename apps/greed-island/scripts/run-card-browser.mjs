import { spawn } from 'node:child_process'
import {
  cpSync,
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { installFreshProbe, installProbe } from './card-browser-probe.mjs'

const app = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const root = resolve(app, '../..')
const scratch = mkdtempSync(join(tmpdir(), 'explore-greed-island-card-audit-'))
const copy = join(scratch, 'apps', 'greed-island')
const fixtures = join(scratch, 'cards.json')
const questFixtures = join(scratch, 'quests.json')
const port = process.env.GREED_CARD_PORT ?? '3161'
const url = `http://127.0.0.1:${port}`
const env = {
  ...process.env,
  GREED_CARD_FIXTURES: fixtures,
  GREED_QUEST_FIXTURES: questFixtures,
  GREED_CARD_URL: url,
}
let server

function run(args, cwd = app) {
  return new Promise((done, fail) => {
    const child = spawn(process.execPath, args, { cwd, env, stdio: 'inherit' })
    child.once('error', fail)
    child.once('exit', (code) => (code === 0 ? done() : fail(new Error(`Code de sortie ${code}`))))
  })
}

async function waitForServer() {
  const started = Date.now()
  while (Date.now() - started < 45_000) {
    if (server.exitCode !== null) throw new Error('Vite a quitté avant d’ouvrir le jeu.')
    try {
      if ((await fetch(url, { signal: AbortSignal.timeout(6000) })).ok) return
    } catch {
      /* Wait for the first build. */
    }
    await new Promise((done) => setTimeout(done, 300))
  }
  throw new Error('L’aperçu de vérification ne répond pas.')
}

try {
  for (const name of ['src', 'package.json', 'svelte.config.js', 'tsconfig.json', 'vite.config.ts'])
    cpSync(join(app, name), join(copy, name), { recursive: true })
  const config = join(copy, 'vite.config.ts')
  writeFileSync(
    config,
    readFileSync(config, 'utf8').replace('defineConfig({', 'defineConfig({\n  cacheDir: ".vite",'),
  )
  for (const name of ['node_modules', 'static'])
    symlinkSync(join(app, name), join(copy, name), 'dir')
  for (const name of ['docs', 'packages', 'data', 'node_modules'])
    if (existsSync(join(root, name))) symlinkSync(join(root, name), join(scratch, name), 'dir')
  symlinkSync(join(root, 'apps', 'web'), join(scratch, 'apps', 'web'), 'dir')
  const fresh = process.argv.some((arg) =>
    ['quests-fresh', 'scenes-fresh', 'rivals-fresh', 'expansion-fresh', 'razor-gym-fresh'].includes(
      arg,
    ),
  )
  const install = fresh ? installFreshProbe : installProbe
  install(join(copy, 'src', 'routes', '+page.svelte'))
  await run(['node_modules/@sveltejs/kit/svelte-kit.js', 'sync'], copy)
  await run(['scripts/check-card-play.mjs'])
  server = spawn(
    process.execPath,
    ['node_modules/vite/bin/vite.js', '--host', '127.0.0.1', '--port', port, '--strictPort'],
    {
      cwd: copy,
      env,
      stdio: 'inherit',
    },
  )
  await waitForServer()
  await run(['scripts/check-card-browser.mjs', ...process.argv.slice(2)])
} finally {
  if (server && server.exitCode === null) {
    const stopped = new Promise((done) => server.once('exit', done))
    server.kill()
    await stopped
  }
  rmSync(scratch, { recursive: true, force: true })
}
