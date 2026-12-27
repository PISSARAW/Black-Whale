import {
  asserted,
  buildManifest,
  canUseNen,
  defineAbility,
  isConscious,
  param,
  effect,
  effectId,
  effectIsLive,
  condition,
  type EffectBuilder,
  person,
  requiresTarget,
  setEffectState,
  shown,
} from '@black-whale/ability-sdk'

/**
 * Convert Hands — Chrollo Lucilfer
 *
 * Two crossed perception masks and nothing else: unlike Grimmel, no soul moves.
 * The identity engine does not budge; only the perspective engine is fooled.
 * That contrast is the point — the site can tell *who is where* apart from *who
 * seems to be where*.
 */
const touch = condition('touch-other', 'Toucher une seule autre personne', (ctx) =>
  ctx.targets.length === 1 && ctx.targets[0] !== ctx.actorId ? 'MET' : 'UNMET',
)
const revert: EffectBuilder = (ctx) => {
  const mask = ctx.worldState?.effects[param(ctx, 'effectId') ?? '']
  const paired = mask?.attributes.pairedMask
  const other = typeof paired === 'string' ? ctx.worldState?.effects[paired] : undefined
  const events = setEffectState({ state: 'ENDED' })(ctx)
  if (other && other.state !== 'ENDED' && other.attributes.pairedMask === mask?.id)
    events.push(...setEffectState({ state: 'ENDED', effectId: other.id })(ctx))
  return events
}

export const convertHands = defineAbility({
  id: 'convert-hands',
  name: 'Convert Hands',
  owner: 'chrollo-lucilfer',
  category: 'specialist',

  site: {
    kind: 'identity-swap',
    instruction:
      'Select two elements to exchange their visible identities while retaining their original destinations and behavior.',
    rule: 'Left and right hand marks exchange appearances without exchanging the underlying person.',
    cost: 'Two marked identities',
    color: '#d6a5cc',
    action: 'Mark the first identity',
  },

  conditions: [canUseNen(), isConscious()],

  targets: [person()],

  cost: { label: 'Deux identités marquées, une par main', amount: 2, unit: 'marques' },

  actions: {
    swap: {
      label: 'Échanger les apparences',
      evidence: shown({
        kind: 'chapter',
        chapter: 352,
        label: 'ch. 352 — l’échange au contact pendant le combat de sumo',
      }),
      conditions: [requiresTarget('Une cible est touchée'), touch],
      effects: [
        // Right hand: the target looks like Chrollo.
        effect({
          kind: 'PERCEPTION_MASK',
          discriminator: 'right',
          attributes: (ctx) => ({
            appearsAs: ctx.actorId,
            hand: 'right',
            pairedMask: effectId(ctx, 'left'),
            tell: 'marques sur les paumes',
          }),
        }),
        // Left hand: Chrollo looks like the target.
        effect({
          kind: 'PERCEPTION_MASK',
          discriminator: 'left',
          targets: (ctx) => [{ id: ctx.actorId, kind: 'CHARACTER' }],
          attributes: (ctx) => ({
            appearsAs: ctx.targets[0],
            hand: 'left',
            pairedMask: effectId(ctx, 'right'),
            tell: 'marques sur les paumes',
          }),
        }),
      ],
    },

    'swap-to-flee': {
      label: 'Échanger pour rompre le contact',
      // The use that matters on the Black Whale: the hunted wears the hunter's
      // face long enough to walk away.
      evidence: shown({
        kind: 'chapter',
        chapter: 352,
        label: 'ch. 352 — Chrollo quitte la scène sous une autre apparence',
      }),
      conditions: [requiresTarget('Une cible est touchée'), touch],
      effects: [
        effect({
          kind: 'PERCEPTION_MASK',
          discriminator: 'left',
          targets: (ctx) => [{ id: ctx.actorId, kind: 'CHARACTER' }],
          attributes: (ctx) => ({
            appearsAs: ctx.targets[0],
            hand: 'left',
            purpose: 'escape',
            tell: 'marques sur les paumes',
          }),
        }),
      ],
    },

    'check-palms': {
      label: 'Vérifier les paumes',
      // The counter-use the manga hands to the other side: the marks betray.
      evidence: shown({
        kind: 'chapter',
        chapter: 352,
        label: 'ch. 352 — les marques sur les paumes trahissent l’échange',
      }),
      conditions: [
        requiresTarget('Une paume est examinée'),
        effectIsLive(),
        condition('marked-hand', 'La paume appartient au porteur du masque', (ctx) =>
          ctx.worldState?.effects[param(ctx, 'effectId') ?? '']?.targets[0]?.id === ctx.targets[0]
            ? 'MET'
            : 'UNMET',
        ),
      ],
      effects: [setEffectState({ state: 'ACTIVE', attributes: { revealedBy: 'palm-marks' } })],
    },

    'swap-at-distance': {
      label: 'Échanger à distance',
      refusal: 'L’échange se fait au contact : les deux mains doivent toucher',
      evidence: asserted({ kind: 'other', label: 'une main pour chaque identité marquée' }),
    },

    revert: {
      label: 'Rendre les apparences',
      evidence: asserted({
        kind: 'other',
        label: 'ce que les deux mains ont échangé, elles le rendent',
      }),
      conditions: [effectIsLive()],
      effects: [revert],
    },
  },

  perspective: (ctx) => [{ type: 'replace', targetField: 'perceivedAs', value: ctx.targets[0] }],

  ui: { componentKey: 'ConvertHandsView' },

  interactionManifest: buildManifest('convert-hands', {
    inputMode: 'CLICK',
    allowedTargets: ['CHARACTER', 'BODY', 'OBJECT'],
    overlays: ['AURA'],
    entryActions: ['swap'],
    requiredState: ['isConscious', 'canUseNen'],
    customComponent: 'ConvertHandsView',
  }),
})
