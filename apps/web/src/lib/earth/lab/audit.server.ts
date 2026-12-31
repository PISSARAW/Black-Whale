import { withFeasibility } from '../../server/theories/feasibility/world'
import { policyFor } from '../../server/theories/feasibility/policy'
import { readableEvent } from '@black-whale/archive/server/eventReveals'
import { hypotheses } from './theories.server'
export async function audit(limit: number | null, fr: boolean) {
  const { items, chapter } = hypotheses(limit)
  const assessed = await withFeasibility(
    items.map((i) => i.point),
    chapter,
  )
  const byId = new Map(items.map((item) => [item.point.id, item]))
  const lang = fr ? 'fr' : 'en'
  return assessed.map(({ id, claim, feasibility: f }) => {
    const { path, theory } = byId.get(id)!
    const anchors = f.anchors.filter(
      (a) => a.chapter <= chapter && readableEvent(a.eventId, chapter),
    )
    return {
      id,
      theory,
      path,
      claim: claim[lang],
      status: f.status,
      kind: policyFor(id).kind,
      reason: f.label[lang],
      anchors,
      seconds: f.seconds,
      conflicts: f.measurement?.conflicts ?? [],
    }
  })
}
export type Audit = Awaited<ReturnType<typeof audit>>
