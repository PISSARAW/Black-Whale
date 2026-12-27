import {
  attributeCounter,
  condition,
  effectAttribute,
  buildManifest,
  canUseNen,
  defineAbility,
  effect,
  effectIsLive,
  knowledgeGrant,
  numberParam,
  object,
  param,
  requiresParameter,
  shown,
  spawnNenEntity,
} from '@black-whale/ability-sdk'

const coinId = (serial: string): string => `zhanglei-coin-${serial}`

// Ch. 390 and 404 document 1 → 10 after ten days. The subsequent
// progression and the eventual powers have not been established.
const coin = effectIsLive('effectId', 'La pièce existe')
export const zhangleiGuardianCoins = defineAbility({
  id: 'zhanglei-guardian-coins',
  name: 'Guardian Coins',
  owner: 'prince-zhanglei',
  category: 'unknown',

  site: {
    kind: 'coin-growth',
    instruction:
      'Advance ten days with the same holder to see the coin change from 1 to 10. Further powers are unknown.',
    rule: 'One coin is produced daily, accumulates Nen over time and resets to value one whenever ownership changes.',
    cost: 'Long accumulation · transfer resets value',
    color: '#d7b34f',
    action: 'Mint a value-one coin',
  },

  conditions: [canUseNen()],

  targets: [object()],

  actions: {
    mint: {
      label: 'Frapper une pièce',
      evidence: shown({
        kind: 'chapter',
        chapter: 374,
        label: 'ch. 374 — la pièce frappée',
      }),
      conditions: [
        requiresParameter('serial', 'La pièce est identifiée'),
        condition('unique', 'Nouveau numéro de pièce', (ctx) =>
          ctx.worldState?.entities[coinId(param(ctx, 'serial') ?? '')] ? 'UNMET' : 'MET',
        ),
      ],
      effects: [
        spawnNenEntity({
          id: (ctx) => coinId(param(ctx, 'serial') ?? '1'),
          kind: 'OBJECT',
          label: 'Pièce de Zhang Lei',
        }),
        effect({
          kind: 'CUSTOM',
          discriminator: 'coin',
          targets: (ctx) => [{ id: coinId(param(ctx, 'serial') ?? '1'), kind: 'OBJECT' as const }],
          attributes: (ctx) => ({
            value: 1,
            days: 0,
            serial: param(ctx, 'serial'),
            holderId: ctx.actorId,
          }),
        }),
      ],
    },

    accrue: {
      label: 'Laisser mûrir',
      evidence: shown({
        kind: 'chapter',
        chapter: 404,
        label: 'ch. 404 — passage de 1 à 10 après dix jours',
      }),
      conditions: [
        coin,
        condition('days', 'Nombre entier de jours de détention', (ctx) => {
          const n = numberParam(ctx, 'days') ?? 0
          return Number.isSafeInteger(n) && n > 0 ? 'MET' : 'UNMET'
        }),
      ],
      effects: [
        attributeCounter({
          attributes: (ctx) => {
            const days = Number(effectAttribute(ctx, 'days') ?? 0) + numberParam(ctx, 'days')!
            return { days, value: days >= 10 ? 10 : 1 }
          },
        }),
      ],
    },

    'trace-a-coin': {
      label: 'Suivre une pièce',
      // A coin is an object on the map: where it went, and through whose hands,
      // is a thread the timeline can follow on its own.
      evidence: shown({
        kind: 'chapter',
        chapter: 404,
        label: 'ch. 404+ — la pièce circule de main en main',
      }),
      conditions: [effectIsLive('effectId', 'La pièce existe')],
      effects: [
        knowledgeGrant({
          factId: (ctx) =>
            `coin-holder:${effectAttribute(ctx, 'serial')}:${effectAttribute(ctx, 'holderId')}`,
          state: 'KNOWN',
        }),
      ],
    },

    'keep-the-value-through-a-transfer': {
      label: 'Transmettre la pièce sans perdre sa valeur',
      refusal: 'Le transfert remet la valeur à un : c’est le prix du don',
      evidence: shown({
        kind: 'chapter',
        chapter: 404,
        label: 'ch. 404 — la règle énoncée avec la capacité',
      }),
    },

    transfer: {
      label: 'Donner la pièce',
      evidence: shown({
        kind: 'chapter',
        chapter: 404,
        label: 'ch. 404 — changement de porteur',
      }),
      conditions: [
        coin,
        condition('new-holder', 'Changement de porteur réel', (ctx) => {
          const id = param(ctx, 'holderId')
          if (!id || ctx.worldState?.entities[id]?.kind !== 'CHARACTER') return 'UNMET'
          return id !== effectAttribute(ctx, 'holderId') ? 'MET' : 'UNMET'
        }),
      ],
      effects: [
        attributeCounter({
          attributes: (ctx) => ({ value: 1, days: 0, holderId: param(ctx, 'holderId') }),
        }),
      ],
      cost: { label: 'La valeur accumulée est perdue', unit: 'valeur' },
    },
  },

  ui: { componentKey: 'CoinLedger' },

  interactionManifest: buildManifest('zhanglei-guardian-coins', {
    inputMode: 'CLICK',
    allowedTargets: ['OBJECT', 'CHARACTER', 'LOCATION'],
    overlays: ['RANGE'],
    entryActions: ['mint'],
    requiredState: ['canUseNen'],
    customComponent: 'CoinLedger',
  }),
})
