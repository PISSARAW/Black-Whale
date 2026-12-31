import { describe, expect, it } from 'vitest'
import type { AbilityContext } from '@black-whale/nen-engine'
import {
  createEmptyWorld,
  type EffectInstance,
  type ProposedWorldEvent,
  type StoryCursor,
  type WorldState,
} from '@black-whale/canon-engine'
import {
  attach,
  canUseNen,
  combine,
  defineAbility,
  elasticConnection,
  isAlive,
  isConscious,
  knowledgeGrant,
  masked,
  maxDistance,
  postMortem,
  teleport,
  transferConsciousness,
  wheelEntry,
} from '../src/index.js'

const CURSOR: StoryCursor = {
  branchId: 'canon',
  eventId: 'event-1',
  chapterNumber: 401,
  localSequence: 1,
  ordinal: 1,
}

function world(mutate: (state: WorldState) => void = () => {}): WorldState {
  const state = createEmptyWorld(CURSOR)
  state.entities['hisoka'] = { id: 'hisoka', kind: 'CHARACTER', label: 'Hisoka' }
  mutate(state)
  return state
}

/** Narrow an EFFECT_CREATED event down to the effect it carries. */
function effectOf(event: ProposedWorldEvent | undefined): EffectInstance {
  if (!event || event.type !== 'EFFECT_CREATED') throw new Error('Expected an EFFECT_CREATED event')
  return event.payload.effect
}

function context(overrides: Partial<AbilityContext> = {}): AbilityContext {
  return {
    abilityId: 'bungee-gum',
    actorId: 'hisoka',
    targets: ['door-3101'],
    eventId: 'event-1',
    cursor: CURSOR,
    worldState: world(),
    ...overrides,
  }
}

describe('condition builders', () => {
  it('reports UNKNOWN rather than guessing when there is no world state', () => {
    const ctx = context({ worldState: undefined })
    expect(canUseNen()(ctx).status).toBe('UNKNOWN')
    expect(isConscious()(ctx).status).toBe('UNKNOWN')
    expect(isAlive()(ctx).status).toBe('UNKNOWN')
  })

  it('requires the actor to actually own the ability', () => {
    expect(canUseNen()(context()).status).toBe('UNMET')

    const owned = world((state) => {
      state.abilitiesByOwner['hisoka'] = ['bungee-gum']
    })
    expect(canUseNen()(context({ worldState: owned })).status).toBe('MET')
  })

  it('distinguishes an unknown mental state from an inactive one', () => {
    const unknown = world()
    expect(isConscious()(context({ worldState: unknown })).status).toBe('UNKNOWN')

    const unconscious = world((state) => {
      state.entities['hisoka']!.metadata = { mentalState: 'UNCONSCIOUS' }
    })
    expect(isConscious()(context({ worldState: unconscious })).status).toBe('UNMET')

    const active = world((state) => {
      state.entities['hisoka']!.metadata = { mentalState: 'ACTIVE' }
    })
    expect(isConscious()(context({ worldState: active })).status).toBe('MET')
  })

  it('treats an injured body as still able to act', () => {
    const injured = world((state) => {
      state.bodyStates['hisoka'] = 'INJURED'
    })
    expect(isAlive()(context({ worldState: injured })).status).toBe('MET')

    const dead = world((state) => {
      state.bodyStates['hisoka'] = 'DEAD'
    })
    expect(isAlive()(context({ worldState: dead })).status).toBe('UNMET')
  })

  it('leaves distance unknown when it was never measured', () => {
    expect(maxDistance(10)(context()).status).toBe('UNKNOWN')
    expect(maxDistance(10)(context({ parameters: { distanceMeters: 4 } })).status).toBe('MET')
    expect(maxDistance(10)(context({ parameters: { distanceMeters: 40 } })).status).toBe('UNMET')
  })
})

describe('effect builders', () => {
  it('keeps the order and complete output of every combined effect', () => {
    const ctx = context()
    const first = elasticConnection()
    const second = knowledgeGrant({ factId: 'location', state: 'BELIEVED', confidence: 0.7 })
    const pair = combine(first, second)
    expect(combine()(ctx)).toEqual([])
    expect(combine(first)(ctx)).toEqual(first(ctx))
    expect(pair(ctx)).toEqual([...first(ctx), ...second(ctx)])
    expect(combine(pair, first, second)(ctx)).toEqual([...pair(ctx), ...first(ctx), ...second(ctx)])
  })

  it('anchors an elastic connection to both ends', () => {
    const [event] = elasticConnection()(context())
    const effect = effectOf(event)

    expect(effect.kind).toBe('ELASTIC_BINDING')
    expect(effect.attributes).toEqual({ retractable: true, adhesive: true })
    expect(effect.source.id).toBe('hisoka')
    expect(effect.targets[0].id).toBe('door-3101')
    expect(effect.anchors).toHaveLength(2)
  })

  it('derives a deterministic effect id, so a replay does not duplicate it', () => {
    const first = elasticConnection()(context())
    const second = elasticConnection()(context())
    expect(effectOf(first[0]).id).toBe(effectOf(second[0]).id)
  })

  it('emits nothing when a transfer has no destination body', () => {
    expect(transferConsciousness()(context({ targets: [] }))).toEqual([])
  })

  it('moves a consciousness to the first target', () => {
    const [event] = transferConsciousness()(
      context({ parameters: { consciousnessId: 'mind-hisoka', fromBodyId: 'body-hisoka' } }),
    )
    expect(event).toMatchObject({
      type: 'CONSCIOUSNESS_TRANSFERRED',
      payload: { consciousnessId: 'mind-hisoka', fromBodyId: 'body-hisoka', toBodyId: 'door-3101' },
    })
  })

  it('emits nothing for a teleport with no destination', () => {
    expect(teleport()(context())).toEqual([])
  })

  it('moves an entity when a location is supplied', () => {
    const [event] = teleport()(context({ parameters: { locationId: 'tier-4' } }))
    expect(event).toMatchObject({
      type: 'ENTITY_MOVED',
      payload: { presence: { locationId: 'tier-4', certainty: 'CONFIRMED' } },
    })
  })
})

describe('defineAbility', () => {
  const ability = defineAbility({
    id: 'bungee-gum',
    owner: 'hisoka',
    conditions: [canUseNen()],
    interactions: [attach()],
    effects: [elasticConnection()],
    actionWheel: [wheelEntry({ id: 'attach', label: 'Attach', abilityId: 'bungee-gum' })],
  })

  const owned = () =>
    context({
      worldState: world((state) => {
        state.abilitiesByOwner['hisoka'] = ['bungee-gum']
      }),
    })

  it('locks the plan when a condition is unmet', () => {
    const plan = ability.plan(context())
    expect(plan.status).toBe('LOCKED')
  })

  it('reports UNKNOWN rather than LOCKED when a condition cannot be evaluated', () => {
    expect(ability.plan(context({ worldState: undefined })).status).toBe('UNKNOWN')
  })

  it('unlocks the plan once every condition is met', () => {
    expect(ability.plan(owned()).status).toBe('AVAILABLE')
  })

  it('refuses to execute a locked ability and names the violated rule', () => {
    const result = ability.execute(context())
    expect(result.allowed).toBe(false)
    expect(ability.validateActivation(context()).violatedRules).toEqual(['can-use-nen'])
  })

  it('emits its effects once allowed', () => {
    const result = ability.execute(owned())
    expect(result.allowed).toBe(true)
    expect(result.events?.[0]?.type).toBe('EFFECT_CREATED')
    expect(result.generatedEvents).toHaveLength(1)
  })

  it('projects the effects it would emit instead of numbering them', () => {
    const [projected, ...rest] = ability.plan(owned()).projectedEffects
    expect(rest).toHaveLength(0)
    expect(projected).toMatchObject({
      event: 'EFFECT_CREATED',
      kind: 'ELASTIC_BINDING',
      state: 'ACTIVE',
      abilityId: 'bungee-gum',
      targets: ['door-3101'],
    })
  })

  it('carries In and post-mortem into the projection', () => {
    const concealed = defineAbility({
      id: 'bungee-gum',
      owner: 'hisoka',
      effects: [masked(postMortem(elasticConnection()))],
    })
    expect(concealed.plan(owned()).projectedEffects[0]).toMatchObject({
      masked: true,
      postMortem: true,
    })
  })

  it('projects an ability that grants knowledge rather than creating an aura effect', () => {
    const dowsing = defineAbility({
      id: 'dowsing-chain',
      owner: 'kurapika',
      effects: [knowledgeGrant({ factId: 'position:kortopi', state: 'KNOWN' })],
    })
    const [projected] = dowsing.plan(context({ abilityId: 'dowsing-chain' })).projectedEffects
    expect(projected).toMatchObject({ event: 'KNOWLEDGE_GRANTED', targets: ['hisoka'] })
    expect(projected?.kind).toBeUndefined()
  })

  it('omits an effect it cannot project rather than inventing one', () => {
    const unprojectable = defineAbility({
      id: 'bungee-gum',
      owner: 'hisoka',
      effects: [
        () => {
          throw new Error('needs a parameter the caller has not supplied')
        },
      ],
    })
    expect(unprojectable.plan(owned()).projectedEffects).toEqual([])
  })

  it('explains an action it does not know about', () => {
    expect(ability.explainAction('detach', context())).toMatchObject({ available: false })
    expect(ability.explainAction('attach', context())).toMatchObject({ available: true })
  })

  it('falls back to a derived UI component key', () => {
    expect(ability.getUIComponent()).toEqual({ componentKey: 'bungee-gum-ui' })
  })
})
