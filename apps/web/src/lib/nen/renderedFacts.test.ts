import { render } from 'svelte/server'
import { type Writable } from 'svelte/store'
import { execFileSync } from 'node:child_process'
import { expect, it, vi, afterAll } from 'vitest'
import ScenarioFacts from './ScenarioFacts.svelte'
import { scenarioParameters } from './scenarioFields'
import { ABILITY_PRESENTATIONS } from './abilityPresentations.gen'
import { variants } from '../../../../../packages/ability-modules/test/variantScenes'
import { expectedOutcomes } from '../../../../../packages/ability-modules/test/expectedOutcomes'
import { prepared, type Encode } from '../../../../../packages/ability-modules/test/preparedScene'

import { page } from '$app/stores'
vi.mock('$app/stores', async () => {
  const { writable } = await import('svelte/store')
  return { page: writable() }
})
const browserCases: unknown[] = []
afterAll(() => {
  if (!process.env.NEN_UI) return
  const result = execFileSync(process.execPath, ['scripts/check-nen-ui.mjs'], {
    input: JSON.stringify(browserCases),
    encoding: 'utf8',
  })
  process.stdout.write(result)
}, 60000)
const abilities = ABILITY_PRESENTATIONS.map((p) => ({ id: p.abilityId }))
function fill(params: Record<string, unknown>) {
  const url = new URL('https://example.test/fr/simulations')
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined) continue
    if (key === 'completedSteps' && Array.isArray(value)) {
      for (const step of value) url.searchParams.set('nen_' + step, 'yes')
    } else
      url.searchParams.set(
        'nen_' + key,
        typeof value === 'boolean' ? (value ? 'yes' : 'no') : String(value),
      )
  }
  return url
}
function posted(html: string) {
  const form = new FormData()
  for (const [, name, value] of html.matchAll(/<input[^>]* name="([^"]+)"[^>]* value="([^"]*)"/g)) {
    form.set(name!, value!.replaceAll('&quot;', '"').replaceAll('&amp;', '&'))
  }
  return form
}
const submit: Encode = function ({ id: ability, action }, params) {
  const url = fill(params)
  ;(page as unknown as Writable<{ url: URL; data: object }>).set({
    url,
    data: { localizedContent: {} },
  })
  const props = {
    ability,
    action,
    abilities,
    entities: Object.values(this.world.entities),
    effects: Object.values(this.world.effects),
  }
  if (process.env.NEN_UI)
    browserCases.push({
      ability,
      action,
      url: url.href,
      entities: props.entities.map((e) => ({ id: e.id })),
      effects: props.effects.map((e) => ({ id: e.id, state: e.state })),
    })
  const visible = render(ScenarioFacts, { props }).body
  const form = posted(render(ScenarioFacts, { props: { ...props, hidden: true } }).body)
  expect(form.getAll('nen_animalId').length).toBe(Number(visible.includes('name="nen_animalId"')))
  for (const [, name, options] of visible.matchAll(
    /<select[^>]* name="([^"]+)"[^>]*>([\s\S]*?)<\/select>/g,
  )) {
    const value = form.get(name!)
    if (value)
      expect(options, ability + '/' + action + ' ' + name + ' ' + value).toContain(
        'value="' + value + '" selected',
      )
  }
  return scenarioParameters(ability, action, form)
}
it.each(variants.filter((v) => expectedOutcomes[v.abilityId + '/' + v.actionId]))(
  'renders choices and submits $abilityId / $actionId',
  async (v) => {
    expect(await prepared(v, 'simulation', submit)).toBe(
      expectedOutcomes[v.abilityId + '/' + v.actionId],
    )
  },
)
