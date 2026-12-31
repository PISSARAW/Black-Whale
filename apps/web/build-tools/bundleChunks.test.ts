import { SHIP_ROOM_STAGES } from '@black-whale/clash/stageCatalogue'
import { NEN_CANON } from '@black-whale/clash/nenCanon'
import { BENJAMIN_CANON } from '@black-whale/clash/benjaminCanon'
import { CHROLLO_CANON } from '@black-whale/clash/chrolloCanon'
import { BIOHAZARD_CANON } from '@black-whale/clash/biohazardCanon'
import { BONOLENOV_CANON } from '@black-whale/clash/bonolenovCanon'
import { afterEach, describe, expect, it } from 'vitest'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { dirname, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { build } from 'vite'
import { transpileModule, ModuleKind } from 'typescript'
import { dataChunks } from './dataChunks'
import { manualChunks } from './manualChunks'
import { bundleBudget } from './bundleBudget'
import { DUEL_COMBO_FIGHTERS, tuneDuelComboProfile } from '@black-whale/clash/duelComboProfiles'
import { DUEL_COMBO_LESSONS } from '@black-whale/clash/duelComboLessons'
import { KAMEO_COMBO_LESSONS } from '@black-whale/clash/kameos/comboLessons'
import type { FighterMoveset } from '@black-whale/clash/movesetTypes'
import { EASTER_ROSTER_ONE } from '@black-whale/clash/easterEggRosterOne'
import { EASTER_ROSTER_TWO } from '@black-whale/clash/easterEggRosterTwo'
import { EASTER_ROSTER_THREE } from '@black-whale/clash/easterEggRosterThree'
import { EASTER_ROSTER_FOUR } from '@black-whale/clash/easterEggRosterFour'
import { FIRST_ROSTER_CHOREOGRAPHY } from '@black-whale/clash/rosterChoreographyFirst'
import { SECOND_ROSTER_CHOREOGRAPHY } from '@black-whale/clash/rosterChoreographySecond'
import { ROSTER_STANCES } from '@black-whale/clash/fightStancesRoster'
import { FIGHT_EXPRESSION_PROFILES } from '@black-whale/clash/fightExpressionProfiles'

const directories: string[] = []
afterEach(async () => {
  await Promise.all(directories.splice(0).map((path) => rm(path, { recursive: true, force: true })))
})

async function compile(entry: string, ssr = false) {
  const directory = await mkdtemp(join(tmpdir(), 'black-whale-bundles-'))
  directories.push(directory)
  await writeFile(join(directory, 'package.json'), '{"type":"module"}')
  await writeFile(join(directory, 'entry.ts'), entry)
  const warnings: string[] = []
  const result = await build({
    configFile: false,
    root: directory,
    plugins: [...dataChunks(), bundleBudget()],
    logLevel: 'silent',
    build: {
      ssr,
      write: false,
      minify: 'esbuild',
      rollupOptions: {
        input: join(directory, 'entry.ts'),
        preserveEntrySignatures: 'strict',
        // These fixtures deliberately import only part of the catalogue; tree-shaken
        // manual groups may be empty. Keep every actionable bundling warning.
        onwarn: (warning) => {
          if (warning.code !== 'EMPTY_BUNDLE') warnings.push(warning.message)
        },
        output: {
          format: 'es',
          manualChunks: ssr ? undefined : manualChunks,
          onlyExplicitManualChunks: true,
        },
      },
    },
  })
  if (Array.isArray(result) || !('output' in result)) throw new Error('Expected a single bundle')
  for (const item of result.output) {
    if (item.type === 'chunk') {
      await mkdir(dirname(join(directory, item.fileName)), { recursive: true })
      await writeFile(join(directory, item.fileName), item.code)
    }
  }
  const main = result.output.find((item) => item.type === 'chunk' && item.isEntry)!
  return { result, warnings, directory, main }
}

function inSharedChunk({ result }: Awaited<ReturnType<typeof compile>>, moduleName: string) {
  return result.output.some(
    (chunk) =>
      chunk.type === 'chunk' &&
      !chunk.isEntry &&
      chunk.moduleIds.some((id) => id.endsWith(`/${moduleName}.ts`)),
  )
}

describe('production bundle partitioning', () => {
  it('initializes Cross Game and movesets regardless of which shared chunk loads first', async () => {
    const built = await compile(
      [
        `export { crossGameCanWarn } from ${JSON.stringify(resolve('../../packages/clash/src/lib/fighting/crossGame.ts'))}`,
        `export { movesetFor } from ${JSON.stringify(resolve('../../packages/clash/src/lib/fighting/movesets.ts'))}`,
      ].join('\n'),
    )
    for (const chunk of built.result.output.filter((item) => item.type === 'chunk')) {
      const url = pathToFileURL(join(built.directory, chunk.fileName)).href
      await promisify(execFile)(process.execPath, [
        '--input-type=module',
        '-e',
        `await import(${JSON.stringify(url)})`,
      ])
    }
    const actual = await import(
      /* @vite-ignore */ pathToFileURL(join(built.directory, built.main.fileName)).href
    )
    const warning = actual
      .movesetFor('mizaistom')
      .moves.find((move: { slot: string }) => move.slot === 'neutralSpecial')
    expect(warning.auraCost).toBe(40)
    expect(warning.tuning.startup).toBe(18)
    expect(actual.crossGameCanWarn).toBeTypeOf('function')
  }, 90_000)

  it('loads the split paper moveset with the real combat engine and finite material emission', async () => {
    const built = await compile(
      [
        `export { beginFight, createFight, tickFight } from ${JSON.stringify(resolve('../../packages/clash/src/lib/fighting/engine.ts'))}`,
        `export { EMPTY_INPUT } from ${JSON.stringify(resolve('../../packages/clash/src/lib/fighting/types.ts'))}`,
        `export { launchKallutoPaper } from ${JSON.stringify(resolve('../../packages/clash/src/lib/fighting/kallutoFlight.ts'))}`,
        `export { performArsenalCommand } from ${JSON.stringify(resolve('../../packages/clash/src/lib/fighting/retrospectiveArsenal.ts'))}`,
      ].join('\n'),
    )
    const actual = await import(
      /* @vite-ignore */ pathToFileURL(join(built.directory, built.main.fileName)).href
    )
    const state = actual.beginFight(
      actual.createFight('kalluto', 'hisoka', { mode: 'versus-local' }),
    )
    const dispersed = actual.launchKallutoPaper(state, 'player', 'plant')
    expect(dispersed.projectiles).toHaveLength(3)
    expect(dispersed.player.paperKit.markers).toBe(state.player.paperKit.markers - 1)
    expect(dispersed.player.id).toBe('kalluto')
    const paper = dispersed.battlefield.entities.find(
      (entry: { paperScatter?: unknown }) => entry.paperScatter,
    )
    const gathered = actual.performArsenalCommand(dispersed, 'player', {
      action: 'paper-kit-gather',
      target: paper.id,
    })
    expect(gathered.player.paperKit.confetti).toHaveLength(1)
    expect(gathered.player.paperKit.confetti[0].id).toBe(paper.id)
    expect(inSharedChunk(built, 'dowsingMapBody')).toBe(true)
    const fresh = actual.beginFight(
      actual.createFight('kurapika', 'hisoka', {
        mode: 'versus-local',
        formatId: 'knockout',
        environment: {
          preparation: { mode: 'scenario', resources: ['maps'], cohorts: [] },
        },
      }),
    )
    const empty = actual.EMPTY_INPUT
    let search = actual.tickFight(
      { ...fresh, player: { ...fresh.player, x: 25 }, opponent: { ...fresh.opponent, x: 40 } },
      empty,
      { dt: 1 / 60, opponentInput: empty },
    )
    search = actual.performArsenalCommand(search, 'player', {
      action: 'dowsing-locate',
      target: 'opponent:0',
    })
    expect(search.player.dowsingMapSearch?.origin.source).toBe('personal')
    for (let index = 0; index < 30; index++)
      search = actual.tickFight(search, empty, { dt: 1 / 60, opponentInput: empty })
    expect(search.player.dowsingMapReading?.point?.x).toBeCloseTo(33 / 86)
  }, 90_000)
  it('separates scene catalogues without changing authored gestures, stances or expressions', async () => {
    const modules = [
      'easterEggRosterOne',
      'easterEggRosterTwo',
      'easterEggRosterThree',
      'easterEggRosterFour',
      'rosterChoreographyFirst',
      'rosterChoreographySecond',
      'fightStancesRoster',
      'fightExpressionProfiles',
      'stageCatalogue',
    ]
    const built = await compile(
      modules
        .map(
          (name) =>
            `export * from ${JSON.stringify(resolve(`../../packages/clash/src/lib/fighting/${name}.ts`))}`,
        )
        .join('\n'),
    )
    const actual = await import(
      /* @vite-ignore */ pathToFileURL(join(built.directory, built.main.fileName)).href
    )
    const expected = {
      EASTER_ROSTER_ONE,
      EASTER_ROSTER_TWO,
      EASTER_ROSTER_THREE,
      EASTER_ROSTER_FOUR,
      FIRST_ROSTER_CHOREOGRAPHY,
      SECOND_ROSTER_CHOREOGRAPHY,
      ROSTER_STANCES,
      FIGHT_EXPRESSION_PROFILES,
      SHIP_ROOM_STAGES,
    }
    for (const [name, value] of Object.entries(expected)) expect(actual[name]).toEqual(value)
    expect(inSharedChunk(built, 'fightStancesRoster')).toBe(true)
    expect(inSharedChunk(built, 'stageCatalogue')).toBe(true)
    expect(built.warnings).toEqual([])
  }, 30_000)
  it('rejects an oversized JavaScript chunk instead of suppressing its warning', async () => {
    await expect(
      compile(`export const payload = ${JSON.stringify('x'.repeat(510_000))}`),
    ).rejects.toThrow('500 kB JavaScript budget')
  })
  it('keeps large SSR data compact and preserves named export identity', async () => {
    const blueprint = resolve('../../data/ship/blueprint.json')
    const built = await compile(
      `export { default as blueprint, spaces } from ${JSON.stringify(blueprint)}`,
      true,
    )
    expect(built.main.code).toContain('JSON.parse(')
    const actual = await import(
      /* @vite-ignore */ pathToFileURL(join(built.directory, built.main.fileName)).href
    )
    expect(actual.blueprint).toEqual(JSON.parse(await readFile(blueprint, 'utf8')))
    expect(actual.spaces).toBe(actual.blueprint.spaces)
    expect(built.warnings).toEqual([])
  })
  it('preserves the full canonical blueprint, translations and generated ability catalogue', async () => {
    const blueprint = resolve('../../data/ship/blueprint.json')
    const translations = resolve('src/lib/i18n/messages/public-ui.json')
    const presentations = resolve('src/lib/nen/abilityPresentations.gen.ts')
    const originalCode = transpileModule(await readFile(presentations, 'utf8'), {
      compilerOptions: { module: ModuleKind.ESNext },
    }).outputText
    const original = await import(
      /* @vite-ignore */ `data:text/javascript;base64,${Buffer.from(originalCode).toString('base64')}`
    )
    const built = await compile(
      `export { default as blueprint, spaces } from ${JSON.stringify(blueprint)}\nexport { default as translations } from ${JSON.stringify(translations)}\nexport { ABILITY_PRESENTATIONS } from ${JSON.stringify(presentations)}`,
    )
    const actual = await import(
      /* @vite-ignore */ pathToFileURL(join(built.directory, built.main.fileName)).href
    )
    expect(actual.blueprint).toEqual(JSON.parse(await readFile(blueprint, 'utf8')))
    expect(actual.spaces).toBe(actual.blueprint.spaces)
    expect(actual.translations).toEqual(JSON.parse(await readFile(translations, 'utf8')))
    expect(actual.ABILITY_PRESENTATIONS).toEqual(original.ABILITY_PRESENTATIONS)
    expect(built.warnings).toEqual([])
    const chunks = built.result.output.filter((item) => item.type === 'chunk')
    expect(chunks.length).toBeGreaterThan(10)
    expect(Math.max(...chunks.map((item) => Buffer.byteLength(item.code)))).toBeLessThan(500_000)
  }, 30_000)

  it('splits existing combo catalogues without changing lessons or forty-fighter tuning', async () => {
    const profiles = resolve('../../packages/clash/src/lib/fighting/duelComboProfiles.ts')
    const lessons = resolve('../../packages/clash/src/lib/fighting/duelComboLessons.ts')
    const supports = resolve('../../packages/clash/src/lib/fighting/kameos/comboLessonCatalogue.ts')
    const built = await compile(
      `export * from ${JSON.stringify(profiles)}\nexport { DUEL_COMBO_LESSONS } from ${JSON.stringify(lessons)}\nexport { KAMEO_COMBO_LESSONS } from ${JSON.stringify(supports)}`,
    )
    const actual = await import(
      /* @vite-ignore */ pathToFileURL(join(built.directory, built.main.fileName)).href
    )
    expect(actual.DUEL_COMBO_FIGHTERS).toEqual(DUEL_COMBO_FIGHTERS)
    expect(actual.DUEL_COMBO_LESSONS).toEqual(DUEL_COMBO_LESSONS)
    expect(actual.KAMEO_COMBO_LESSONS).toEqual(KAMEO_COMBO_LESSONS)
    expect(actual.KAMEO_COMBO_LESSONS).toHaveLength(240)
    expect(inSharedChunk(built, 'comboLessonCatalogue')).toBe(true)
    for (const fighterId of DUEL_COMBO_FIGHTERS) {
      const moveset = {
        fighterId,
        moves: [{ id: `${fighterId}:standingLight`, slot: 'standingLight', tuning: { active: 3 } }],
      } as FighterMoveset
      expect(actual.tuneDuelComboProfile(moveset)).toEqual(tuneDuelComboProfile(moveset))
    }
    expect(
      built.result.output.some(
        (item) => item.type === 'chunk' && item.name.startsWith('clash-runtime-'),
      ),
    ).toBe(true)
    expect(built.warnings).toEqual([])
  })

  it('preserves all Nen conditions when their inert catalogue is loaded in a separate chunk', async () => {
    const canon = resolve('../../packages/clash/src/lib/fighting/nenCanon.ts')
    const built = await compile(`export { NEN_CANON } from ${JSON.stringify(canon)}`)
    const actual = await import(
      /* @vite-ignore */ pathToFileURL(join(built.directory, built.main.fileName)).href
    )
    expect(actual.NEN_CANON).toEqual(NEN_CANON)
    expect(inSharedChunk(built, 'nenCanon')).toBe(true)
    expect(built.warnings).toEqual([])
  })

  it('loads specialized inert Nen contracts without a runtime import cycle', async () => {
    const names = ['benjamin', 'chrollo', 'biohazard', 'bonolenov']
    const built = await compile(
      names
        .map(
          (name) =>
            `export * from ${JSON.stringify(resolve(`../../packages/clash/src/lib/fighting/${name}Canon.ts`))}`,
        )
        .join('\n'),
    )
    const actual = await import(
      /* @vite-ignore */ pathToFileURL(join(built.directory, built.main.fileName)).href
    )
    for (const [name, value] of Object.entries({
      BENJAMIN_CANON,
      CHROLLO_CANON,
      BIOHAZARD_CANON,
      BONOLENOV_CANON,
    }))
      expect(actual[name]).toEqual(value)
    expect(built.warnings).toEqual([])
  })

  it('retains escaped strings, Unicode, nulls, property order and __proto__ as data', async () => {
    const directory = await mkdtemp(join(tmpdir(), 'black-whale-json-'))
    directories.push(directory)
    const value = JSON.parse('{"__proto__":{"safe":true},"records":[]}')
    value.records = Array.from({ length: 4500 }, (_, id) => ({
      id,
      text: 'Écarlate \\ " ${literal} <script>\n',
      empty: null,
      enabled: false,
    }))
    const filename = join(directory, 'records.json')
    await writeFile(filename, JSON.stringify(value))
    const built = await compile(`export { default as records } from ${JSON.stringify(filename)}`)
    const actual = await import(
      /* @vite-ignore */ pathToFileURL(join(built.directory, built.main.fileName)).href
    )
    expect(JSON.stringify(actual.records)).toBe(JSON.stringify(value))
    expect(Object.getPrototypeOf(actual.records)).toBe(Object.prototype)
    expect(Object.hasOwn(actual.records, '__proto__')).toBe(true)
    expect(built.warnings).toEqual([])
  })
})
