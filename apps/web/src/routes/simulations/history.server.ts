import { fail, redirect } from '@sveltejs/kit'
import type { WorldState, WorldEvent } from '@black-whale/canon-engine'
import { SimulationNotFoundError } from '@black-whale/simulation-engine'
import { prisma } from '$lib/server/db'
import { readSpoilerLimit } from '$lib/server/spoiler'
import { rateLimit } from '$lib/server/rateLimit'
import { localizePath, parsePathname } from '$lib/i18n/config'
import {
  loadSimulationVisibility,
  loadVisibleSimulationBranch,
  projectSimulationWorld,
  SIMULATION_BRANCH_UNAVAILABLE,
  type SimulationVisibility,
} from '$lib/server/simulation-spoilers'
import type { Actions } from './$types'

const projectionKind = 'WORLD_STATE'
const expiry = 24 * 60 * 60 * 1000
const unavailable = () => new SimulationNotFoundError(SIMULATION_BRANCH_UNAVAILABLE)

export function labPath(url: URL, query: URLSearchParams) {
  return localizePath('/simulations', parsePathname(url.pathname).locale) + '?' + query
}

// A projection UUID grants access to one frozen replay, never its editing URL.
async function resolveSource(query: URLSearchParams) {
  const watch = query.get('watch')
  if (!watch) return { id: query.get('branch') ?? '', limit: undefined }
  const link = await prisma.worldProjectionSnapshot.findFirst({
    where: { id: watch, projectionKind },
    select: { branchId: true, cursorOrdinal: true },
  })
  if (!link) throw unavailable()
  return { id: link.branchId, limit: link.cursorOrdinal }
}

async function sourceInfo(id: string, limit?: number) {
  const info = await prisma.worldBranch.findFirst({
    where: { id, kind: 'SIMULATION', createdAt: { gt: new Date(Date.now() - expiry) } },
    select: {
      createdAt: true,
      forkEventId: true,
      projections: {
        where: { projectionKind, cursorOrdinal: { lte: limit } },
        orderBy: { cursorOrdinal: 'asc' },
        select: { id: true, cursorOrdinal: true },
      },
      events: {
        where: { ordinal: { lte: limit } },
        orderBy: { ordinal: 'asc' },
        select: { ordinal: true, type: true, payload: true },
      },
    },
  })
  if (!info?.projections.length) throw unavailable()
  return info
}

async function at(id: string, ordinal: number, visibility: SimulationVisibility | null) {
  const stored = await prisma.worldProjectionSnapshot.findFirst({
    where: { branchId: id, projectionKind, cursorOrdinal: ordinal },
    select: { payload: true },
  })
  if (!stored) throw unavailable()
  const world = stored.payload as unknown as WorldState
  if (visibility && world.cursor.chapterNumber > visibility.cap) throw unavailable()
  return projectSimulationWorld(world, visibility)
}

type Info = Awaited<ReturnType<typeof sourceInfo>>
// A replay exposes only named, visible subjects, never raw event payloads.
function subjects(event: WorldEvent | undefined, world: WorldState) {
  const visible = (id?: string) => (id && Object.hasOwn(world.entities, id) ? id : null)
  if (event?.type === 'ENTITY_MOVED') {
    const { entity, locationId } = event.payload.presence
    return { who: visible(entity.id), place: locationId ?? null, to: null }
  }
  if (event?.type === 'EFFECT_CREATED') {
    const { source, targets } = event.payload.effect
    return { who: visible(source.id), to: visible(targets[0]?.id), place: null }
  }
  return { who: null, to: null, place: null }
}
function timeline(info: Info, world: WorldState) {
  const events = new Map(info.events.map((e) => [e.ordinal, e as unknown as WorldEvent]))
  return info.projections.map((p) => {
    const event = events.get(p.cursorOrdinal)
    return { ordinal: p.cursorOrdinal, type: event?.type ?? 'CANON', ...subjects(event, world) }
  })
}

export async function readHistory(query: URLSearchParams, visibility: SimulationVisibility | null) {
  const { id, limit } = await resolveSource(query)
  const { branch, snapshot: latest } = await loadVisibleSimulationBranch(id, visibility)
  const info = await sourceInfo(id, limit)
  const steps = timeline(info, latest)
  if (visibility)
    for (const step of steps)
      if (step.place && !visibility.locationIds.has(step.place)) step.place = null
  const last = steps.length - 1
  const requested = Number(query.get('step') ?? last)
  const index = Number.isInteger(requested) && steps[requested] ? requested : last
  const ordinal = steps[index].ordinal
  const snapshot = ordinal === latest.cursor.ordinal ? latest : await at(id, ordinal, visibility)
  const shared = limit !== undefined
  const history = {
    shared,
    index,
    steps,
    frozen: shared || index !== last,
    fork: info.forkEventId,
    expires: info.createdAt.getTime() + expiry,
    watch: info.projections[index].id,
  }
  return { branch, snapshot, history }
}

export async function compareWorlds(
  input: { id: string; fork: string; other: string | null; index: number; latest: boolean },
  visibility: SimulationVisibility | null,
) {
  const canon = await at(input.id, 0, visibility)
  if (!input.other || input.other === input.id) return { canon, other: null }
  const other = await loadVisibleSimulationBranch(input.other, visibility)
  const info = await sourceInfo(input.other)
  if (info.forkEventId !== input.fork) throw unavailable()
  const index = input.latest
    ? info.projections.length - 1
    : Math.min(input.index, info.projections.length - 1)
  const ordinal = info.projections[index].cursorOrdinal
  const snapshot =
    ordinal === other.snapshot.cursor.ordinal
      ? other.snapshot
      : await at(input.other, ordinal, visibility)
  return { canon, other: snapshot }
}

// Copy the complete prefix atomically. New projection IDs keep a shared replay
// separate from the editable copy. No copy depends on the lifetime of its parent.
async function copyPrefix(source: Awaited<ReturnType<typeof readHistory>>, mode: string) {
  const { branch, snapshot, history } = source
  const id = crypto.randomUUID()
  const through = snapshot.cursor.ordinal
  const policy =
    mode === 'sandbox' ? 'SANDBOX' : mode === 'strict-canon' ? 'STRICT_CANON' : branch.rulePolicy
  await prisma.$transaction(async (tx) => {
    await tx.worldBranch.create({
      data: {
        id,
        name: 'Simulation',
        kind: 'SIMULATION',
        parentBranchId: 'canon',
        forkEventId: history.fork,
        rulePolicy: policy,
      },
    })
    const copied = await tx.$executeRaw`
      INSERT INTO "WorldProjectionSnapshot" ("id","branchId","projectionKind","cursorOrdinal","schemaVersion","payload")
      SELECT gen_random_uuid()::text, ${id}, "projectionKind","cursorOrdinal","schemaVersion",
        replace("payload"::text,${branch.id},${id})::jsonb
      FROM "WorldProjectionSnapshot" WHERE "branchId"=${branch.id}
        AND "projectionKind"='WORLD_STATE' AND "cursorOrdinal"<=${through}`
    if (copied !== history.index + 1) throw unavailable()
    await tx.$executeRaw`
      INSERT INTO "WorldEventRecord" ("id","branchId","ordinal","type","schemaVersion","chapterNumber","localSequence","sourceIds","revealedAtChapter","payload")
      SELECT ${id} || ':event:' || "ordinal",${id},"ordinal","type","schemaVersion","chapterNumber","localSequence","sourceIds","revealedAtChapter",
        replace("payload"::text,${branch.id},${id})::jsonb
      FROM "WorldEventRecord" WHERE "branchId"=${branch.id} AND "ordinal"<=${through}`
  })
  return id
}

export const remix: Actions['remix'] = async ({ request, url, cookies, getClientAddress }) => {
  if (!rateLimit('sim:create:' + getClientAddress(), 10, 60000).allowed)
    return fail(429, { message: 'Too many branches.' })
  const data = await request.formData()
  const watch = String(data.get('watch') ?? '')
  const query = new URLSearchParams({ watch })
  let id: string
  try {
    const source = await readHistory(
      query,
      await loadSimulationVisibility(readSpoilerLimit(cookies)),
    )
    id = await copyPrefix(source, String(data.get('mode') ?? ''))
  } catch {
    return fail(400, { message: SIMULATION_BRANCH_UNAVAILABLE })
  }
  const next = new URLSearchParams({ branch: id })
  const ability = data.get('ability')
  if (typeof ability === 'string' && ability.length <= 128) next.set('ability', ability)
  throw redirect(303, labPath(url, next))
}
