import {
  positiveAmount,
  declaredFlag,
  condition,
  asserted,
  attributeCounter,
  auraModifier,
  buildManifest,
  canUseNen,
  defineAbility,
  effectIsLive,
  isConscious,
  numberParam,
  self,
  setEffectState,
  shown,
} from '@black-whale/ability-sdk'

/** Canon: one hour of lifespan per second of Emperor Time. */
const HOURS_PER_SECOND = 1

/**
 * Emperor Time — Kurapika
 *
 * The most dramatic cost of the arc, made visible. The aura modifier is trivial
 * (100 % in every category); what matters is the counter: every second spent
 * under Emperor Time is an hour of life, accumulated on the effect and readable
 * on the timeline as "N heures consommées depuis le ch. 358".
 */
export const emperorTime = defineAbility({
  id: 'emperor-time',
  name: 'Emperor Time',
  owner: 'kurapika',
  category: 'specialist',

  site: {
    kind: 'scarlet',
    instruction:
      'Activate the Scarlet Eyes to reach full efficiency in each Nen category at the level already mastered. Each active second costs one hour of life.',
    rule: 'While Stealth Dolphin holds a loaded ability, Emperor Time stays active and keeps consuming lifespan.',
    cost: '1 second = 1 hour of life',
    color: '#ef3340',
    action: 'Operate at full efficiency',
  },

  arena: {
    effect: 'enhance',
    cost: 20,
    persistent: true,
    condition: 'scarlet-eyes',
    risk: 'lifespan-drain',
    mechanic: 'full-efficiency',
  },

  conditions: [canUseNen(), isConscious()],

  targets: [self()],

  cost: {
    label: 'Espérance de vie',
    amount: HOURS_PER_SECOND,
    unit: 'heure par seconde',
  },

  actions: {
    activate: {
      label: 'Activer Emperor Time',
      evidence: shown({
        kind: 'chapter',
        chapter: 84,
        label: 'ch. 84 — activation volontaire, 100 % dans toutes les catégories',
      }),
      conditions: [declaredFlag('scarletEyes', true, 'Les yeux sont écarlates')],
      effects: [
        auraModifier({
          allCategories: 1.0,
          lifespanSpentHours: 0,
          activeSeconds: 0,
        }),
      ],
    },

    'trigger-by-emotion': {
      label: 'Déclencher par les yeux écarlates',
      // Not a choice: emotion opens the eyes, and the counter starts anyway.
      evidence: shown({
        kind: 'chapter',
        chapter: 83,
        label: 'ch. 83 — les yeux virent à l’écarlate sous l’émotion',
      }),
      effects: [auraModifier({ allCategories: 1.0, involuntary: true, lifespanSpentHours: 0 })],
      cost: { label: 'Espérance de vie, sans décision préalable', unit: 'heure par seconde' },
      hint: 'Emploi subi : l’émotion active la capacité',
    },

    maintain: {
      label: 'Maintenir',
      evidence: shown({
        kind: 'chapter',
        chapter: 364,
        label: 'ch. 364 — une heure de vie par seconde',
      }),
      conditions: [
        effectIsLive('effectId', 'Emperor Time est actif'),
        positiveAmount('secondsElapsed', 'Durée écoulée en secondes'),
      ],
      effects: [
        attributeCounter({
          increments: (ctx) => {
            const seconds = numberParam(ctx, 'secondsElapsed') ?? 0
            return {
              activeSeconds: seconds,
              lifespanSpentHours: seconds * HOURS_PER_SECOND,
            }
          },
        }),
      ],
      cost: (ctx) => ({
        label: 'Espérance de vie consommée par cette période',
        amount: (numberParam(ctx, 'secondsElapsed') ?? 0) * HOURS_PER_SECOND,
        unit: 'heures',
      }),
      hint: 'Requiert Emperor Time actif',
    },

    'lend-to-others': {
      label: 'Prêter l’efficacité à un tiers',
      refusal: 'Emperor Time ne multiplie que les chaînes de Kurapika, jamais le Nen d’autrui',
      evidence: asserted({ kind: 'other', label: 'la capacité porte sur ses propres catégories' }),
    },

    deactivate: {
      label: 'Désactiver',
      evidence: shown({
        kind: 'chapter',
        chapter: 369,
        label: 'ch. 369 — Emperor Time peut cesser après utilisation du pouvoir chargé',
      }),
      conditions: [
        effectIsLive('effectId', 'Emperor Time est actif'),
        condition('no-loan', 'Aucun prêt en cours', (ctx) =>
          Object.values(ctx.worldState?.effects ?? {}).some(
            (e) =>
              e.source.id === ctx.actorId &&
              e.abilityId === 'stealth-dolphin' &&
              e.attributes.loan &&
              e.state !== 'ENDED',
          )
            ? 'UNMET'
            : 'MET',
        ),
      ],
      effects: [setEffectState({ state: 'ENDED' })],
      hint: 'Requiert Emperor Time actif',
    },
  },

  ui: { componentKey: 'EmperorTimeGauge' },

  interactionManifest: buildManifest('emperor-time', {
    inputMode: 'HOLD',
    allowedTargets: ['CHARACTER'],
    overlays: ['AURA'],
    entryActions: ['activate'],
    requiredState: ['isConscious', 'canUseNen'],
    customComponent: 'EmperorTimeGauge',
  }),
})
