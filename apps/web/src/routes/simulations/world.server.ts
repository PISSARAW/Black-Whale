import { projectMapScene, type WorldState } from '@black-whale/canon-engine'
import type { Location } from '@black-whale/domain'
import { prisma } from '$lib/server/db'
import { publicCharacterWhere } from '$lib/server/character-visibility'
import { sceneMarkers, projectSimulationBranch } from '$lib/server/simulation-presentation'
import type { SimulationVisibility } from '$lib/server/simulation-spoilers'
import { compareWorlds, readHistory } from './history.server'

export async function roster(cap?: number) {
  const people = await prisma.character.findMany({
    where: await publicCharacterWhere(cap),
    select: {
      id: true,
      slug: true,
      canonicalName: true,
      affiliations: {
        where: cap === undefined ? {} : { fromEvent: { chapter: { number: { lte: cap } } } },
        select: { faction: { select: { name: true } } },
      },
    },
  })
  return people.map((p) => ({
    id: p.id,
    slug: p.slug,
    name: p.canonicalName,
    factions: p.affiliations.map((a) => a.faction.name),
  }))
}

export function mapView(snapshot: WorldState, locations: Location[]) {
  const scene = projectMapScene(snapshot, { assetKey: 'black-whale-overview' })
  const { markers, tier } = sceneMarkers(scene, snapshot, locations)
  return {
    tier,
    markers: markers.map((m) => ({
      ...m,
      owner: snapshot.entities[m.id]?.originalCharacterId,
      locationId: snapshot.presences[m.id]?.locationId,
    })),
    effects: Object.values(snapshot.effects).map((e) => ({
      kind: e.kind,
      abilityId: e.abilityId,
      state: e.state,
      source: e.source.id,
      targets: e.targets.map((t) => t.id),
    })),
  }
}

export function branchView(source: Awaited<ReturnType<typeof readHistory>>) {
  const { branch, snapshot, history } = source
  const projected = projectSimulationBranch(branch, snapshot)
  if (history.shared) {
    projected.branch.id = ''
    projected.snapshot.effects.forEach((effect, index) => (effect.id = String(index)))
  }
  return projected
}

export async function comparison(
  input: { source: Awaited<ReturnType<typeof readHistory>>; query: URLSearchParams },
  visibility: SimulationVisibility | null,
  locations: Location[],
) {
  const { source, query } = input
  if (!query.has('compare')) return null
  const { history, branch } = source
  const other = history.shared || query.get('compare') === 'canon' ? null : query.get('compare')
  const common = {
    id: branch.id,
    index: history.index,
    latest: history.index === history.steps.length - 1,
    fork: history.fork,
  }
  try {
    const worlds = await compareWorlds({ ...common, other }, visibility)
    return {
      canon: mapView(worlds.canon, locations),
      other: worlds.other ? mapView(worlds.other, locations) : null,
      missing: false,
    }
  } catch {
    const { canon } = await compareWorlds({ ...common, other: null }, visibility)
    return { canon: mapView(canon, locations), other: null, missing: true }
  }
}
