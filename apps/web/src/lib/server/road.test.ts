import { expect, it } from 'vitest'
import { roadPlan } from './road'

it('keeps the first and last available chapters for every budget', () => {
  for (const minutes of [2, 5, 15, 30, 60]) {
    const params = new URLSearchParams(`chapter=420&minutes=${minutes}`)
    const { steps } = roadPlan(params, 420, 'en')
    expect(steps.length).toBe(minutes)
    expect(steps[0].number).toBe(359)
    expect(steps.at(-1)?.number).toBe(420)
    expect(new Set(steps.map((step) => step.number)).size).toBe(minutes)
  }
})

it('clamps both notes and destinations to the saved chapter', () => {
  const params = new URLSearchParams('chapter=420&minutes=5&focus=lower')
  const plan = roadPlan(params, 384, 'fr')
  expect(plan.steps.map((step) => step.number)).toEqual([371, 378, 384])
  expect(plan.steps.at(-1)?.href).toBe('/chapters/384?chapter=384')
  expect(roadPlan(params, 370, 'en').steps).toEqual([])
})

it('requires a valid time and reading position', () => {
  for (const input of ['minutes=5', 'chapter=410&minutes=6', 'chapter=359.4&minutes=2']) {
    expect(roadPlan(new URLSearchParams(input), 420, 'en').steps).toEqual([])
  }
})
