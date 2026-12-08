#!/bin/sh
set -eu
umask 077

target="${CLASH_DATA_DIR:?Set CLASH_DATA_DIR to the new state directory}"
if [ -e "$target" ] || [ -L "$target" ]; then
  echo 'Refusing to overwrite an existing Clash state directory.' >&2
  exit 1
fi

staging="$(mktemp -d "$(dirname "$target")/.clash-restore.XXXXXXXX")"
trap 'rm -rf "$staging"' EXIT
trap 'exit 1' HUP INT TERM
mkdir "$staging/state"
cat > "$staging/backup.tar"

files="$(tar -tf "$staging/backup.tar")"
case "$files" in
  seasons.json|'seasons.json
competition.json') ;;
  *) echo 'Unexpected entries in the Clash backup.' >&2; exit 1 ;;
esac
tar -xOf "$staging/backup.tar" seasons.json > "$staging/state/seasons.json"
if [ "$files" != seasons.json ]; then
  tar -xOf "$staging/backup.tar" competition.json > "$staging/state/competition.json"
fi

# Copy the data without extracting arbitrary paths. Publish the entire directory
# in one rename, after checking the known file headers and JSON syntax.
node --input-type=module - "$staging/state" "$target" <<'NODE'
import { readFileSync, readdirSync, renameSync } from 'node:fs'
import { join } from 'node:path'

const [source, target] = process.argv.slice(2)
const lists = {
  'seasons.json': ['profiles', 'seasons'],
  'competition.json': ['series', 'tournaments', 'reports'],
}

for (const name of readdirSync(source)) {
  try {
    const text = readFileSync(join(source, name), 'utf8')
    if (text.length > 64_000_000) throw Error('size')
    const value = JSON.parse(text)
    if (value?.version !== 1 || !lists[name].every((field) => Array.isArray(value[field])))
      throw Error('format')
  } catch {
    console.error(`Invalid Clash backup file: ${name}`)
    process.exit(1)
  }
}

renameSync(source, target)
NODE

echo 'Clash backup restored to the new state directory.'
