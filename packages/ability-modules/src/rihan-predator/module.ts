import {
  condition,
  effectAttribute,
  setEffectState,
  requiresTarget,
  attributeCounter,
  buildManifest,
  canUseNen,
  defineAbility,
  effect,
  effectAttributeAtLeast,
  effectIsLive,
  isConscious,
  knowledgeGrant,
  numberParam,
  param,
  person,
  shown,
  spawnNenEntity,
} from '@black-whale/ability-sdk'

/** Canon: a success seals Rihan's own Nen for two days. */
const SEAL_HOURS = 48
/** Analysis is complete at a hundred percent, and not before. */
const COMPLETE = 100

const independent = condition(
  'independent',
  'Déduction personnelle sur une capacité inconnue',
  (ctx) => {
    const id = param(ctx, 'targetAbilityId')
    if (!id || !ctx.worldState) return 'UNKNOWN'
    const known = ctx.worldState.knowledgeByObserver[ctx.actorId] ?? {}
    if (known['mechanics:' + id]?.state === 'KNOWN' || ctx.parameters?.informed === true)
      return 'UNMET'
    return ctx.worldState.abilitiesByOwner[ctx.actorId]?.includes(id) ? 'UNMET' : 'MET'
  },
)
const sameAnalysis = [
  effectIsLive('effectId', 'Une analyse est en cours'),
  independent,
  condition('same-prey', 'Même capacité et même porteur', (ctx) => {
    const id = param(ctx, 'targetAbilityId')
    const owner = effectAttribute(ctx, 'subjectId')
    return !!id &&
      typeof owner === 'string' &&
      ctx.targets.length === 1 &&
      ctx.targets[0] === owner &&
      effectAttribute(ctx, 'targetAbilityId') === id &&
      ctx.worldState?.effects[param(ctx, 'effectId') ?? '']?.state === 'ACTIVE'
      ? 'MET'
      : 'UNMET'
  }),
]
const prey = condition('manifestation', 'Manifestation active de la capacité étudiée', (ctx) => {
  const e = ctx.worldState?.effects[param(ctx, 'preyEffectId') ?? '']
  if (!e) return 'UNKNOWN'
  return e.source.id === ctx.targets[0] &&
    e.abilityId === param(ctx, 'targetAbilityId') &&
    e.state === 'ACTIVE'
    ? 'MET'
    : 'UNMET'
})

export const rihanPredator = defineAbility({
  id: 'rihan-predator',
  name: 'Predator',
  owner: 'rihan',
  category: 'conjurer',

  site: {
    kind: 'predator',
    instruction:
      'Study one manifestation independently. Consuming it seals your own Nen for forty-eight hours.',
    rule: 'Predator becomes stronger and more specialized as Rihan correctly deduces an enemy ability’s conditions.',
    cost: 'Accurate analysis · ineffective with prior knowledge',
    color: '#7bb66c',
    action: 'Begin analyzing a target',
  },

  arena: {
    effect: 'enhance',
    cost: 100,
    persistent: false,
    condition: 'three-correct-readings',
    risk: 'forty-eight-hour-zetsu',
    mechanic: 'analysis',
  },

  conditions: [canUseNen({ automaticTrigger: 'finish-seal' }), isConscious()],

  targets: [person()],

  cost: {
    label: 'Nen scellé après un succès',
    amount: SEAL_HOURS,
    unit: 'heures',
  },

  actions: {
    analyse: {
      label: 'Analyser une capacité',
      evidence: shown({
        kind: 'chapter',
        chapter: 381,
        label: 'ch. 381 — l’analyse menée seul, de bout en bout',
      }),
      conditions: [
        requiresTarget('Un porteur est désigné'),
        independent,
        condition('observed', 'La cible présente cette capacité', (ctx) => {
          const id = param(ctx, 'targetAbilityId'),
            owner = ctx.targets[0]
          if (!id || !owner || !ctx.worldState) return 'UNKNOWN'
          if (owner === ctx.actorId || ctx.targets.length !== 1) return 'UNMET'
          return ctx.worldState.abilitiesByOwner[owner]?.includes(id) ||
            Object.values(ctx.worldState.effects).some(
              (e) => e.source.id === owner && e.abilityId === id && e.state === 'ACTIVE',
            )
            ? 'MET'
            : 'UNMET'
        }),
      ],
      effects: [
        effect({
          kind: 'CUSTOM',
          discriminator: 'analysis',
          attributes: (ctx) => ({
            targetAbilityId: param(ctx, 'targetAbilityId'),
            subjectId: ctx.targets[0],
            progress: 0,
            rules: [
              'L’analyse doit être menée seul.',
              'Toute information fournie par autrui rend l’analyse inopérante.',
            ],
          }),
        }),
        knowledgeGrant({
          factId: (ctx) => `ability-analysis:${param(ctx, 'targetAbilityId') ?? 'unknown'}`,
          state: 'KNOWN',
        }),
      ],
    },

    observe: {
      label: 'Poursuivre l’analyse',
      evidence: shown({
        kind: 'chapter',
        chapter: 381,
        label: 'ch. 381 — l’analyse avance avec le temps passé sur la cible',
      }),
      conditions: sameAnalysis,
      effects: [
        attributeCounter({
          increments: { progress: 10 },
        }),
      ],
    },

    devour: {
      label: 'Lâcher la contre-mesure',
      evidence: shown({
        kind: 'chapter',
        chapter: 381,
        label: 'ch. 381 — la contre-mesure lâchée sur la capacité étudiée',
      }),
      conditions: [
        ...sameAnalysis,
        prey,
        effectAttributeAtLeast({
          key: 'progress',
          threshold: COMPLETE,
          label: 'L’analyse est complète',
        }),
      ],
      effects: [
        spawnNenEntity({
          id: (ctx) => `predator-${ctx.eventId}-${ctx.actorId}`,
          kind: 'CONSTRUCT',
          label: 'Créature contre-mesure',
          metadata: (ctx) => ({ preyAbilityId: param(ctx, 'targetAbilityId') }),
        }),
        setEffectState({ state: 'ENDED', effectId: (ctx) => param(ctx, 'preyEffectId') }),
        setEffectState({ state: 'ENDED' }),
        effect({
          kind: 'CONSTRAINT',
          discriminator: 'seal',
          targets: (ctx) => [{ id: ctx.actorId, kind: 'CHARACTER' }],
          attributes: { sealHours: SEAL_HOURS, suppressesNen: true },
        }),
      ],
    },
    'finish-seal': {
      label: 'Constater la fin des 48 heures',
      evidence: shown({
        kind: 'chapter',
        chapter: 381,
        label: 'ch. 381 — quarante-huit heures sans Nen',
      }),
      conditions: [
        effectIsLive(),
        condition('expired', 'Les 48 heures de scellement sont écoulées', (ctx) =>
          effectAttribute(ctx, 'sealHours') === SEAL_HOURS &&
          (numberParam(ctx, 'elapsedHours') ?? 0) >= SEAL_HOURS
            ? 'MET'
            : 'UNMET',
        ),
      ],
      effects: [setEffectState({ state: 'ENDED' })],
    },

    'analyse-with-help': {
      label: 'Analyser avec l’aide d’un tiers',
      refusal:
        'Une information fournie par autrui rend l’analyse inopérante : la solitude est la condition',
      evidence: shown({
        kind: 'chapter',
        chapter: 381,
        label: 'ch. 381 — la contrainte énoncée avec la capacité',
      }),
    },

    'act-during-the-seal': {
      label: 'Utiliser son Nen pendant le scellement',
      refusal: 'Le succès coûte quarante-huit heures sans Nen : rien ne se lance pendant',
      evidence: shown({ kind: 'chapter', chapter: 381, label: 'ch. 381 — le prix du succès' }),
    },
  },

  ui: { componentKey: 'PredatorAnalysisGauge' },

  interactionManifest: buildManifest('rihan-predator', {
    inputMode: 'SEQUENCE',
    allowedTargets: ['CHARACTER', 'AURA'],
    overlays: ['AURA', 'RANGE'],
    entryActions: ['analyse'],
    requiredState: ['isConscious', 'canUseNen'],
    customComponent: 'PredatorAnalysisGauge',
  }),
})
