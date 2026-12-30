import { prisma } from '$lib/server/db'
import { simulationStore } from '$lib/server/simulations'
import {
  loadSimulationVisibility,
  loadVisibleSimulationBranch,
} from '$lib/server/simulation-spoilers'
import { locationSpoilerWhere } from '$lib/reconstruction/serverProjection'
import { publicCharacterWhere } from '$lib/server/character-visibility'

const staging: Record<string, { location: string; actors: string[]; chapter: number }> = {
  'central-dining-hall-troupe': {
    location: 'tier-5-central-dining-hall',
    actors: ['hisoka', 'chrollo-lucilfer'],
    chapter: 377,
  },
  'woble-wide': { location: 'tier-1-vvip-living-quarters', actors: ['kurapika'], chapter: 359 },
  'heilly-table': {
    location: 'tier-2-heilly-secret-hideout',
    actors: ['morena-prudo', 'hinrigh-biganduffno'],
    chapter: 407,
  },
  'benjamin-living-guards': {
    location: 'tier-1-royal-residential-sector-room-1002',
    actors: ['prince-benjamin'],
    chapter: 363,
  },
  'standard-three': {
    location: 'tier-3-residential-standard',
    actors: ['phinks-magcub', 'hisoka'],
    chapter: 377,
  },
}

// These are regular, reversible moves. Step zero is always the canonical fork.
export async function stage(branchId: string, scene: string, cap?: number) {
  if (!Object.hasOwn(staging, scene)) return
  const setting = staging[scene]
  const visibility = await loadSimulationVisibility(cap)
  const { snapshot, branch } = await loadVisibleSimulationBranch(branchId, visibility)
  if (branch.rulePolicy === 'STRICT_CANON' || snapshot.cursor.chapterNumber < setting.chapter)
    return
  const place = await prisma.location.findFirst({
    where: { slug: setting.location, ...locationSpoilerWhere(cap) },
    select: { id: true },
  })
  if (!place) return
  const characters = await prisma.character.findMany({
    where: { AND: [await publicCharacterWhere(cap), { slug: { in: setting.actors } }] },
    select: { id: true, slug: true },
  })
  for (const slug of setting.actors) {
    const who = characters.find((p) => p.slug === slug)
    if (!who) continue
    const body = Object.values(snapshot.entities).find(
      (e) => e.kind === 'BODY' && e.originalCharacterId === who.id,
    )
    if (!body || snapshot.presences[body.id]?.locationId === place.id) continue
    await simulationStore.applyAction(branchId, {
      actionType: 'MOVE_ENTITY',
      payload: { entityId: body.id, locationId: place.id },
    })
  }
}
