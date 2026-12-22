import {
  attributeCounter,
  condition,
  person,
  effectAttribute,
  effectId,
  buildManifest,
  canUseNen,
  defineAbility,
  effectIsLive,
  isConscious,
  locationAlreadyVisited,
  moveEntity,
  param,
  portal,
  requiresParameter,
  requiresTarget,
  setEffectState,
  shown,
  zone,
} from '@black-whale/ability-sdk'

/**
 * Magical Worm — Fugetsu
 *
 * Two portals and a move between locations that are not adjacent: the trips that
 * make no sense on the location graph become readable as a dotted tunnel. The
 * asymmetry is the point — Benjamin can see she leaves without knowing how.
 *
 * Canon: originally once a night and exhausting, the return door opened by Kacho.
 * After Kacho's death Fugetsu repeats the trips, which the module flags as
 * suspicious rather than silently normalising.
 */
const entrance = [
  effectIsLive(),
  condition('entrance', 'Le trajet aller est encore ouvert', (ctx) =>
    effectAttribute(ctx, 'role') === 'entrance' ? 'MET' : 'UNMET',
  ),
]
const closePair = [
  setEffectState({ state: 'ENDED' }),
  setEffectState({ state: 'ENDED', effectId: (ctx) => effectAttribute(ctx, 'returnId') as string }),
]
export const magicalWorm = defineAbility({
  id: 'magical-worm',
  name: 'Magical Worm',
  owner: 'prince-fugetsu',
  category: 'conjurer',

  site: {
    kind: 'portal',
    instruction:
      'From your current room, choose a previously visited destination and enter the Outgoing Door. You stand in for Fugetsu; Kacho accompanies you and opens the Return Door after you emerge.',
    rule: 'Fugetsu controls the outward leg, Kacho controls the return, and the dimensional tunnel normally works once per night.',
    cost: 'One symbiotic round trip per night · exhaustion',
    color: '#80edc7',
    action: 'Open the Outgoing Door',
  },

  conditions: [canUseNen(), isConscious()],

  targets: [zone(), person()],

  cost: { label: 'Épuisement — un trajet par nuit à l’origine', amount: 1, unit: 'trajet/nuit' },

  actions: {
    dig: {
      label: 'Creuser le tunnel',
      evidence: shown({
        kind: 'chapter',
        chapter: 383,
        label: 'ch. 383 — la porte, le tunnel, la trappe de sortie',
      }),
      conditions: [
        requiresParameter('locationId', 'Une destination est choisie'),
        condition('endpoints', 'Deux lieux distincts et une destination connue', (ctx) => {
          const from = param(ctx, 'fromLocationId')
          const to = param(ctx, 'locationId')
          if (!from || !to || !ctx.worldState) return 'UNKNOWN'
          return from !== to &&
            ctx.worldState.entities[from]?.kind === 'LOCATION' &&
            ctx.worldState.entities[to]?.kind === 'LOCATION'
            ? 'MET'
            : 'UNMET'
        }),
        locationAlreadyVisited('La destination fait partie des lieux connus de Fugetsu'),
      ],
      effects: [
        portal({
          discriminator: 'entrance',
          attributes: (ctx) => ({ role: 'entrance', returnId: effectId(ctx, 'exit') }),
        }),
        portal({
          discriminator: 'exit',
          fromLocationId: (ctx) => param(ctx, 'locationId'),
          toLocationId: (ctx) => param(ctx, 'fromLocationId'),
          attributes: { role: 'return-hatch' },
        }),
        moveEntity({ entity: (ctx) => ctx.actor ?? { id: ctx.actorId, kind: 'CHARACTER' } }),
      ],
    },

    'return-through': {
      label: 'Faire demi-tour',
      evidence: shown({
        kind: 'chapter',
        chapter: 383,
        label: 'ch. 383 — le retour tant qu’on n’est pas complètement sorti',
      }),
      conditions: [
        ...entrance,
        condition('return-door', 'Kacho ouvre le retour avant la sortie complète', (ctx) => {
          if (ctx.parameters?.kachoOpensReturn !== true || ctx.parameters?.fullyExited !== false)
            return 'UNMET'
          return effectAttribute(ctx, 'fromLocationId') === param(ctx, 'fromLocationId')
            ? 'MET'
            : 'UNMET'
        }),
      ],
      effects: [
        ...closePair,
        moveEntity({
          entity: (ctx) => ctx.actor ?? { id: ctx.actorId, kind: 'CHARACTER' },
          locationId: (ctx) => param(ctx, 'fromLocationId'),
        }),
      ],
      hint: 'Impossible une fois complètement sorti du tunnel',
    },

    'carry-a-passenger': {
      label: 'Emmener quelqu’un',
      // The escape only works because the tunnel takes two.
      evidence: shown({
        kind: 'chapter',
        chapter: 383,
        label: 'ch. 383 — les jumelles passent ensemble',
      }),
      conditions: [
        ...entrance,
        condition('passenger', 'Un passager suit le trajet ouvert', (ctx) =>
          ctx.targets.length === 1 &&
          ctx.targets[0] !== ctx.actorId &&
          ctx.worldState?.entities[ctx.targets[0]!]?.kind === 'CHARACTER' &&
          param(ctx, 'locationId') === effectAttribute(ctx, 'toLocationId')
            ? 'MET'
            : 'UNMET',
        ),
        requiresTarget('Un passager est emmené'),
      ],
      effects: [moveEntity({ locationId: (ctx) => param(ctx, 'locationId') })],
    },

    'dig-to-an-unknown-room': {
      label: 'Creuser vers un lieu inconnu',
      refusal: 'La sortie se choisit parmi les lieux que Fugetsu connaît déjà',
      evidence: shown({
        kind: 'chapter',
        chapter: 383,
        label: 'ch. 383 — la destination est un endroit vu',
      }),
    },

    'return-after-fully-exiting': {
      label: 'Revenir après être sortie',
      refusal: 'Le retour n’est possible que tant qu’on n’a pas complètement quitté le tunnel',
      evidence: shown({
        kind: 'chapter',
        chapter: 383,
        label: 'ch. 383 — la règle énoncée par Kacho',
      }),
    },

    close: {
      label: 'Refermer le tunnel',
      evidence: shown({
        kind: 'chapter',
        chapter: 383,
        label: 'ch. 383 — le passage se referme derrière elles',
      }),
      conditions: entrance,
      effects: closePair,
    },

    'flag-repetition': {
      label: 'Marquer un trajet suspect',
      evidence: shown({
        kind: 'chapter',
        chapter: 400,
        label: 'ch. 400+ — les trajets se répètent et Fugetsu s’affaiblit',
      }),
      conditions: entrance,
      effects: [
        // Post-Kacho, the trips repeat without the expected exhaustion. The manga
        // treats this as a red flag; so does the module.
        attributeCounter({
          increments: { nightlyTrips: 1 },
          attributes: { suspicious: true },
        }),
      ],
    },
  },

  ui: { componentKey: 'MagicalWormTunnel' },

  interactionManifest: buildManifest('magical-worm', {
    inputMode: 'TARGET_SELECTION',
    allowedTargets: ['LOCATION', 'CHARACTER'],
    overlays: ['TRAJECTORY', 'RANGE'],
    entryActions: ['dig'],
    requiredState: ['isConscious', 'canUseNen'],
    perspectiveTransition: {
      canChangeBody: false,
      canChangeConsciousness: false,
      canFollowAura: true,
    },
    customComponent: 'MagicalWormTunnel',
  }),
})
