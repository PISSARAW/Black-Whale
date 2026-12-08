import { execFileSync, spawnSync } from 'node:child_process'
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { ClashPvpRegistry } from '../clashPvp'
import { ClashSeasons } from '../clashSeasons'
import { seasonFile } from '../clashSeasonFile'
import { competitionFile } from './file'
import { ClashCompetition } from './service'
import { competitionFixture } from './testFixture'

const restoreScript = fileURLToPath(
  new URL('../../../../../../infrastructure/docker/restore-clash.sh', import.meta.url),
)
const backupScript = fileURLToPath(
  new URL('../../../../../../infrastructure/hetzner/backup-clash.sh', import.meta.url),
)

function backupFixture(directory: string, source: string) {
  const bin = join(directory, 'bin')
  mkdirSync(bin)
  writeFileSync(
    join(bin, 'docker'),
    `#!/bin/sh
set -eu
case "$1" in
  inspect) printf '%s %s\\n' "$CLASH_TEST_CONTAINER_STATUS" '2026-11-17T00:00:00Z' ;;
  cp) test "$2" = 'web-fixture:/clash/.' && cp -R "$CLASH_TEST_SOURCE/." "$3" ;;
  *) exit 2 ;;
esac
`,
    { mode: 0o700 },
  )
  const path = join(directory, 'backup.tar')
  function capture(status: 'running' | 'exited') {
    return spawnSync('sh', [backupScript, 'web-fixture', '/clash', path], {
      env: {
        ...process.env,
        PATH: `${bin}:${process.env.PATH}`,
        CLASH_TEST_SOURCE: source,
        CLASH_TEST_CONTAINER_STATUS: status,
      },
      encoding: 'utf8',
    })
  }
  const running = capture('running')
  expect(running.status).toBe(1)
  expect(existsSync(path)).toBe(false)
  const stopped = capture('exited')
  expect(stopped.status, stopped.stderr).toBe(0)
  expect(statSync(path).mode & 0o777).toBe(0o600)
  return readFileSync(path)
}

function restore(target: string, archive: Buffer) {
  return spawnSync('sh', [restoreScript], {
    input: archive,
    env: { ...process.env, CLASH_DATA_DIR: target },
    encoding: 'utf8',
  })
}

describe('isolated Clash backup restore', () => {
  it.each(['before Elo', 'after Elo'] as const)(
    'restores a paired backup taken %s and settles the previous month only once',
    (point) => {
      const directory = mkdtempSync(join(tmpdir(), 'clash-restore-'))
      try {
        const source = join(directory, 'source')
        const target = join(directory, 'restored')
        mkdirSync(source)
        const competition = competitionFile(join(source, 'competition.json'))
        const ranks = seasonFile(join(source, 'seasons.json'))
        let failSeasonWrite = false
        let failCompetitionWrite = false
        const fixture = competitionFixture({
          storage: {
            ...competition,
            save(snapshot) {
              if (failCompetitionWrite) throw Error('disk')
              competition.save(snapshot)
            },
          },
          seasonStorage: {
            ...ranks,
            save(snapshot) {
              if (failSeasonWrite) throw Error('disk')
              ranks.save(snapshot)
            },
          },
        })
        for (const index of [0, 1, 2, 3]) fixture.enqueue(index)
        const pair = fixture.sessions()
        fixture.ready(pair)
        fixture.advance(100)
        fixture.registry.view(pair[0].matchId, pair[0].token)
        fixture.registry.leave(pair[1].matchId, pair[1].token)
        failSeasonWrite = point === 'before Elo'
        failCompetitionWrite = point === 'after Elo'
        const profile = fixture.profiles[0]
        if (failCompetitionWrite)
          expect(() => fixture.service.view(profile)).toThrow('COMPETITION_STORAGE')
        else expect(fixture.service.view(profile).series?.counted).toBe(false)
        const pending = competition.load()!.series.find((series) => series.status === 'complete')!
        expect(pending.counted).toBe(false)
        expect(ranks.load()!.seasons.flatMap((season) => season.results)).toHaveLength(
          point === 'before Elo' ? 0 : 1,
        )

        const archive = backupFixture(directory, source)
        const result = restore(target, archive)
        expect(result.status, result.stderr).toBe(0)
        expect(statSync(join(target, 'seasons.json')).mode & 0o777).toBe(0o600)
        expect(statSync(join(target, 'competition.json')).mode & 0o777).toBe(0o600)
        const retry = restore(target, archive)
        expect(retry.status).toBe(1)
        expect(retry.stderr).toContain('Refusing to overwrite')

        fixture.setTime(Date.UTC(2026, 11, 1))
        const restoredRanks = seasonFile(join(target, 'seasons.json'))
        const restoredCompetition = competitionFile(join(target, 'competition.json'))
        for (let restart = 0; restart < 2; restart++) {
          const seasons = new ClashSeasons(fixture.clock, fixture.random, restoredRanks)
          const service = new ClashCompetition({
            registry: new ClashPvpRegistry(fixture.clock, fixture.random, seasons),
            seasons,
            now: fixture.clock,
            storage: restoredCompetition,
          })
          expect(service.profile(fixture.credentials[0].token)).toEqual(profile)
          expect(service.view(profile).series).toMatchObject({ counted: true, season: '2026-11' })
          expect(seasons.leaderboard()).toEqual({ season: '2026-12', entries: [] })
          expect(
            restoredRanks.load()!.seasons.find((season) => season.id === '2026-11'),
          ).toMatchObject({
            entries: [
              { rating: 1212, matches: 1 },
              { rating: 1188, matches: 1 },
            ],
            results: [`series:${pending.id}`],
          })
          const active = restoredCompetition
            .load()!
            .series.find((series) => series.status === 'active')
          expect(active).toMatchObject({
            current: null,
            games: [{ winner: null, reason: 'restart' }],
          })
        }
      } finally {
        rmSync(directory, { recursive: true, force: true })
      }
    },
  )

  it('refuses an invalid archive without publishing a state directory', () => {
    const directory = mkdtempSync(join(tmpdir(), 'clash-restore-'))
    try {
      const archive = execFileSync('tar', ['-cf', '-', '-C', directory, '.'])
      const target = join(directory, 'restored')
      expect(restore(target, archive).status).toBe(1)
      expect(existsSync(target)).toBe(false)
    } finally {
      rmSync(directory, { recursive: true, force: true })
    }
  })

  it('restores profiles before the first competition record exists', () => {
    const directory = mkdtempSync(join(tmpdir(), 'clash-restore-'))
    try {
      const source = join(directory, 'source')
      const target = join(directory, 'restored')
      mkdirSync(source)
      const ranks = seasonFile(join(source, 'seasons.json'))
      const fixture = competitionFixture({ seasonStorage: ranks })
      const result = restore(target, backupFixture(directory, source))
      expect(result.status, result.stderr).toBe(0)
      expect(seasonFile(join(target, 'seasons.json')).load()).toEqual(ranks.load())
      expect(competitionFile(join(target, 'competition.json')).load()).toBeUndefined()
      expect(ranks.load()!.profiles).toHaveLength(fixture.credentials.length)
    } finally {
      rmSync(directory, { recursive: true, force: true })
    }
  })
})
