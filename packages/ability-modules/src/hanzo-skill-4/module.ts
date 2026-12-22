import {
  effectIsLive,
  condition,
  buildManifest,
  canUseNen,
  defineAbility,
  effect,
  isConscious,
  moveEntity,
  param,
  requiresParameter,
  self,
  setEffectState,
  shown,
  spawnNenEntity,
  transferConsciousness,
} from '@black-whale/ability-sdk'

const doubleId = (actorId: string): string => `${actorId}-astral-double`

/**
 * Hanzo — Skill 4 (astral double)
 *
 * The simple case of a consciousness outside its body, and the tutorial the
 * identity engine needs before Grimmel: one mind, two vessels, and a body left
 * asleep that anybody can wake by speaking to it or touching it.
 */
const projection = effectIsLive('effectId', 'Le double est projeté')
const returnToBody: import('@black-whale/ability-sdk').EffectBuilder = (ctx) => {
  const sleep = ctx.worldState?.effects[param(ctx, 'effectId') ?? '']
  const body = sleep?.targets[0]
  const consciousnessId = sleep?.attributes.consciousnessId
  if (!body || body.kind !== 'BODY' || typeof consciousnessId !== 'string') return []
  return transferConsciousness()({
    ...ctx,
    targets: [body.id],
    targetRefs: [body],
    parameters: { consciousnessId, fromBodyId: doubleId(ctx.actorId) },
  })
}

export const hanzoSkill4 = defineAbility({
  id: 'hanzo-skill-4',
  name: 'Hanzo Skill 4',
  owner: 'hanzo',
  category: 'specialist',

  site: {
    kind: 'projection',
    instruction:
      'Send the double out of a section and it passes through anything; touching the sleeping body it left behind pulls it straight back.',
    rule: 'Hanzo controls a double that can pass through walls and restrain someone. Disturbing his sleeping body ends the projection.',
    cost: 'Motionless unconscious body',
    color: '#8bd1cf',
    action: 'Project the double',
  },

  arena: {
    effect: 'enhance',
    cost: 12,
    persistent: true,
    condition: 'body-asleep-and-still',
    risk: 'body-left-defenceless',
    mechanic: 'projection',
  },

  conditions: [canUseNen(), isConscious()],

  targets: [self()],

  actions: {
    project: {
      label: 'Projeter le double',
      evidence: shown({
        kind: 'chapter',
        chapter: 372,
        label: 'ch. 372 — le double veille pendant que le corps dort',
      }),
      conditions: [
        requiresParameter('consciousnessId', 'La conscience projetée est identifiée'),
        requiresParameter('fromBodyId', 'Le corps laissé derrière est identifié'),
        condition('mind-in-body', 'La conscience occupe encore le corps', (ctx) => {
          const mind = param(ctx, 'consciousnessId')
          const body = param(ctx, 'fromBodyId')
          if (!mind || !body || !ctx.worldState) return 'UNKNOWN'
          return ctx.worldState.entities[mind]?.kind === 'CONSCIOUSNESS' &&
            ctx.worldState.entities[body]?.kind === 'BODY' &&
            ctx.worldState.consciousnessByBody[body] === mind
            ? 'MET'
            : 'UNMET'
        }),
        condition('own-body', 'Le corps est celui de Hanzo', (ctx) =>
          ctx.worldState?.entities[param(ctx, 'fromBodyId') ?? '']?.originalCharacterId ===
          ctx.actorId
            ? 'MET'
            : 'UNMET',
        ),
      ],
      effects: [
        spawnNenEntity({
          id: (ctx) => doubleId(ctx.actorId),
          kind: 'AURA_ENTITY',
          label: 'Double astral',
          reuseExisting: true,
          metadata: (ctx) => ({ ownerId: ctx.actorId, passesThroughMatter: true }),
        }),
        // The double is the vessel; the body stays behind, asleep.
        (ctx) =>
          transferConsciousness()({
            ...ctx,
            targets: [doubleId(ctx.actorId)],
            targetRefs: [{ id: doubleId(ctx.actorId), kind: 'AURA_ENTITY' }],
          }),
        effect({
          kind: 'CONSTRAINT',
          discriminator: 'sleeping-body',
          targets: (ctx) => [{ id: param(ctx, 'fromBodyId') ?? ctx.actorId, kind: 'BODY' }],
          attributes: (ctx) => ({
            consciousnessId: param(ctx, 'consciousnessId'),
            mentalState: 'SLEEPING',
            rules: [
              'Parler au corps ou le toucher interrompt la projection.',
              'Le double peut saisir une personne sans déplacer le corps endormi.',
            ],
          }),
        }),
      ],
      cost: { label: 'Le corps reste sans défense pendant la projection', unit: 'vulnérabilité' },
    },

    'pass-through-matter': {
      label: 'Traverser une cloison',
      // The double's whole tactical value: a guard who can look through the
      // walls of the room he is guarding.
      evidence: shown({
        kind: 'chapter',
        chapter: 372,
        label: 'ch. 372 — le double passe là où le corps ne peut pas',
      }),
      conditions: [projection, requiresParameter('locationId', 'Une pièce est traversée')],
      effects: [
        moveEntity({
          entity: (ctx) => ({ id: doubleId(ctx.actorId), kind: 'AURA_ENTITY' }),
          certainty: 'CONFIRMED',
        }),
      ],
    },

    'interrupt-by-contact': {
      label: 'Être interrompu (parole ou contact)',
      evidence: shown({
        kind: 'chapter',
        chapter: 372,
        label: 'ch. 372 — parler au corps ou le toucher rompt la projection',
      }),
      conditions: [projection],
      effects: [
        returnToBody,
        setEffectState({ state: 'ENDED', attributes: { reason: 'body-disturbed' } }),
      ],
    },

    'act-physically': {
      label: 'Agir physiquement avec le double',
      conditions: [projection],
      effects: [
        effect({
          kind: 'CONSTRAINT',
          discriminator: 'double-contact',
          targets: (ctx) => [{ id: doubleId(ctx.actorId), kind: 'AURA_ENTITY' }],
          attributes: { physicalContact: true, bodyMoves: false },
        }),
      ],
      evidence: shown({
        kind: 'chapter',
        chapter: 372,
        label: 'ch. 372 — le double maîtrise Tuffdy dans sa cellule',
      }),
    },

    recall: {
      label: 'Rappeler le double',
      evidence: shown({
        kind: 'chapter',
        chapter: 375,
        label: 'ch. 375 — le retour dans le corps',
      }),
      conditions: [projection],
      effects: [returnToBody, setEffectState({ state: 'ENDED' })],
    },
  },

  ui: { componentKey: 'AstralDoubleView' },

  interactionManifest: buildManifest('hanzo-skill-4', {
    inputMode: 'CLICK',
    allowedTargets: ['CHARACTER', 'BODY', 'AURA'],
    overlays: ['AURA'],
    entryActions: ['project'],
    requiredState: ['isConscious', 'canUseNen'],
    perspectiveTransition: {
      canChangeBody: true,
      canChangeConsciousness: false,
      canFollowAura: true,
    },
    customComponent: 'AstralDoubleView',
  }),
})
