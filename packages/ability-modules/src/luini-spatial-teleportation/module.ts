import {
  condition,
  buildManifest,
  canUseNen,
  defineAbility,
  effect,
  effectIsLive,
  isConscious,
  locationAlreadyVisited,
  locationIsSealed,
  moveEntity,
  param,
  portal,
  requiresParameter,
  setEffectState,
  shown,
  zone,
} from '@black-whale/ability-sdk'

/**
 * Luini — spatial teleportation
 *
 * Portals opened from a sealed room towards places already visited, through a
 * private transit space. Two rules make it a puzzle rather than free movement:
 * the destination must be in Luini's own history, and opening the anchor room's
 * door burns that room for good.
 */
export const luiniSpatialTeleportation = defineAbility({
  id: 'luini-spatial-teleportation',
  name: 'Spatial Teleportation',
  owner: 'luini',
  category: 'specialist',

  site: {
    kind: 'spatial',
    instruction:
      'Send sections into the hidden room, which only opens from a section with a single way out; unsealing that section burns it for good.',
    rule: 'Luini passes through walls into a private connected space but must respect his marked entry points.',
    cost: 'Prepared boundary and return route',
    color: '#8a78d6',
    action: 'Open the hidden room',
  },

  arena: {
    effect: 'enhance',
    cost: 16,
    persistent: false,
    condition: 'prepared-entry-and-return',
    risk: 'entry-burns-after-discovery',
    mechanic: 'space',
  },

  conditions: [canUseNen(), isConscious()],

  targets: [zone()],

  cost: { label: 'Une frontière marquée à l’avance et un itinéraire de retour', unit: 'frontière' },

  actions: {
    anchor: {
      label: 'Ancrer la pièce',
      evidence: shown({
        kind: 'chapter',
        chapter: 378,
        label: 'ch. 378 — la pièce close sert d’ancrage',
      }),
      conditions: [
        requiresParameter('fromLocationId', 'Une pièce d’ancrage est choisie'),
        condition('unburned', 'Une pièce perdue ne peut plus servir', (ctx) =>
          Object.values(ctx.worldState?.effects ?? {}).some(
            (e) =>
              e.abilityId === ctx.abilityId &&
              e.source.id === ctx.actorId &&
              e.attributes.burned &&
              e.attributes.anchorLocationId === param(ctx, 'fromLocationId'),
          )
            ? 'UNMET'
            : 'MET',
        ),
        locationIsSealed('La porte de la pièce d’ancrage est fermée', 'fromLocationId'),
      ],
      effects: [
        effect({
          kind: 'CUSTOM',
          discriminator: 'anchor',
          attributes: (ctx) => ({
            anchorLocationId: param(ctx, 'fromLocationId'),
            rules: [
              'La pièce d’ancrage doit rester close.',
              'Si la porte s’ouvre, la pièce est brûlée définitivement.',
            ],
          }),
        }),
      ],
    },

    open: {
      label: 'Ouvrir un portail',
      evidence: shown({
        kind: 'chapter',
        chapter: 378,
        label: 'ch. 378 — le portail vers un lieu déjà visité',
      }),
      conditions: [
        requiresParameter('locationId', 'Une destination est choisie'),
        condition('anchored', 'La pièce a été ancrée et reste active', (ctx) =>
          Object.values(ctx.worldState?.effects ?? {}).some(
            (e) =>
              e.abilityId === ctx.abilityId &&
              e.source.id === ctx.actorId &&
              e.state === 'ACTIVE' &&
              !!e.attributes.anchorLocationId &&
              e.attributes.anchorLocationId === param(ctx, 'fromLocationId'),
          )
            ? 'MET'
            : 'UNMET',
        ),
        // The timeline is the activation condition: Luini can only reach a room
        // his own presence history already contains.
        locationAlreadyVisited('La destination a déjà été visitée par Luini'),
        locationIsSealed('La porte de la pièce d’ancrage est fermée', 'fromLocationId'),
      ],
      effects: [
        portal({ attributes: { transitSpace: 'private' } }),
        moveEntity({ entity: (ctx) => ctx.actor ?? { id: ctx.actorId, kind: 'CHARACTER' } }),
      ],
    },

    'open-to-an-unvisited-room': {
      label: 'Ouvrir vers un lieu jamais visité',
      refusal: 'Le réseau ne dessert que les lieux où Luini est déjà allé',
      evidence: shown({
        kind: 'chapter',
        chapter: 378,
        label: 'ch. 378 — la contrainte énoncée avec la capacité',
      }),
    },

    'open-from-an-unsealed-room': {
      label: 'Ouvrir depuis une pièce ouverte',
      refusal: 'La pièce d’ancrage doit être close : porte ouverte, plus de portail',
    },

    'burn-anchor': {
      label: 'La porte d’ancrage s’ouvre',
      evidence: shown({
        kind: 'chapter',
        chapter: 378,
        label: 'ch. 378 — la pièce brûlée l’est définitivement',
      }),
      conditions: [effectIsLive('effectId', 'Le réseau de portails existe')],
      effects: [
        // Canonical invalidation: not a cooldown, a permanent loss.
        setEffectState({
          state: 'ENDED',
          attributes: { burned: true, reason: 'anchor-door-opened' },
        }),
      ],
      hint: 'La pièce est perdue définitivement',
    },
  },

  ui: { componentKey: 'PortalNetworkView' },

  interactionManifest: buildManifest('luini-spatial-teleportation', {
    inputMode: 'TARGET_SELECTION',
    allowedTargets: ['LOCATION'],
    overlays: ['TRAJECTORY', 'RANGE'],
    entryActions: ['anchor', 'open'],
    requiredState: ['isConscious', 'canUseNen'],
    customComponent: 'PortalNetworkView',
  }),
})
