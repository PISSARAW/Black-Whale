import { readFileSync } from 'node:fs'
import { ESLint } from 'eslint'
import { describe, expect, it } from 'vitest'
import {
  crossesBoundary,
  cycles,
  runtimeGraph,
  runtimeImports,
  scripts,
  sources,
  workspaceDependencies,
} from './architecture'

describe('Architecture', () => {
  it('keeps applications independent of one another and outside shared packages', () => {
    const { graph, violations } = workspaceDependencies()
    expect(violations).toEqual([])
    expect(cycles(graph)).toEqual([])
  }, 60000)

  it('requires declared workspace dependencies and their public entry points', () => {
    const source = 'apps/web/src/page.ts'
    expect(crossesBoundary(source, '../../../packages/domain/src/index')).toBe(true)
    expect(crossesBoundary(source, '../../admin/src/secret')).toBe(true)
    expect(crossesBoundary(source, '@black-whale/domain')).toBe(false)
    expect(crossesBoundary(source, '@black-whale/canon-compiler/atlas/planet')).toBe(false)
    expect(crossesBoundary('packages/domain/src/model.ts', '@black-whale/database')).toBe(true)
    expect(crossesBoundary(source, './lib/preview')).toBe(false)
  })

  it('reports the whole dependency cycle', () => {
    const graph = new Map([
      ['a', new Set(['b'])],
      ['b', new Set(['a'])],
    ])
    expect(cycles(graph)).toEqual(['a → b → a'])
  })

  it('detects local initialization cycles independently of workspace dependencies', () => {
    expect(cycles(runtimeGraph())).toEqual([])
  }, 60000)

  it('distinguishes runtime imports from deferred modules and type contracts', () => {
    const source = `
      import type Model from './types'
      import { type State } from './state'
      import { type Payload, send } from './actions'
      import './side-effect'
      export type { Handler } from './types'
      export { type Command } from './commands'
      export * from './entry'
      const lazy = () => import('./viewer')
    `
    expect(runtimeImports(source)).toEqual([
      './state',
      './actions',
      './side-effect',
      './commands',
      './entry',
    ])
  })

  it('checks the cover renderers alongside the site', () => {
    expect(scripts).toContain('apps/web/demos/cover-0/prise.ts')
    expect(scripts).toContain('apps/web/demos/cover-0/render.mjs')
  })

  it('counts a destructured tuple as the positions its caller must supply', async () => {
    const lint = new ESLint()
    const [report] = await lint.lintText(
      'function draw(x: number, ...[y,z,w]: [number,number,number]) { return x+y+z+w }',
      { filePath: 'tests/tuple.ts' },
    )
    expect(report.messages.map((message) => message.ruleId)).toContain(
      'architecture/fixed-parameters',
    )
  })

  it.each([
    ['type Point = [number, number, number, number]', true],
    ['type Point = readonly [number, number, number, number?]', true],
    ['type Point = [number] | [number, number, number, number]', true],
    ['type Point = [number, number, number]', false],
  ])('resolves aliased rest positions in %s', async (declaration, excessive) => {
    const [report] = await new ESLint().lintText(
      `type Args = Point; export function draw(...args: Args) { return args } ${declaration}`,
      { filePath: 'tests/tuple.ts' },
    )
    expect(report.errorCount).toBe(excessive ? 1 : 0)
    if (excessive) expect(report.messages[0].ruleId).toBe('architecture/fixed-parameters')
  })

  it('counts comments, empty lines and styles in every source file', () => {
    const tooLong: string[] = []
    for (const file of sources) {
      const lines = readFileSync(file, 'utf8').split(/\r\n|[\n\r]/)
      if (lines.at(-1) === '') lines.pop()
      if (lines.length > 500) tooLong.push(file + ' (' + lines.length + ')')
    }
    expect(tooLong).toEqual([])
  }, 30000)

  it('enforces every threshold on production code, generated modules and tests', async () => {
    const lint = new ESLint()
    const failures: string[] = []
    for (const file of scripts) {
      const config = await lint.calculateConfigForFile(file)
      const rules = config?.rules
      if (!rules || !meetsLimits(rules) || disablesLimit(file)) failures.push(file)
    }
    expect(failures).toEqual([])
  }, 60000)
})

function meetsLimits(rules: Record<string, unknown>) {
  return (
    matches(rules['max-params'], 3) &&
    matches(rules['architecture/fixed-parameters'], undefined) &&
    matches(rules.complexity, 10) &&
    matches(rules['max-lines'], { max: 500, skipBlankLines: false, skipComments: false })
  )
}

function matches(rule: unknown, expected: unknown) {
  return (
    Array.isArray(rule) && rule[0] === 2 && JSON.stringify(rule[1]) === JSON.stringify(expected)
  )
}

function disablesLimit(file: string) {
  const comments = readFileSync(file, 'utf8').matchAll(
    /eslint-disable(?:-next-line|-line)?([^\n*]*)/g,
  )
  return [...comments].some((match) => {
    const names = match[1].split('--')[0].trim()
    return !names || /\b(complexity|max-lines|max-params|fixed-parameters)\b/.test(names)
  })
}
