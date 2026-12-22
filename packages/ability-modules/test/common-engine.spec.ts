import { describe, expect, it } from 'vitest'
import { createEmptyWorld, InMemoryBranchEngine } from '@black-whale/canon-engine'
import { NenEngine, NenRuntime } from '@black-whale/nen-engine'
import { abilityModules } from '../src/index.js'

const engine = new NenEngine()
for (const module of abilityModules) engine.registerModule(module)
const cursor = {
  branchId: 'canon',
  ordinal: 1,
  chapterNumber: 410,
  localSequence: 1,
  eventId: 'test',
}

function context(abilityId: string, actionId: string) {
  const worldState = createEmptyWorld(cursor)
  const actorId = abilityModules.find((m) => m.manifest.id === abilityId)!.manifest.ownerId!
  worldState.entities[actorId] = {
    id: actorId,
    kind: 'CHARACTER',
    label: actorId,
    metadata: { mentalState: 'ACTIVE' },
  }
  worldState.entities.spider = {
    id: 'spider',
    kind: 'CHARACTER',
    label: 'Spider',
    metadata: { affiliationIds: ['phantom-troupe'] },
  }
  worldState.entities.door = { id: 'door', kind: 'OBJECT', label: 'Door' }
  worldState.abilitiesByOwner[actorId] = [abilityId]
  return { actorId, abilityId, actionId, targets: ['spider'], cursor, eventId: 'test', worldState }
}

describe('world casting through the public engine', () => {
  it.each(abilityModules.map((m) => m.manifest.id))(
    '%s rejects an invented action without effects',
    async (id) => {
      const input = context(id, 'undeclared-action')
      expect(await engine.plan(input)).toMatchObject({ status: 'FORBIDDEN', projectedEffects: [] })
      expect((await engine.execute(input)).allowed).toBe(false)
    },
  )

  it('distinguishes confirmed membership, a broken vow and an incompatible entity', async () => {
    const input = context('chain-jail', 'bind')
    expect((await engine.execute(input)).events?.[0]?.type).toBe('EFFECT_CREATED')
    input.worldState.entities.spider.metadata = { affiliationIds: [] }
    expect((await engine.execute(input)).allowed).toBe(false)
    input.targets = ['door']
    expect((await engine.validate(input)).violatedRules).toContain('target-kind')
    expect((await engine.execute(input)).events).toBeUndefined()
  })

  it('Blinky treats a wound without absorbing the person', async () => {
    const input = context('blinky', 'absorb')
    expect((await engine.execute(input)).allowed).toBe(false)
    expect((await engine.execute({ ...input, targets: ['door'] })).allowed).toBe(true)
    const treatment = await engine.execute({ ...input, actionId: 'medical-use' })
    expect(treatment.allowed).toBe(true)
    expect(treatment.events?.[0]?.type).toBe('EFFECT_CREATED')
  })

  it('cannot steal a technique by skipping the interview', async () => {
    const input = context('skill-hunter', 'steal')
    input.worldState.abilitiesByOwner.spider = ['bungee-gum']
    const parameters = { targetAbilityId: 'bungee-gum', elapsedMinutes: 12 }
    expect((await engine.execute({ ...input, parameters })).allowed).toBe(false)
  })

  it('requires all four steps in less than one hour', async () => {
    const input = context('skill-hunter', 'steal')
    input.worldState.abilitiesByOwner.spider = ['bungee-gum']
    const completedSteps = ['see-ability', 'ask-about-ability', 'hear-answer', 'palm-contact']
    const steal = (elapsedMinutes: number) =>
      engine.execute({
        ...input,
        parameters: { targetAbilityId: 'bungee-gum', completedSteps, elapsedMinutes },
      })
    expect((await steal(-1)).allowed).toBe(false)
    expect((await steal(60)).allowed).toBe(false)
    expect((await steal(59)).allowed).toBe(true)
  })

  it('steals only a power still owned by the named victim', async () => {
    const input = context('steal-chain', 'steal')
    const parameters = { targetAbilityId: 'bungee-gum' }
    expect((await engine.execute({ ...input, parameters })).allowed).toBe(false)
    input.worldState.abilitiesByOwner.spider = ['bungee-gum']
    expect((await engine.execute({ ...input, parameters })).allowed).toBe(true)
    const other = { ...parameters, victimId: 'other' }
    expect((await engine.execute({ ...input, parameters: other })).allowed).toBe(false)
  })

  it('keeps the stolen power out of the original owner’s catalogue until released', async () => {
    const input = context('steal-chain', 'steal')
    const base = input.worldState
    base.entities.spider.metadata = { mentalState: 'ACTIVE' }
    base.abilitiesByOwner.spider = ['bungee-gum', 'texture-surprise']
    const branches = new InMemoryBranchEngine()
    branches.createBranch({ id: 'test', name: 'test', rulePolicy: 'STRICT_CANON', baseState: base })
    const runtime = new NenRuntime(
      { loadWorldState: async () => base, resolveCharacterId: async () => null },
      [{ id: 'bungee-gum', name: 'Bungee Gum', ownerId: 'spider' }],
      [...abilityModules],
    )
    const request = { actorId: 'spider', interaction: 'attach', targets: ['door'], eventId: 'test' }
    expect((await runtime.executeInState('bungee-gum', request, base)).allowed).toBe(true)
    const theft = await engine.execute({ ...input, parameters: { targetAbilityId: 'bungee-gum' } })
    const state = branches.append('test', theft.events ?? []).state
    expect((await runtime.executeInState('bungee-gum', request, state)).allowed).toBe(false)
    const parameters = { targetAbilityId: 'texture-surprise' }
    for (const actionId of ['steal', undefined]) {
      const second = await engine.execute({ ...input, actionId, worldState: state, parameters })
      expect(second.allowed).toBe(false)
    }
  })

  it('never applies an unverified vision', async () => {
    const input = context('parallel-future', 'open-window')
    expect((await engine.plan(input)).status).toBe('UNKNOWN')
    expect((await engine.execute(input)).allowed).toBe(false)
    expect((await engine.execute({ ...input, parameters: { zetsu: true } })).allowed).toBe(false)
    const result = await engine.execute({ ...input, parameters: { zetsu: true, eyesClosed: true } })
    expect(result.allowed).toBe(true)
  })
})

describe('active constraints and surveillance', () => {
  it('prevents a bound actor from casting until released', async () => {
    const input = context('bungee-gum', 'attach')
    input.worldState.effects.chain = {
      id: 'chain',
      abilityId: 'chain-jail',
      kind: 'CONSTRAINT',
      state: 'ACTIVE',
      startedAt: cursor,
      source: { id: 'kurapika', kind: 'CHARACTER' },
      targets: [{ id: input.actorId, kind: 'CHARACTER' }],
      attributes: { suppressesNen: true },
    }
    expect((await engine.execute(input)).allowed).toBe(false)
    input.worldState.effects.chain.state = 'ENDED'
    expect((await engine.execute(input)).allowed).toBe(true)
  })
  it('requires touch and never invents a function for the third owl', async () => {
    const input = context('secret-window', 'deploy-shoulder')
    expect((await engine.execute(input)).allowed).toBe(false)
    expect((await engine.execute({ ...input, parameters: { touched: true } })).allowed).toBe(true)
    expect((await engine.execute({ ...input, actionId: 'deploy-random' })).allowed).toBe(false)
  })
  it('replays only known observations of a deployed owl', async () => {
    const input = { ...context('secret-window', 'deploy-wandering'), targets: [] }
    const owlId = 'secret-window-owl'
    const replay = () =>
      engine.execute({
        ...input,
        actionId: 'replay',
        parameters: { owlId, recordedFactIds: ['fiction'] },
      })
    expect((await replay()).allowed).toBe(false)
    const result = await engine.execute(input)
    for (const event of result.events ?? [])
      if (event.type === 'EFFECT_CREATED')
        input.worldState.effects[event.payload.effect.id] = event.payload.effect
    expect((await engine.execute(input)).allowed).toBe(false)
    expect((await replay()).allowed).toBe(false)
    input.worldState.knowledgeByObserver[owlId] = {
      seen: { factId: 'seen', state: 'KNOWN', acquiredAt: cursor },
    }
    const events = (await replay()).events
    expect(events).toHaveLength(1)
    expect(events?.[0]).toMatchObject({
      type: 'KNOWLEDGE_GRANTED',
      payload: { record: { factId: 'seen' } },
    })
  })
  it('limits Padaille to documented forms of the right hand', async () => {
    const input = { ...context('padaille-weapon-transformation', 'transform'), targets: [] }
    for (const parameters of [{ tool: 'sword' }, { tool: 'axe', limb: 'left-hand' }])
      expect((await engine.execute({ ...input, parameters })).allowed).toBe(false)
  })
})

describe('Laplace Devil — ch. 418 and 419', () => {
  async function vision() {
    const input = {
      ...context('parallel-future', 'open-window'),
      targets: [],
      parameters: { zetsu: true, eyesClosed: true },
    }
    const result = await engine.execute(input)
    const event = result.events?.find((e) => e.type === 'EFFECT_CREATED')
    if (!event || event.type !== 'EFFECT_CREATED') throw Error('Missing vision')
    const effect = event.payload.effect
    input.worldState.effects[effect.id] = effect
    input.worldState.entities.room = { id: 'room', kind: 'LOCATION', label: 'Room' }
    return {
      input,
      effect,
      run: (actionId: string, extra: Record<string, unknown> = {}) =>
        engine.execute({
          ...input,
          actionId,
          parameters: { effectId: effect.id, zetsu: true, distanceMeters: 36, ...extra },
        }),
    }
  }
  it('cannot stack, overrun or reuse the ended field', async () => {
    const { input, run, effect } = await vision()
    expect((await engine.execute(input)).allowed).toBe(false)
    expect((await run('hold', { secondsElapsed: 1 })).allowed).toBe(true)
    for (const extra of [{ zetsu: false }, { distanceMeters: 36.1 }, { distanceMeters: -1 }])
      expect((await run('act-on-the-prediction', extra)).allowed).toBe(false)
    expect((await run('conclude')).events?.[0]).toMatchObject({ payload: { state: 'ENDED' } })
    effect.state = 'ENDED'
    expect((await run('hold', { secondsElapsed: 1 })).allowed).toBe(false)
  })
  it('allows only free objects, without harm, during divergence', async () => {
    const { run } = await vision()
    const move = (extra: Record<string, unknown>) =>
      run('move-free-object', {
        objectId: 'door',
        locationId: 'room',
        objectHeld: false,
        harmsOthers: false,
        ...extra,
      })
    for (const extra of [
      { objectHeld: true },
      { harmsOthers: true },
      { objectId: 'spider' },
      { locationId: 'spider' },
    ])
      expect((await move(extra)).allowed).toBe(false)
    expect((await move({})).events?.[0]).toMatchObject({
      type: 'ENTITY_MOVED',
      payload: { presence: { entity: { id: 'door' } } },
    })
  })
})
