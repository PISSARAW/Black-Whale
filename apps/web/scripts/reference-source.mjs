import { execFileSync } from 'node:child_process'

/** A reference revision can predate the extraction of the shared renderer. */
export function referenceSource(cwd, revision, { current, former }) {
  const options = { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }
  const listed = execFileSync(
    'git',
    ['ls-tree', '--full-tree', '--name-only', revision, '--', ':/' + current],
    options,
  )
  const file = listed.trim() ? current : former
  return execFileSync('git', ['show', revision + ':' + file], options)
}
