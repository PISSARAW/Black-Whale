import { scenarioParameters } from '$lib/nen/scenarioFields'
import { readableEvent } from '@black-whale/archive/server/eventReveals'
import { forkEvent } from '$lib/server/forkEvent'
import { localizedLoad } from '$lib/server/localized-load'
import { fail, redirect } from '@sveltejs/kit'
import { listCanonicalEvents } from '@black-whale/canon-engine'
import {
  SimulationInputError,
  SimulationNotFoundError,
  parseCreateSimulationInput,
  parseSimulationActionInput,
} from '@black-whale/simulation-engine'
import type { Location } from '@black-whale/domain'
import { prisma } from '$lib/server/db'
import { nenRuntime } from '$lib/server/nen'
import { simulationStore } from '$lib/server/simulations'
import { readSpoilerLimit } from '$lib/server/spoiler'
import { rateLimit } from '$lib/server/rateLimit'
import { log, describeError } from '@black-whale/archive/server/log'
import type { Actions, PageServerLoad } from './$types'
import { locationSpoilerWhere } from '$lib/reconstruction/serverProjection'
import {
  SIMULATION_BRANCH_UNAVAILABLE,
  canSeeMorenaGame,
  canSeeSimulationOwner,
  canUseSimulationAbility,
  canUseSimulationEntity,
  loadSimulationVisibility,
  loadVisibleSimulationBranch,
} from '$lib/server/simulation-spoilers'
import {
  morenaState,
  simulationPlan,
  visibleSimulationActions,
  visibleScenarioFacts,
  type SimulationSelection,
} from '$lib/server/simulation-presentation'
import { labPath, readHistory, remix } from './history.server'
import { branchView, comparison, mapView, roster } from './world.server'
import { stage } from './stage.server'
import morenaAction from './morena.server'

/** Where the lab opens; every other runnable ability is one select away. */
const DEFAULT_ABILITY = 'bungee-gum'

// Both actions persist rows for an anonymous visitor, so they carry their own
// per-address budget: branch creation is the expensive one, individual actions
// within an existing branch are cheaper.
const CREATE_LIMIT = 10
const ACTION_LIMIT = 30
const RATE_WINDOW_MS = 60_000

/**
 * Only errors this code raised deliberately are safe to show. Anything else
 * (Prisma failures, connection strings in stack messages) is logged for the
 * operator and replaced with the caller-supplied fallback.
 */
function message(error: unknown, fallback: string): string {
  if (error instanceof SimulationInputError || error instanceof SimulationNotFoundError)
    return error.message
  log.error('[simulations]', describeError(error))
  return fallback
}

function simulationActionFailure(error: unknown, cap: number | undefined, fallback: string) {
  if (cap !== undefined && error instanceof SimulationNotFoundError) {
    return fail(404, { message: SIMULATION_BRANCH_UNAVAILABLE })
  }
  return fail(400, { message: cap === undefined ? message(error, fallback) : fallback })
}

/** Whether the event exists on the whale and sits within the reader's cap. */
async function visibleFork(eventId: string, spoilerLimit: number | undefined): Promise<boolean> {
  if (!eventId) return false
  const row = await prisma.narrativeEvent.findFirst({
    where: {
      id: eventId,
      occursOnBlackWhale: true,
      ...(spoilerLimit === undefined ? {} : { chapter: { number: { lte: spoilerLimit } } }),
    },
    select: { sourceId: true },
  })
  return row !== null && readableEvent(row.sourceId, spoilerLimit)
}

type Visibility = Awaited<ReturnType<typeof loadSimulationVisibility>>
type Roster = Awaited<ReturnType<typeof roster>>
type Snapshot = Awaited<ReturnType<typeof readHistory>>['snapshot']

function initialSelection(url: URL, visibility: Visibility) {
  const abilities = nenRuntime
    .listRunnableAbilities()
    .filter(({ id }) => canUseSimulationAbility(visibility, id))
    .map(({ id, name, owner }) => ({
      id,
      name,
      owner: owner && canSeeSimulationOwner(visibility, owner) ? owner : undefined,
    }))
    .sort((left, right) => left.name.localeCompare(right.name))
  const requestedAbility = url.searchParams.get('ability')
  const ability =
    abilities.find((entry) => entry.id === requestedAbility) ??
    abilities.find((entry) => entry.id === DEFAULT_ABILITY) ??
    abilities[0]

  const selection: SimulationSelection = {
    abilityId: ability?.id ?? '',
    actionId: url.searchParams.get('action')?.slice(0, 128) || null,
    actorId: ability?.owner ?? '',
    targetId: null,
  }
  return { abilities, selection }
}

function selectedAction(actions: { id: string }[], requestedAction: string | null) {
  return actions.find(({ id }) => id === requestedAction)?.id ?? actions[0]?.id ?? null
}

async function branchPlan(
  snapshot: Snapshot,
  visibility: Visibility,
  { url, selection, people }: { url: URL; selection: SimulationSelection; people: Roster },
) {
  const actor = url.searchParams.get('actor') || selection.actorId
  const rawTarget = url.searchParams.get('target')
  const target = people.find((p) => p.slug === rawTarget)?.id ?? rawTarget
  const requestedAction = url.searchParams.get('action')
  const available: SimulationSelection = {
    abilityId: selection.abilityId,
    actorId: canUseSimulationEntity(snapshot, visibility, actor) ? actor : '',
    targetId: target && canUseSimulationEntity(snapshot, visibility, target) ? target : null,
    actionId: null,
  }
  const actions = await visibleSimulationActions(snapshot, available, visibility)
  const resolved = {
    ...available,
    actionId: selectedAction(actions, requestedAction),
  }
  const parameters = scenarioParameters(resolved.abilityId, resolved.actionId, url.searchParams)
  const plan = await simulationPlan(snapshot, { ...resolved, parameters }, visibility)
  return { plan, actions, resolved }
}

function morenaPreview(snapshot: Snapshot, visibility: Visibility, frozen: boolean) {
  return !frozen && canUseSimulationAbility(visibility, 'contagion') && canSeeMorenaGame(visibility)
    ? morenaState(snapshot, visibility)
    : null
}

export const load: PageServerLoad = localizedLoad(
  async ({ url, cookies }: Parameters<PageServerLoad>[0]) => {
    const cap = readSpoilerLimit(cookies)
    const [canonicalEvents, locationRows, visibility, people] = await Promise.all([
      listCanonicalEvents(prisma, cap),
      prisma.location.findMany({ where: locationSpoilerWhere(cap), orderBy: { name: 'asc' } }),
      loadSimulationVisibility(cap),
      roster(cap),
    ])
    const events = canonicalEvents.filter((event) => readableEvent(event.sourceId, cap))
    const locations = locationRows as unknown as Location[]
    const { abilities, selection } = initialSelection(url, visibility)
    const base = {
      people,
      selectedForkId: forkEvent(events, url.searchParams, cap),
      events: events.map(({ id, title, sequence, chapter }) => ({
        id,
        title,
        sequence,
        chapter: { number: chapter.number },
      })),
      abilities,
      locations: locations.map(({ id, name }) => ({ id, name })),
      branch: null,
      history: null,
      compare: null,
      effects: [] as ReturnType<typeof mapView>['effects'],
      plan: null,
      actions: [] as Awaited<ReturnType<typeof visibleSimulationActions>>,
      markers: [] as ReturnType<typeof mapView>['markers'],
      tier: null as string | null,
      branchError: null as string | null,
      morena: null as ReturnType<typeof morenaState> | null,
    }

    const branchId = url.searchParams.get('branch')
    if (!branchId && !url.searchParams.has('watch')) return { ...base, selection }

    try {
      const source = await readHistory(url.searchParams, visibility)
      const { snapshot, history } = source
      if (!events.some((event) => event.id === history.fork))
        throw new SimulationNotFoundError(SIMULATION_BRANCH_UNAVAILABLE)
      const compare = await comparison({ source, query: url.searchParams }, visibility, locations)
      const { plan, actions, resolved } = await branchPlan(snapshot, visibility, {
        url,
        selection,
        people,
      })
      return {
        ...base,
        history,
        compare,
        branch: branchView(source),
        ...mapView(snapshot, locations),
        plan: history.frozen ? null : plan,
        actions: history.frozen ? [] : actions,
        selection: resolved,
        morena: morenaPreview(snapshot, visibility, history.frozen),
      }
    } catch (error) {
      return {
        ...base,
        selection,
        branchError: visibility
          ? SIMULATION_BRANCH_UNAVAILABLE
          : message(error, 'Unable to load this branch.'),
      }
    }
  },
)

function createdBranchQuery(data: FormData, branchId: string) {
  const query = new URLSearchParams({ branch: branchId })
  for (const key of ['ability', 'action', 'target', 'panel', 'deck']) {
    const value = data.get(key)
    if (typeof value === 'string' && value && value.length <= 128) query.set(key, value)
  }
  return query
}

function activationInput(data: FormData, url: URL) {
  const branchId = String(data.get('branchId') || url.searchParams.get('branch') || '')
  const abilityId = String(data.get('abilityId') || '')
  const actionId = String(data.get('actionId') || '')
  const actorId = String(data.get('actorId') || '')
  const targetId = String(data.get('targetId') || '')
  return { branchId, abilityId, actionId, actorId, targetId }
}

function actionUnavailable(selected: { visibility: string } | undefined) {
  return !selected || selected.visibility === 'hidden' || selected.visibility === 'locked'
}

async function applyActivation(
  input: ReturnType<typeof activationInput>,
  data: FormData,
  cap: number | undefined,
) {
  const { branchId, abilityId, actionId, actorId, targetId } = input
  const visibility = cap === undefined ? null : await loadSimulationVisibility(cap)
  const { snapshot } = await loadVisibleSimulationBranch(branchId, visibility)
  if (String(snapshot.cursor.ordinal) !== data.get('revision'))
    return fail(409, { message: 'Refresh the simulation.' })
  const selection = { abilityId, actorId, actionId, targetId: targetId || null }
  const actions = await visibleSimulationActions(snapshot, selection, visibility)
  const selected = actions.find(({ id }) => id === actionId)
  if (actionUnavailable(selected)) {
    return fail(400, { message: 'Unknown or hidden ability action.' })
  }
  const parameters = scenarioParameters(abilityId, actionId, data)
  if (!visibleScenarioFacts(snapshot, visibility, parameters))
    return fail(400, { message: 'Unknown scenario reference.' })
  const plan = await simulationPlan(snapshot, { ...selection, parameters }, visibility)
  if (plan?.status !== 'AVAILABLE') return fail(400, { message: 'This action is unavailable.' })
  await simulationStore.applyAction(
    branchId,
    parseSimulationActionInput({
      actionType: 'ACTIVATE_ABILITY',
      payload: {
        expectedOrdinal: snapshot.cursor.ordinal,
        abilityId,
        actorId,
        interaction: actionId,
        parameters,
        actionId,
        targets: targetId ? [targetId] : [],
      },
    }),
  )
}

function movementInput(data: FormData, url: URL) {
  const branchId = String(data.get('branchId') || url.searchParams.get('branch') || '')
  const entityId = String(data.get('entityId') || '')
  const locationId = String(data.get('locationId') || '')
  return { branchId, entityId, locationId }
}

async function applyMovement(
  input: ReturnType<typeof movementInput>,
  data: FormData,
  cap: number | undefined,
) {
  const { branchId, entityId, locationId } = input
  if (cap !== undefined) {
    const visibility = await loadSimulationVisibility(cap)
    const { snapshot } = await loadVisibleSimulationBranch(branchId, visibility)
    if (!Object.hasOwn(snapshot.entities, entityId)) {
      return fail(400, { message: 'Unknown entity.' })
    }
  }
  const location = await prisma.location.findFirst({
    where: { id: locationId, ...locationSpoilerWhere(cap) },
    select: { id: true },
  })
  if (!location) return fail(400, { message: 'Unknown destination.' })
  await simulationStore.applyAction(
    branchId,
    parseSimulationActionInput({
      actionType: 'MOVE_ENTITY',
      payload: { entityId, locationId, expectedOrdinal: Number(data.get('revision')) },
    }),
  )
}

export const actions: Actions = {
  remix,
  create: async ({ request, url, cookies, getClientAddress }) => {
    const throttle = rateLimit(`sim:create:${getClientAddress()}`, CREATE_LIMIT, RATE_WINDOW_MS)
    if (!throttle.allowed) {
      return fail(429, {
        message: `Too many branches created. Try again in ${throttle.retryAfterSeconds}s.`,
      })
    }

    const data = await request.formData()
    const parentEventId = String(data.get('parentEventId') || '')
    // The lab only forks what the reader has already reached: the picker lists
    // capped events, but a hand-made post could name any chapter.
    if (!(await visibleFork(parentEventId, readSpoilerLimit(cookies)))) {
      return fail(404, { message: 'Unknown or hidden fork event.' })
    }

    let branchId: string
    try {
      const branch = await simulationStore.createBranch(
        parseCreateSimulationInput({
          parentEventId,
          mode: data.get('mode') ?? 'rule-compatible',
        }),
      )
      branchId = branch.id
      await stage(branchId, String(data.get('scenario') ?? ''), readSpoilerLimit(cookies))
    } catch (error) {
      return fail(400, { message: message(error, 'Unable to create branch.') })
    }
    const query = createdBranchQuery(data, branchId)
    throw redirect(303, labPath(url, query))
  },

  /**
   * Any action of any ability the engine can run, rather than one hard-coded
   * pair. The ids are the ones the panel planned with, so a visitor executes
   * what they were shown.
   */
  activate: async ({ request, url, cookies, getClientAddress }) => {
    const throttle = rateLimit(`sim:action:${getClientAddress()}`, ACTION_LIMIT, RATE_WINDOW_MS)
    if (!throttle.allowed) {
      return fail(429, {
        message: `Too many simulation actions. Try again in ${throttle.retryAfterSeconds}s.`,
      })
    }

    const data = await request.formData()
    const input = activationInput(data, url)
    const { branchId, abilityId, actionId, actorId, targetId } = input
    if (!branchId || !abilityId || !actionId || !actorId) {
      return fail(400, { message: 'A branch, an ability, an action and an actor are required.' })
    }

    const cap = readSpoilerLimit(cookies)
    try {
      const failure = await applyActivation(input, data, cap)
      if (failure) return failure
    } catch (error) {
      return simulationActionFailure(error, cap, 'Ability activation failed.')
    }
    // The selection rides along so the panel re-plans against the new state
    // rather than resetting to "no target chosen".
    const query = new URLSearchParams({
      branch: branchId,
      ability: abilityId,
      action: actionId,
      actor: actorId,
      ...(targetId ? { target: targetId } : {}),
    })
    throw redirect(303, labPath(url, query))
  },

  morena: morenaAction,

  /**
   * The kernel's other action: moving an entity. It was reachable through the
   * store and through no interface, which left a branch unable to answer "what
   * if he had been somewhere else" — half of what a branch is for.
   */
  move: async ({ request, url, cookies, getClientAddress }) => {
    const throttle = rateLimit(`sim:action:${getClientAddress()}`, ACTION_LIMIT, RATE_WINDOW_MS)
    if (!throttle.allowed) {
      return fail(429, {
        message: `Too many simulation actions. Try again in ${throttle.retryAfterSeconds}s.`,
      })
    }

    const data = await request.formData()
    const input = movementInput(data, url)
    const { branchId, entityId, locationId } = input
    if (!branchId || !entityId || !locationId) {
      return fail(400, { message: 'A branch, an entity and a destination are required.' })
    }

    const cap = readSpoilerLimit(cookies)
    try {
      const failure = await applyMovement(input, data, cap)
      if (failure) return failure
    } catch (error) {
      return simulationActionFailure(error, cap, 'Move failed.')
    }
    const query = new URLSearchParams({ branch: branchId, panel: 'move', move: entityId })
    for (const key of ['ability', 'actor', 'target', 'action']) {
      const field = data.get(key)
      if (typeof field === 'string' && field) query.set(key, field)
    }
    throw redirect(303, labPath(url, query))
  },
}
