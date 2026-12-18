import type { PrismaClient } from '@prisma/client'
import { requiredEvent, requiredLocation, upsertPresence } from './writes.js'

// These belong to the biological body. The shot in 1009 belongs to Balsamilco's body.
export const halkenburgPresences = [
  'presence-halkenburg-hospital',
  'presence-halkenburg-corpse',
  'presence-halkenburg-burial',
]

export async function locateRemains(prisma: PrismaClient, bodyId: string) {
  const burial = await requiredEvent(prisma, "Halkenburg's burial confirms his soul survives")
  const rotunda = await requiredLocation(prisma, 'tier-1-princes-burial-chamber-rotunda')
  await prisma.presence.update({
    where: { id: 'presence-halkenburg-corpse' },
    data: { untilEventId: burial.id },
  })
  await upsertPresence(prisma, {
    id: 'presence-halkenburg-burial',
    bodyId,
    locationId: rotunda.id,
    fromEventId: burial.id,
    precision: 'EXACT_ROOM',
    certainty: 'LAST_KNOWN',
  })
}
