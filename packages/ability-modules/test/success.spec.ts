import { it, expect } from 'vitest'
import { variants } from './variantScenes.js'
import { expectedOutcomes } from './expectedOutcomes.js'
import { prepared } from './preparedScene.js'
import { engine, cursor } from './catalogueScene.js'
import { needsPreparation } from './preparations.js'

const playable = variants.filter((v) => expectedOutcomes[v.abilityId + '/' + v.actionId])
it('accounts for every action and distinguishes authored refusals from unknown mechanics', async () => {
  expect(variants).toHaveLength(443)
  expect(playable).toHaveLength(321)
  expect(new Set(playable.map((v) => v.abilityId)).size).toBe(84)
  const plans = await Promise.all(
    playable.map((v) => engine.plan({ ...v.context, actionId: v.actionId })),
  )
  expect(
    plans.filter((plan) => !plan.conditions.some((c) => c.id === 'use-hypothesis')),
  ).toHaveLength(307)
  expect(needsPreparation.size).toBe(179)
  const unknown: string[] = []
  let refused = 0
  for (const v of variants) {
    const key = v.abilityId + '/' + v.actionId
    if (expectedOutcomes[key]) continue
    const ctx = {
      ...v.context,
      actionId: v.actionId,
      cursor: { ...cursor, branchId: 'simulation' },
    }
    const plan = await engine.plan(ctx)
    expect((await engine.execute(ctx)).allowed, key).toBe(false)
    if (plan.conditions.some((c) => c.id === 'use-refused')) refused++
    else unknown.push(key)
  }
  expect(refused).toBe(118)
  expect(unknown.sort()).toEqual([
    'camilla-guardian-coercion/arm',
    'camilla-guardian-coercion/guess-the-conditions',
    'camilla-guardian-coercion/stay-dormant',
    'secret-window/deploy-random',
  ])
})
it.each(playable)(
  '$abilityId / $actionId commits its effects on each eligible branch',
  async (v) => {
    const key = v.abilityId + '/' + v.actionId
    expect(await prepared(v, 'simulation')).toBe(expectedOutcomes[key])
    const plan = await engine.plan({ ...v.context, actionId: v.actionId })
    if (plan.conditions.some((c) => c.id === 'use-hypothesis')) {
      await expect(prepared(v, 'canon')).rejects.toThrow('use-hypothesis')
    } else expect(await prepared(v, 'canon')).toBe(expectedOutcomes[key])
  },
)
