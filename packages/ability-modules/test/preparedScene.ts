import { abilityModules } from '../src/index.js'
import { InMemoryBranchEngine, type WorldState } from '@black-whale/canon-engine'
import { NenRuntime, parseNenActionRequest, type AbilityContext } from '@black-whale/nen-engine'
import { engine, cursor } from './catalogueScene.js'
import { needsPreparation } from './preparations.js'
import { cases } from './canonCases.js'
import { setup, steps, facts } from './variantFacts.js'
import type { variants } from './variantScenes.js'

export type Variant = (typeof variants)[number]
export type Move = { action: string; parameters?: Record<string, unknown>; targets?: string[] }
export type Encode = (
  this: Scene,
  move: { id: string; action: string },
  params: Record<string, unknown>,
) => Record<string, unknown>
export type Scene = { encode?: Encode; world: WorldState; variant: Variant; branch: string }
function request(scene: Scene, move: Move): AbilityContext {
  const {
    world,
    variant: { context },
  } = scene
  const targets = move.targets ?? context.targets
  const input = { ...context.parameters, ...move.parameters }
  const parameters = scene.encode?.({ id: context.abilityId, action: move.action }, input) ?? input
  return {
    ...context,
    actionId: move.action,
    parameters,
    targets,
    targetRefs: targets.map((id) => world.entities[id]!),
    worldState: world,
    cursor: world.cursor,
    eventId: 'scene-' + world.cursor.ordinal,
  }
}
const runtime = new NenRuntime(
  {
    loadWorldState: async () => {
      throw Error('Only local scenes are supported')
    },
    resolveCharacterId: async () => null,
  },
  abilityModules.map(({ manifest }) => ({
    id: manifest.id,
    name: manifest.id,
    ownerId: manifest.ownerId,
  })),
  abilityModules,
)
async function run(scene: Scene, ctx: AbilityContext) {
  if (!scene.encode) return engine.execute(ctx)
  const req = parseNenActionRequest({ ...ctx, interaction: ctx.actionId })
  const plan = await runtime.planInState(ctx.abilityId, req, scene.world)
  if (plan.status !== 'AVAILABLE') throw Error('Web plan: ' + plan.status)
  return runtime.executeInState(ctx.abilityId, req, scene.world)
}
export async function play(scene: Scene, move: Move) {
  const ctx = request(scene, move)
  const plan = await engine.plan(ctx)
  const result = await run(scene, ctx)
  if (!result.allowed)
    throw Error(
      move.action +
        ' ' +
        plan.conditions
          .filter((c) => c.status !== 'MET')
          .map((c) => c.id)
          .join(',') +
        ' ' +
        (result.reason ?? ''),
    )
  const events = result.events ?? []
  if (move.action === 'survive-the-book-closing') {
    const mark = scene.world.effects[String(ctx.parameters?.effectId)]
    if (!mark?.attributes.postMortem || mark.state === 'ENDED' || events.length)
      throw Error('Missing persistent mark')
    return 'PERSISTENT_MARK'
  }
  const { branches, id } = restoreScene(scene)
  const next = branches.append(id, events).state
  scene.world = next
  return events.map((e) => (e.type === 'EFFECT_CREATED' ? e.payload.effect.kind : e.type)).join(',')
}
export async function prepared(variant: Variant, branch: string, encode?: Encode) {
  const world = structuredClone(variant.context.worldState!)
  world.cursor = { ...cursor, branchId: branch, chapterNumber: 420 }
  const scene = { world, variant, branch, encode }
  if (!needsPreparation.has(variant.abilityId + '/' + variant.actionId))
    return play(scene, { action: variant.actionId })
  setup(scene)
  const entry = cases.find((row) => row[0] === variant.abilityId)![1]
  for (const action of steps(variant, entry)) {
    if (!(await play(scene, facts(scene, action)))) throw Error('Missing preparation: ' + action)
  }
  return play(scene, facts(scene, variant.actionId))
}

function restoreScene(scene: Scene) {
  const branches = new InMemoryBranchEngine()
  const id = scene.branch
  branches.restoreBranch(
    {
      id,
      name: id,
      kind: id === 'canon' ? 'CANON' : 'SIMULATION',
      forkCursor: scene.world.cursor,
      createdAt: '2026-01-01T00:00:00Z',
      rulePolicy: id === 'canon' ? 'STRICT_CANON' : 'RULE_COMPATIBLE',
    },
    scene.world,
  )
  return { branches, id }
}
