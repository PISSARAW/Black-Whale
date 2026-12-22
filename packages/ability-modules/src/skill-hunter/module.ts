import {
  condition,
  effectAttribute,
  bodyStateOf,
  declaredFlag,
  abilityGrant,
  abilityRevoke,
  buildManifest,
  canUseNen,
  checklist,
  defineAbility,
  effect,
  effectIsLive,
  isConscious,
  param,
  person,
  requiresParameter,
  requiresTarget,
  setEffectState,
  shown,
  withinMinutes,
} from '@black-whale/ability-sdk'

/** The four conditions Chrollo must satisfy, in under an hour, to steal a hatsu. */
export const SKILL_HUNTER_STEPS = [
  'see-ability',
  'ask-about-ability',
  'hear-answer',
  'palm-contact',
]

/**
 * Skill Hunter — Chrollo Lucilfer
 *
 * The book as a temporal projection: at any event, the list of usable pages is
 * whatever the world state says Chrollo owns. Pages die with their creator —
 * Gallery Fake with Kortopi, Black Voice with Shalnark — unless the ability was
 * programmed to outlive them, which is exactly the post-mortem flag.
 */
export const skillHunter = defineAbility({
  id: 'skill-hunter',
  name: 'Skill Hunter',
  owner: 'chrollo-lucilfer',
  category: 'specialist',

  site: {
    kind: 'theft',
    instruction:
      'Click a button or link to steal it into the floating book; the original control is sealed while its copy remains usable.',
    rule: 'A stolen ability is stored in the book and cannot be used by its owner while held.',
    cost: 'Targeted control must be exposed',
    color: '#b69ad9',
    action: 'Open the book and steal a control',
  },

  arena: {
    effect: 'enhance',
    cost: 18,
    persistent: true,
    condition: 'book-and-theft-conditions',
    risk: 'hand-and-page-restrictions',
    mechanic: 'loadout',
  },

  conditions: [canUseNen(), isConscious()],

  targets: [person()],

  actions: {
    steal: {
      label: 'Voler une capacité',
      evidence: shown({
        kind: 'chapter',
        chapter: 98,
        label: 'ch. 98 — les quatre conditions, en moins d’une heure',
      }),
      conditions: [
        requiresTarget('Une victime est au contact'),
        condition('living-creator', 'Le créateur est encore vivant', (ctx) =>
          bodyStateOf(ctx, ctx.targets[0] ?? '') === 'DEAD' ? 'UNMET' : 'MET',
        ),
        requiresParameter('targetAbilityId', 'La capacité volée est identifiée'),
        checklist(
          'skill-hunter',
          'Les quatre conditions sont remplies : voir la capacité, interroger, obtenir la réponse, contact paume-couverture',
          SKILL_HUNTER_STEPS,
        ),
        withinMinutes('elapsedMinutes', 60, 'Les quatre conditions tiennent en moins d’une heure'),
      ],
      effects: [
        abilityRevoke({ reason: 'skill-hunter' }),
        effect({
          kind: 'ABILITY_GRANT',
          discriminator: 'page',
          attributes: (ctx) => ({
            storedAbilityId: param(ctx, 'targetAbilityId'),
            creatorId: ctx.targets[0],
            storedIn: 'skill-hunter',
          }),
        }),
        abilityGrant(),
      ],
      cost: { label: 'Une page du livre, mains occupées à la lecture', amount: 1, unit: 'page' },
    },

    'creator-died': {
      label: 'Le créateur est mort',
      evidence: shown({
        kind: 'chapter',
        chapter: 357,
        label: 'ch. 357 — Gallery Fake s’éteint avec Kortopi',
      }),
      conditions: [
        effectIsLive('effectId', 'La page existe encore'),
        condition(
          'creator-dead',
          'Le créateur de cette page est mort, sans Nen post mortem',
          (ctx) => {
            const creator = effectAttribute(ctx, 'creatorId')
            if (typeof creator !== 'string') return 'UNKNOWN'
            if (
              effectAttribute(ctx, 'storedAbilityId') === 'sun-and-moon' ||
              effectAttribute(ctx, 'postMortem')
            )
              return 'UNMET'
            return bodyStateOf(ctx, creator) === 'DEAD' ? 'MET' : 'UNMET'
          },
        ),
      ],
      // A page whose creator died stops working — unless it was post-mortem, in
      // which case the world-engine invariant keeps it alive and this action is
      // simply never taken for it.
      effects: [
        abilityRevoke({
          ownerId: (ctx) => ctx.actorId,
          abilityId: (ctx) => effectAttribute(ctx, 'storedAbilityId') as string,
          reason: 'creator-died',
        }),
        setEffectState({ state: 'ENDED', attributes: { reason: 'creator-died' } }),
      ],
      hint: 'Sauf capacité programmée post-mortem',
    },

    'keep-a-post-mortem-page': {
      label: 'Garder une page post-mortem',
      // The exception that makes the book worth scrolling through: Sun and Moon
      // outlives its creator, and the timeline shows the difference.
      evidence: shown({
        kind: 'chapter',
        chapter: 354,
        label: 'ch. 354 — les marques posées continuent d’exister',
      }),
      conditions: [effectIsLive('effectId', 'La page existe encore')],
      effects: [setEffectState({ state: 'ACTIVE', attributes: { postMortem: true } })],
    },

    'steal-without-the-four-conditions': {
      label: 'Voler sans remplir les quatre conditions',
      refusal:
        'Voir la capacité, interroger, obtenir la réponse, toucher paume contre couverture — les quatre, en moins d’une heure',
      evidence: shown({
        kind: 'chapter',
        chapter: 98,
        label: 'ch. 98 — les conditions énoncées par Chrollo',
      }),
    },

    'steal-from-the-dead': {
      label: 'Voler la capacité d’un mort',
      refusal:
        'Le vol demande une victime capable de répondre : un mort ne remplit aucune condition',
    },
  },

  ui: { componentKey: 'BanditsSecretBook' },

  interactionManifest: buildManifest('skill-hunter', {
    // Four conditions in order: this is a sequence, not a click.
    inputMode: 'SEQUENCE',
    allowedTargets: ['CHARACTER'],
    overlays: ['RANGE'],
    entryActions: ['steal'],
    requiredState: ['isConscious', 'canUseNen'],
    customComponent: 'BanditsSecretBook',
  }),
})

/**
 * Double Face — Chrollo Lucilfer
 *
 * The bookmark: two stolen abilities usable at once, at the price of having both
 * hands taken by the book.
 */
export const doubleFace = defineAbility({
  id: 'double-face',
  name: 'Double Face',
  owner: 'chrollo-lucilfer',
  category: 'specialist',

  site: {
    kind: 'bookmark',
    instruction:
      'Bookmark up to two sections; both remain pinned and visible while you navigate the rest of the page.',
    rule: 'The bookmark keeps one stolen ability active while Skill Hunter opens on another page.',
    cost: 'Two simultaneous pages maximum',
    color: '#9c7ac4',
    action: 'Bookmark the first section',
  },

  conditions: [canUseNen(), isConscious()],

  actions: {
    'run-two-abilities': {
      label: 'Employer les deux capacités',
      evidence: shown({
        kind: 'chapter',
        chapter: 351,
        label: 'ch. 351 — les deux pages actives dans le même combat',
      }),
      conditions: [
        effectIsLive('effectId', 'Le marque-page est posé'),
        condition('second-page', 'Une seconde page distincte est ouverte', (ctx) => {
          const id = param(ctx, 'targetAbilityId')
          if (!id) return 'UNKNOWN'
          return ctx.worldState?.abilitiesByOwner[ctx.actorId]?.includes(id) &&
            effectAttribute(ctx, 'bookmarkedAbilityId') !== id &&
            !['skill-hunter', 'double-face'].includes(id)
            ? 'MET'
            : 'UNMET'
        }),
      ],
      effects: [
        setEffectState({
          state: 'ACTIVE',
          attributes: (ctx) => ({
            simultaneous: 2,
            handsFree: false,
            secondAbilityId: param(ctx, 'targetAbilityId'),
          }),
        }),
      ],
    },

    'bookmark-a-third': {
      label: 'Marquer une troisième capacité',
      refusal: 'Deux capacités au plus : le marque-page n’en tient pas davantage',
      evidence: shown({
        kind: 'chapter',
        chapter: 351,
        label: 'ch. 351 — la limite énoncée avec la capacité',
      }),
    },

    'keep-the-hands-free': {
      label: 'Garder les mains libres',
      conditions: [
        effectIsLive('effectId', 'Une page est marquée'),
        declaredFlag('bookClosed', true, 'Le livre est fermé'),
      ],
      effects: [
        setEffectState({
          state: 'ACTIVE',
          attributes: { handsFree: true, simultaneous: 1, secondAbilityId: null },
        }),
      ],
      evidence: shown({
        kind: 'chapter',
        chapter: 351,
        label: 'ch. 351 — le marque-page libère les mains une fois le livre fermé',
      }),
    },

    bookmark: {
      label: 'Poser le marque-page',
      evidence: shown({
        kind: 'chapter',
        chapter: 351,
        label: 'ch. 351 — le marque-page tient deux capacités à la fois',
      }),
      conditions: [
        requiresParameter('targetAbilityId', 'Une page est marquée'),
        condition('owned-page', 'La page existe dans le livre', (ctx) => {
          const id = param(ctx, 'targetAbilityId')
          if (!id || !ctx.worldState) return 'UNKNOWN'
          if (['double-face', 'skill-hunter'].includes(id)) return 'UNMET'
          return ctx.worldState.abilitiesByOwner[ctx.actorId]?.includes(id) ? 'MET' : 'UNMET'
        }),
      ],
      effects: [
        effect({
          kind: 'ABILITY_GRANT',
          discriminator: 'bookmark',
          attributes: (ctx) => ({
            bookmarkedAbilityId: param(ctx, 'targetAbilityId'),
            simultaneousSlots: 2,
            rules: ['Deux capacités simultanées.', 'Les deux mains restent occupées par le livre.'],
          }),
        }),
      ],
      cost: { label: 'Les deux mains occupées', amount: 2, unit: 'mains' },
    },
  },

  ui: { componentKey: 'BanditsSecretBook' },

  interactionManifest: buildManifest('double-face', {
    inputMode: 'CLICK',
    allowedTargets: ['EVENT'],
    overlays: [],
    entryActions: ['bookmark'],
    requiredState: ['isConscious', 'canUseNen'],
    customComponent: 'BanditsSecretBook',
  }),
})
