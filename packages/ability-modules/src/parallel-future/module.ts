import {
  declaredFlag,
  condition,
  isConscious,
  param,
  positiveAmount,
  moveEntity,
  requiresParameter,
  attributeCounter,
  buildManifest,
  canUseNen,
  defineAbility,
  effect,
  effectIsLive,
  inZetsu,
  numberParam,
  self,
  setEffectState,
  shown,
} from '@black-whale/ability-sdk'

/** Canon: the vision always covers the next ten seconds. */
export const PARALLEL_FUTURE_WINDOW_SECONDS = 10

// Ch. 418–419. The radius is measured from activation, never from the
// prince's latest position. Distances are supplied by the scenario in metres.
export const LAPLACE_RADIUS_METRES = 36
const noWindow = condition('single-window', 'Aucune autre vision en cours', (ctx) =>
  Object.values(ctx.worldState?.effects ?? {}).some(
    (e) => e.abilityId === ctx.abilityId && e.source.id === ctx.actorId && e.state === 'ACTIVE',
  )
    ? 'UNMET'
    : 'MET',
)
const currentWindow = [
  effectIsLive('effectId', 'La fenêtre est ouverte'),
  condition('active-window', 'La vision se poursuit', (ctx) => {
    const e = ctx.worldState?.effects[param(ctx, 'effectId') ?? '']
    return e?.state === 'ACTIVE' && e.attributes.windowSeconds === 10 ? 'MET' : 'UNMET'
  }),
]
const insideField = condition('field', 'Dans le rayon de 36 m autour du point de départ', (ctx) => {
  const d = numberParam(ctx, 'distanceMeters')
  if (d === undefined) return 'UNKNOWN'
  return d >= 0 && d <= LAPLACE_RADIUS_METRES ? 'MET' : 'UNMET'
})
const maintain = [...currentWindow, inZetsu(), insideField]

export const parallelFuture = defineAbility({
  id: 'parallel-future',
  name: 'Laplace Devil',
  owner: 'prince-tserriednich',
  category: 'specialist',

  site: {
    kind: 'future',
    instruction:
      'Walk the detached ten-second vision, then return to the activation point and diverge from the predicted afterimage.',
    rule: 'The beast fixes the illusion to a 36-metre field; people outside it at activation are unaffected, and leaving it or releasing Zetsu ends the effect.',
    cost: 'Complete Zetsu · stored aura · ten-second vision',
    color: '#7dd3fc',
    action: 'Activate Laplace Devil',
  },

  arena: {
    effect: 'enhance',
    cost: 20,
    persistent: false,
    condition: 'zetsu-and-eyes-closed',
    risk: 'defenceless-preview',
    mechanic: 'forecast',
  },

  conditions: [canUseNen(), isConscious()],

  targets: [self()],

  actions: {
    'open-window': {
      label: 'Ouvrir la fenêtre de 10 secondes',
      evidence: shown({
        kind: 'chapter',
        chapter: 387,
        label: 'ch. 387 — Zetsu, yeux fermés, dix secondes d’avance',
      }),
      conditions: [noWindow, inZetsu(), declaredFlag('eyesClosed', true, 'Les yeux sont fermés')],
      effects: [
        effect({
          kind: 'CUSTOM',
          discriminator: 'future-window',
          attributes: {
            windowSeconds: PARALLEL_FUTURE_WINDOW_SECONDS,
            heldSeconds: 0,
            radiusMeters: LAPLACE_RADIUS_METRES,
            blocksOtherNen: true,
            rules: [
              'Zetsu, yeux fermés : vision des dix prochaines secondes.',
              'En maintenant le Zetsu, la vision reste en avance de dix secondes.',
              'Perception double : présent et futur simultanés.',
              'À la fin, les autres vivent les dix secondes prédites ; lui agit autrement.',
            ],
          },
        }),
      ],
      cost: {
        label: 'Zetsu maintenu — aucune défense pendant la vision',
        amount: PARALLEL_FUTURE_WINDOW_SECONDS,
        unit: 'secondes sans aura',
      },
    },

    hold: {
      label: 'Maintenir la vision',
      evidence: shown({
        kind: 'chapter',
        chapter: 418,
        label: 'ch. 387 et 418 — la fenêtre glisse tant que le Zetsu tient',
      }),
      conditions: [...maintain, positiveAmount('secondsElapsed', 'Temps écoulé positif')],
      effects: [
        attributeCounter({
          increments: (ctx) => ({ heldSeconds: numberParam(ctx, 'secondsElapsed') ?? 0 }),
        }),
      ],
      hint: 'La fenêtre glisse : toujours dix secondes d’avance',
    },

    'act-on-the-prediction': {
      label: 'Agir avec dix secondes d’avance',
      // The dodge that reads as impossible: he is not faster, he already knows.
      evidence: shown({
        kind: 'chapter',
        chapter: 418,
        label: 'ch. 387 et 418 — il agit autrement après avoir vu la prédiction',
      }),
      conditions: maintain,
      effects: [
        setEffectState({
          state: 'ACTIVE',
          attributes: { knowsTheNextTenSeconds: true, divergesFromPrediction: true },
        }),
      ],
    },

    'move-free-object': {
      label: 'Déplacer un objet libre sans blesser autrui',
      evidence: shown({
        kind: 'chapter',
        chapter: 418,
        label: 'ch. 418 — la bouteille encore libre',
      }),
      conditions: [
        ...maintain,
        requiresParameter('objectId', 'Un objet est désigné'),
        declaredFlag('objectHeld', false, 'Personne ne tient cet objet'),
        declaredFlag('harmsOthers', false, 'Le déplacement ne blesse personne'),
        condition('free-object', 'Objet inerte libre et destination connue', (ctx) => {
          if (!ctx.worldState) return 'UNMET'
          const obj = ctx.worldState.entities[param(ctx, 'objectId') ?? '']
          const dest = ctx.worldState.entities[param(ctx, 'locationId') ?? '']
          if (obj?.kind !== 'OBJECT' || dest?.kind !== 'LOCATION') return 'UNMET'
          return isHeld(obj.metadata) ? 'UNMET' : 'MET'
        }),
      ],
      effects: [moveEntity({ entity: (ctx) => ({ id: param(ctx, 'objectId')!, kind: 'OBJECT' }) })],
    },
    'use-nen-during-the-window': {
      label: 'Utiliser son aura pendant la vision',
      refusal: 'La vision demande le Zetsu : aucune aura tant que la fenêtre est ouverte',
      evidence: shown({
        kind: 'chapter',
        chapter: 387,
        label: 'ch. 387 — le prix de la vision est d’être sans défense',
      }),
    },

    'see-past-ten-seconds': {
      label: 'Voir au-delà de dix secondes',
      refusal: 'La fenêtre fait dix secondes, pas une de plus',
    },

    conclude: {
      label: 'Quitter le champ ou relâcher le Zetsu et dissiper l’illusion',
      evidence: shown({
        kind: 'chapter',
        chapter: 418,
        label: 'ch. 387 et 418 — les autres vivent la fausse exécution prédite',
      }),
      conditions: currentWindow,
      effects: [
        // The merge itself is a branch operation: the module records the
        // divergence so the caller knows whose events to drop when merging.
        setEffectState({
          state: 'ENDED',
          attributes: (ctx) => ({
            mergeStrategy: 'selective',
            divergingSubjectIds: [ctx.actorId],
          }),
        }),
      ],
      hint: 'À la sortie, les témoins retrouvent leur perception normale.',
    },
  },

  ui: { componentKey: 'ParallelFutureView' },

  interactionManifest: buildManifest('parallel-future', {
    inputMode: 'HOLD',
    allowedTargets: ['CHARACTER', 'EVENT', 'LOCATION'],
    overlays: ['FUTURE', 'TRAJECTORY'],
    entryActions: ['open-window'],
    requiredState: ['canUseNen', 'inZetsu'],
    perspectiveTransition: {
      canChangeBody: false,
      canChangeConsciousness: false,
      canFollowAura: false,
    },
    // Split screen: present on the left, +10 s on the right.
    customComponent: 'ParallelFutureView',
  }),
})

function isHeld(metadata?: Record<string, unknown>) {
  return !!(metadata?.heldBy || metadata?.holderId)
}
