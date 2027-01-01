import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import type { JSONReport, JSONReportSuite } from 'playwright/types/testReporter'

// A runtime skip check cannot see tests lost to a project filter. Check the
// unsharded Playwright inventory as well, including both halves of each pair.
const routes = new Map([
  ['keyboard', ['chromium', 'webkit-keyboard']],
  ['chromium-keyboard', ['chromium', 'chrome-keyboard']],
  ['touch', ['mobile', 'chrome-touch']],
  ['chromium-touch', ['chromium', 'chrome-touch']],
])

type Scenario = { expected: string[]; actual: string[] }
const scenarios = new Map<string, Scenario>()

function expectedProjects(tags: string[]) {
  const capabilities = tags.filter((tag) => routes.has(tag))
  assert(capabilities.length <= 1, `Incompatible E2E tags: ${capabilities.join(', ')}`)
  return routes.get(capabilities[0] ?? '') ?? ['chromium', 'mobile']
}

function collect(suite: JSONReportSuite, parents: string[]) {
  const path = [...parents, suite.title]
  for (const spec of suite.specs) {
    const name = [...path, spec.title].join(' › ')
    const scenario = scenarios.get(name) ?? { expected: expectedProjects(spec.tags), actual: [] }
    for (const test of spec.tests) scenario.actual.push(test.projectName)
    scenarios.set(name, scenario)
  }
  for (const child of suite.suites ?? []) collect(child, path)
}

const report: JSONReport = JSON.parse(readFileSync(0, 'utf8'))
assert.deepEqual(report.errors, [])
for (const suite of report.suites) collect(suite, [])
for (const [name, { actual, expected }] of scenarios) {
  assert.deepEqual(actual.sort(), [...expected].sort(), name)
}

assert(scenarios.size >= 557, 'The browser inventory lost scenarios')
console.log(`${scenarios.size} scenarios, two compatible profiles each`)
