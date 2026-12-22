import {
  type ConditionFn,
  type EffectBuilder,
  condition,
  abilityGrant,
  asserted,
  abilityRevoke,
  auraModifier,
  buildManifest,
  canUseNen,
  defineAbility,
  effect,
  effectAttribute,
  effectIsLive,
  isConscious,
  knowledgeGrant,
  param,
  person,
  requiresParameter,
  requiresTarget,
  setEffectState,
  shown,
  targetRefs,
} from '@black-whale/ability-sdk'

/**
 * Stealth Dolphin — Kurapika, index finger (loan)
 *
 * Lending a stolen ability to somebody who cannot use Nen. The loan is what
 * turns Oito into a Nen user in the world state: the grant opens her aura nodes,
 * and using the ability consumes the loan back.
 */
const loaded = condition(
  'loaded',
  'Emperor Time est actif et l’index détient cette capacité',
  (ctx) => {
    const effects = Object.values(ctx.worldState?.effects ?? {}).filter(
      (e) => e.source.id === ctx.actorId && e.state === 'ACTIVE',
    )
    const id = param(ctx, 'targetAbilityId')
    if (!id || !ctx.worldState) return 'UNKNOWN'
    if (!effects.some((e) => e.abilityId === 'emperor-time')) return 'UNMET'
    if (effects.some((e) => e.abilityId === 'stealth-dolphin' && e.attributes.loan)) return 'UNMET'
    if (!ctx.worldState.abilitiesByOwner[ctx.actorId]?.includes(id)) return 'UNMET'
    return effects.some((e) => e.abilityId === 'steal-chain' && e.attributes.storedAbilityId === id)
      ? 'MET'
      : 'UNMET'
  },
)

const loan = {
  conditions: [
    loaded,
    requiresTarget('Un emprunteur est désigné'),
    requiresParameter('targetAbilityId', 'La capacité prêtée est identifiée'),
  ],
  effects: [
    abilityRevoke({ ownerId: (ctx) => ctx.actorId, reason: 'loan' }),
    abilityGrant({ ownerId: (ctx) => targetRefs(ctx)[0]?.id }),
    effect({
      kind: 'ABILITY_GRANT',
      discriminator: 'loan',
      attributes: (ctx) => ({
        loan: true,
        storedAbilityId: param(ctx, 'targetAbilityId'),
        borrowerId: targetRefs(ctx)[0]?.id,
        uses: 1,
      }),
    }),
  ],
  cost: { label: 'Un doigt immobilisé pendant le prêt', amount: 1, unit: 'doigt' },
} satisfies {
  conditions: ConditionFn[]
  effects: EffectBuilder[]
  cost: { label: string; amount: number; unit: string }
}

export const stealthDolphin = defineAbility({
  id: 'stealth-dolphin',
  name: 'Stealth Dolphin',
  owner: 'kurapika',
  category: 'conjurer',

  site: {
    kind: 'ability-loan',
    instruction:
      'Read out what Steal Chain has already taken, then loan it to one recipient; it is spent after a single use and a non-user is awakened by it.',
    rule: 'The dolphin exists during Emperor Time, explains the captured ability and opens a non-user’s aura nodes when the loan is consumed.',
    cost: 'Emperor Time remains active until the loaded ability is used',
    color: '#63d5e6',
    action: 'Analyze a stolen ability',
  },

  arena: {
    effect: 'enhance',
    cost: 16,
    persistent: false,
    condition: 'previously-stolen-ability',
    risk: 'single-use-loan',
    mechanic: 'loan',
  },

  conditions: [canUseNen(), isConscious()],

  targets: [person()],

  actions: {
    explain: {
      label: 'Faire expliquer la capacité',
      // The dolphin's first job is to read the stolen power out loud: what it
      // does, and what it costs the borrower.
      evidence: shown({
        kind: 'chapter',
        chapter: 369,
        label: 'ch. 369 — le dauphin détaille Little Eye à Oito',
      }),
      conditions: [loaded, requiresParameter('targetAbilityId', 'Une capacité volée est chargée')],
      effects: [
        knowledgeGrant({
          factId: (ctx) => `mechanics:${param(ctx, 'targetAbilityId') ?? 'ability'}`,
          state: 'KNOWN',
        }),
      ],
    },

    lend: {
      label: 'Prêter la capacité',
      evidence: shown({
        kind: 'chapter',
        chapter: 364,
        label: 'ch. 364 — Little Eye prêté à Oito',
      }),
      ...loan,
    },

    'lend-to-non-user': {
      label: 'Prêter à quelqu’un qui n’a pas le Nen',
      // The loan is what turns Oito into a Nen user in the world state.
      evidence: shown({
        kind: 'chapter',
        chapter: 369,
        label: 'ch. 369 — les nœuds d’aura d’Oito s’ouvrent',
      }),
      ...loan,
    },

    consume: {
      label: 'Consommer le prêt',
      evidence: shown({
        kind: 'chapter',
        chapter: 368,
        label: 'ch. 368 — Oito exécute la ronde des cafards',
      }),
      conditions: [
        effectIsLive('effectId', 'Le prêt est encore actif'),
        condition('loan', 'Le bénéficiaire utilise la charge', (ctx) =>
          effectAttribute(ctx, 'loan') === true &&
          effectAttribute(ctx, 'borrowerId') === ctx.targets[0]
            ? 'MET'
            : 'UNMET',
        ),
      ],
      effects: [
        abilityRevoke({
          // The loan effect knows which ability it holds; the caller only has to
          // point at it.
          abilityId: (ctx) => effectAttribute(ctx, 'storedAbilityId') as string | undefined,
          ownerId: (ctx) =>
            (effectAttribute(ctx, 'borrowerId') as string | undefined) ?? targetRefs(ctx)[0]?.id,
          reason: 'loan-consumed',
        }),
        auraModifier({ nenNodesOpened: true, byLoan: true, awakened: true }),
        setEffectState({ state: 'ENDED' }),
        (ctx) => {
          const id = effectAttribute(ctx, 'storedAbilityId') as string
          const held = Object.values(ctx.worldState?.effects ?? {}).find(
            (e) =>
              e.source.id === ctx.actorId &&
              e.abilityId === 'steal-chain' &&
              e.state === 'ACTIVE' &&
              e.attributes.storedAbilityId === id,
          )
          if (!held || typeof held.attributes.victimId !== 'string') return []
          return [
            ...setEffectState({ effectId: held.id, state: 'ENDED' })(ctx),
            ...abilityGrant({ ownerId: held.attributes.victimId, abilityId: id })(ctx),
          ]
        },
      ],
      hint: 'Requiert un prêt en cours',
    },

    'lend-twice': {
      label: 'Prêter deux fois la même charge',
      refusal: 'Le prêt est consommé au premier usage : il faut le recharger avant de le rendre',
      evidence: asserted({ kind: 'other', label: 'le dauphin ne porte qu’un usage à la fois' }),
    },
  },

  ui: { componentKey: 'ChainInteraction' },

  interactionManifest: buildManifest('stealth-dolphin', {
    inputMode: 'TARGET_SELECTION',
    allowedTargets: ['CHARACTER'],
    overlays: ['CONTROL_LINK', 'AURA'],
    entryActions: ['select-finger'],
    requiredState: ['isConscious', 'canUseNen'],
    perspectiveTransition: {
      canChangeBody: false,
      canChangeConsciousness: false,
      canFollowAura: true,
    },
    customComponent: 'ChainInteraction',
  }),
})
