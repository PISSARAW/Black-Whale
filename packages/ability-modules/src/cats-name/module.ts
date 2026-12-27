import {
  condition,
  bodyStateOf,
  bodyState,
  buildManifest,
  canUseNen,
  curse,
  defineAbility,
  effectIsLive,
  masked,
  param,
  postMortem,
  requiresParameter,
  self,
  setEffectState,
  shown,
} from '@black-whale/ability-sdk'

/**
 * Cat's Name — Camilla Hui Guo Rou
 *
 * The only mechanical resurrection in the catalogue, and the best simulation
 * demo the engine has: ask "what happens if X kills Camilla?" and the answer is
 * that X dies and Camilla comes back. The curse is masked, so the "Why?" panel
 * warns about it in the omniscient view and says nothing in a naive one — which
 * is precisely the trap Musse walked into in chapter 373.
 */
export const catsName = defineAbility({
  id: 'cats-name',
  name: "Cat's Name",
  owner: 'prince-camilla',
  category: 'specialist',

  site: {
    kind: 'resurrection',
    instruction:
      'Click the direct killer to simulate Camilla’s death; the post-mortem cat crushes that culprit, absorbs life and restores the page.',
    rule: 'Only direct death activates the counterattack; nonlethal harm or refusal to kill bypasses the ability.',
    cost: 'Camilla’s death · identifiable direct killer',
    color: '#ff8fab',
    action: 'Choose the direct killer',
  },

  arena: {
    effect: 'restore',
    cost: 100,
    persistent: false,
    condition: 'death-by-attacker',
    risk: 'must-die-first',
    mechanic: 'post-mortem',
  },

  conditions: [canUseNen({ automaticTrigger: 'trigger' })],

  targets: [self()],

  actions: {
    arm: {
      label: 'Armer la contre-attaque',
      evidence: shown({
        kind: 'chapter',
        chapter: 373,
        label: 'ch. 373 — la contre-attaque déjà en place, invisible',
      }),
      gyo: 'la malédiction dormante posée sur Camilla elle-même',
      effects: [
        // Permanent, dormant, invisible, and it must survive its own owner's
        // death — otherwise the post-mortem invariant would end it exactly when
        // it is supposed to fire.
        masked(
          postMortem(
            curse({
              trigger: 'owner-killed',
              rules: [
                'Ne se déclenche que si Camilla est tuée par un agresseur.',
                'Tue le meurtrier et absorbe sa vie.',
                'Ressuscite Camilla.',
                'Inutile contre quelqu’un qui refuse de la tuer.',
              ],
              attributes: { permanent: true },
            }),
          ),
        ),
      ],
    },

    trigger: {
      label: 'Un agresseur tue Camilla',
      evidence: shown({
        kind: 'chapter',
        chapter: 373,
        label: 'ch. 373 — le meurtrier meurt, Camilla revient',
      }),
      conditions: [
        effectIsLive('effectId', 'La contre-attaque est armée'),
        requiresParameter('killerId', 'Le meurtrier est identifié'),
        condition('direct-kill', 'Le porteur est mort et son meurtrier est vivant', (ctx) => {
          const body = ctx.worldState?.entities[param(ctx, 'bodyId') ?? '']
          const killer = param(ctx, 'killerId')
          if (!body || !killer) return 'UNKNOWN'
          if (body.kind !== 'BODY' || body.originalCharacterId !== ctx.actorId) return 'UNMET'
          if (bodyStateOf(ctx, body.id) !== 'DEAD' || killer === body.id) return 'UNMET'
          return counterStatus(ctx, killer)
        }),
      ],
      effects: [
        setEffectState({ state: 'TRIGGERED' }),
        bodyState({ bodyId: (ctx) => param(ctx, 'killerId'), state: 'DEAD' }),
        // The resurrection, as a body-state transition like any other.
        bodyState({
          bodyId: (ctx) => param(ctx, 'bodyId'),
          state: 'ALIVE',
        }),
      ],
      cost: { label: 'La vie du meurtrier', unit: 'vie' },
      hint: 'Avertissement affiché en mode omniscient uniquement',
    },

    'refuse-to-kill-her': {
      label: 'Refuser de la tuer',
      // The canonical counter, and the reason the ability is a trap rather than
      // an armour: whoever declines to kill her takes nothing.
      evidence: shown({
        kind: 'chapter',
        chapter: 416,
        label: 'ch. 416 — Benjamin évite de tuer Camilla directement',
      }),
      conditions: [effectIsLive()],
      effects: [setEffectState({ state: 'DORMANT', attributes: { defused: true } })],
    },

    'trigger-on-natural-death': {
      label: 'Se déclencher sans meurtrier',
      refusal: 'La contre-attaque veut un agresseur : sans meurtrier, rien ne part',
      evidence: shown({
        kind: 'chapter',
        chapter: 373,
        label: 'ch. 373 — la condition énoncée avec la capacité',
      }),
    },
  },

  ui: { componentKey: 'CatsNameWarning' },

  interactionManifest: buildManifest('cats-name', {
    inputMode: 'CUSTOM',
    allowedTargets: ['CHARACTER', 'BODY', 'LOCATION'],
    overlays: ['AURA'],
    entryActions: ['arm'],
    requiredState: ['canUseNen'],
    customComponent: 'CatsNameWarning',
  }),
})

function counterStatus(ctx: import('@black-whale/nen-engine').AbilityContext, killer: string) {
  const curse = ctx.worldState?.effects[param(ctx, 'effectId') ?? '']
  if (curse?.state !== 'DORMANT' || curse.attributes.trigger !== 'owner-killed') return 'UNMET'
  return ['ALIVE', 'INJURED'].includes(ctx.worldState?.bodyStates[killer] ?? '') ? 'MET' : 'UNMET'
}
