import {
  buildManifest,
  condition,
  param,
  canUseNen,
  defineAbility,
  hypothesis,
  isConscious,
  moveEntity,
  person,
  requiresTarget,
  shown,
  unrevealed,
} from '@black-whale/ability-sdk'

const destination = condition('destination', 'Lieu de destination valide', (ctx) =>
  ctx.worldState?.entities[param(ctx, 'locationId') ?? '']?.kind === 'LOCATION' ? 'MET' : 'UNMET',
)
const otherPerson = condition('other', 'Déplacer une autre personne', (ctx) =>
  ctx.targets.length === 1 &&
  ctx.targets[0] !== ctx.actorId &&
  ctx.targetRefs?.[0]?.kind === 'CHARACTER'
    ? 'MET'
    : 'UNMET',
)

/**
 * Teleportation — an unnamed stolen ability
 *
 * Moving somebody who did not agree to move, under unknown conditions (Nobunaga,
 * pushed aside). Unnamed in canon, so the module names nothing.
 */
export const chrolloTeleportation = defineAbility({
  id: 'chrollo-teleportation',
  name: 'Teleport',
  owner: 'chrollo-lucilfer',
  category: 'specialist',

  site: {
    kind: 'teleport',
    instruction:
      'Click one element to move it somewhere else on the page; you do not choose where it lands and it is not asked.',
    rule: 'The stolen technique forcibly relocates targets without requiring visible travel.',
    cost: 'Two valid destinations',
    color: '#7dd4d0',
    action: 'Choose the first target',
  },

  conditions: [canUseNen(), isConscious()],

  notes: [
    unrevealed('chrollo-teleport-name', 'Le nom et les conditions de la capacité sont inconnus'),
  ],

  targets: [person()],

  cost: {
    label: 'Une destination valide',
    amount: 1,
    unit: 'destinations',
  },

  actions: {
    displace: {
      label: 'Déplacer une personne',
      evidence: shown({
        kind: 'chapter',
        chapter: 106,
        label: 'ch. 106 — Nobunaga écarté de Hisoka',
      }),
      conditions: [requiresTarget('Une personne est déplacée'), destination, otherPerson],
      effects: [moveEntity({ certainty: 'CONFIRMED', precision: 'EXACT_ROOM' })],
    },

    'displace-self': {
      label: 'Se déplacer soi-même',
      evidence: hypothesis(
        'la capacité tournée vers son porteur — le manga ne la montre que sur autrui',
      ),
      conditions: [destination],
      effects: [
        moveEntity({
          entity: (ctx) => ctx.actor ?? { id: ctx.actorId, kind: 'CHARACTER' },
          certainty: 'CONFIRMED',
        }),
      ],
    },

    'displace-through-a-wall': {
      label: 'Déplacer sans ligne de vue',
      evidence: hypothesis('Le passage à travers un mur reste inconnu.'),
      conditions: [destination, otherPerson],
      effects: [moveEntity({ certainty: 'CONFIRMED', precision: 'EXACT_ROOM' })],
    },

    'displace-without-consent': {
      label: 'Déplacer sans accord',
      evidence: shown({
        kind: 'chapter',
        chapter: 106,
        label: 'ch. 106 — la cible n’a rien à dire',
      }),
      conditions: [destination, otherPerson],
      effects: [moveEntity({ certainty: 'CONFIRMED', precision: 'EXACT_ROOM' })],
    },
  },

  ui: { componentKey: 'PortalNetworkView' },

  interactionManifest: buildManifest('chrollo-teleportation', {
    inputMode: 'TARGET_SELECTION',
    allowedTargets: ['CHARACTER', 'LOCATION'],
    overlays: ['TRAJECTORY'],
    entryActions: ['displace'],
    requiredState: ['isConscious', 'canUseNen'],
    customComponent: 'PortalNetworkView',
  }),
})
