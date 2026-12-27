import {
  asserted,
  attributeCounter,
  auraModifier,
  buildManifest,
  canUseNen,
  constraint,
  defineAbility,
  effect,
  effectIsLive,
  effectAttribute,
  hypothesis,
  condition,
  isConscious,
  knowledgeGrant,
  listParam,
  moveEntity,
  numberParam,
  param,
  person,
  portal,
  requiresParameter,
  requiresTarget,
  self,
  setEffectState,
  shown,
  zone,
} from '@black-whale/ability-sdk'

/** Canon: the vehicle carries up to five passengers, whose aura is the fuel. */
const PASSENGER_CAPACITY = 5

/**
 * Vehicle transformation — Kurton
 *
 * A body that becomes a boat or a car, burning its passengers' aura to move.
 * A potential escape route by sea if canon ever goes there; for now the module
 * records the capacity and the fuel, which is what a plan needs to be honest.
 */
export const kurtonVehicleTransformation = defineAbility({
  id: 'kurton-vehicle-transformation',
  name: 'Transformation into a boat or vehicle',
  owner: 'kurton',
  category: 'conjurer',

  site: {
    kind: 'vehicle',
    instruction:
      'Board up to five page passengers, then click one passenger again to launch the whole convoy on their shared aura.',
    rule: 'Kurton becomes a vehicle whose capacity is five and whose fuel is supplied symbiotically by its passengers.',
    cost: 'Shared passenger aura · five-seat limit',
    color: '#f2a65a',
    action: 'Board a passenger',
  },

  conditions: [canUseNen(), isConscious()],

  targets: [self()],

  cost: { label: 'Aura des passagers consommée comme carburant', unit: 'aura' },

  actions: {
    transform: {
      label: 'Se transformer',
      evidence: asserted({ kind: 'other', label: 'la capacité change son corps en véhicule' }),
      conditions: [
        requiresParameter('vehicle', 'La forme du véhicule est choisie'),
        condition('passengers', 'Voiture ou bateau, cinq passagers au maximum', (ctx) => {
          const ids = listParam(ctx, 'passengerIds')
          if (!['boat', 'car'].includes(param(ctx, 'vehicle') ?? '')) return 'UNMET'
          if (ids.length > PASSENGER_CAPACITY || ids.includes(ctx.actorId)) return 'UNMET'
          return new Set(ids).size === ids.length ? 'MET' : 'UNMET'
        }),
      ],
      effects: [
        effect({
          kind: 'CUSTOM',
          discriminator: 'vehicle',
          attributes: (ctx) => ({
            vehicle: param(ctx, 'vehicle'),
            capacity: PASSENGER_CAPACITY,
            passengerIds: listParam(ctx, 'passengerIds'),
            fuel: 'passenger-aura',
          }),
        }),
      ],
    },

    'board-a-sixth-passenger': {
      label: 'Embarquer un sixième passager',
      refusal: 'Cinq places : au-delà, le véhicule ne prend personne',
      evidence: asserted({
        kind: 'other',
        label: 'la capacité de cinq est donnée avec la capacité',
      }),
    },

    travel: {
      label: 'Se déplacer',
      evidence: asserted({
        kind: 'other',
        label: 'les passagers fournissent le carburant du trajet',
      }),
      conditions: [
        effectIsLive('effectId', 'Kurton est transformé'),
        condition('fuel', 'Les passagers fournissent leur aura', (ctx) => {
          const ids = ctx.worldState?.effects[param(ctx, 'effectId') ?? '']?.attributes.passengerIds
          return Array.isArray(ids) && ids.length && (numberParam(ctx, 'distance') ?? 1) > 0
            ? 'MET'
            : 'UNMET'
        }),
        requiresParameter('locationId', 'Une destination est choisie'),
      ],
      effects: [
        moveEntity({ entity: (ctx) => ctx.actor ?? { id: ctx.actorId, kind: 'CHARACTER' } }),
        (ctx) => {
          const ids = ctx.worldState?.effects[param(ctx, 'effectId') ?? '']?.attributes.passengerIds
          if (!Array.isArray(ids)) return []
          return ids.flatMap((id) => moveEntity({ entity: { id, kind: 'CHARACTER' } })(ctx))
        },
        attributeCounter({
          increments: (ctx) => ({ fuelSpent: numberParam(ctx, 'distance') ?? 1 }),
        }),
      ],
    },

    revert: {
      label: 'Reprendre forme humaine',
      evidence: asserted({
        kind: 'other',
        label: 'la forme humaine revient quand la course est finie',
      }),
      conditions: [effectIsLive('effectId', 'Kurton est transformé')],
      effects: [setEffectState({ state: 'ENDED' })],
    },
  },

  ui: { componentKey: 'VehicleView' },

  interactionManifest: buildManifest('kurton-vehicle-transformation', {
    inputMode: 'TARGET_SELECTION',
    allowedTargets: ['CHARACTER', 'LOCATION'],
    overlays: ['TRAJECTORY', 'RANGE'],
    entryActions: ['transform'],
    requiredState: ['isConscious', 'canUseNen'],
    customComponent: 'VehicleView',
  }),
})

/**
 * Transport portals — Tokarine
 *
 * Logistics rather than combat: relay points for the expedition's goods. Off the
 * ship, so it shares the portal component and adds nothing to it beyond a
 * manifest of what is being moved.
 */
const relayDestination = condition('relay-destination', 'Arrivée du relais ouvert', (ctx) =>
  param(ctx, 'locationId') && effectAttribute(ctx, 'toLocationId') === param(ctx, 'locationId')
    ? 'MET'
    : 'UNMET',
)
export const transportPortals = defineAbility({
  id: 'transport-portals',
  name: 'Transport Portals',
  owner: 'tokarine',
  category: 'emitter',

  site: {
    kind: 'relay',
    instruction:
      'Load sections and advance each through three visible relay stages into recoverable transport storage without teleporting.',
    rule: 'The ability transports limited cargo between expedition relays but explicitly cannot teleport it.',
    cost: 'Low capacity · staged transport',
    color: '#e2b86e',
    action: 'Load cargo at relay one',
  },

  conditions: [canUseNen(), isConscious()],

  targets: [zone()],

  cost: { label: 'Cargaison limitée, transportée par étapes entre relais', unit: 'trajets' },

  actions: {
    'open-relay': {
      label: 'Ouvrir un relais',
      evidence: asserted({ kind: 'other', label: 'les relais logistiques de l’expédition' }),
      conditions: [
        requiresParameter('fromLocationId', 'Un point de départ est choisi'),
        requiresParameter('locationId', 'Un point d’arrivée est choisi'),
      ],
      effects: [portal({ attributes: { purpose: 'logistics', network: 'expedition-relays' } })],
    },

    'ship-in-one-hop': {
      label: 'Expédier d’un seul trajet',
      refusal: 'Le transport se fait par étapes, de relais en relais',
      evidence: asserted({ kind: 'other', label: 'la logistique décrite avec la capacité' }),
    },

    'ship-a-person': {
      label: 'Expédier une personne',
      evidence: hypothesis('un relais employé pour autre chose que du fret'),
      conditions: [
        effectIsLive('effectId', 'Un relais est ouvert'),
        relayDestination,
        condition('passenger', 'Le passager est une personne', (ctx) =>
          ctx.worldState?.entities[param(ctx, 'cargoId') ?? '']?.kind === 'CHARACTER'
            ? 'MET'
            : 'UNMET',
        ),
      ],
      effects: [
        moveEntity({ entity: (ctx) => ({ id: param(ctx, 'cargoId')!, kind: 'CHARACTER' }) }),
      ],
    },

    ship: {
      label: 'Expédier des marchandises',
      evidence: asserted({ kind: 'other', label: 'la cargaison passe de relais en relais' }),
      conditions: [
        effectIsLive('effectId', 'Un relais est ouvert'),
        relayDestination,
        condition('cargo', 'Seul le fret passe par le relais', (ctx) =>
          ctx.worldState?.entities[param(ctx, 'cargoId') ?? '']?.kind === 'OBJECT'
            ? 'MET'
            : 'UNMET',
        ),
      ],
      effects: [
        moveEntity({
          entity: (ctx) => ({ id: param(ctx, 'cargoId') ?? 'cargo', kind: 'OBJECT' }),
        }),
      ],
    },
  },

  ui: { componentKey: 'PortalNetworkView' },

  interactionManifest: buildManifest('transport-portals', {
    inputMode: 'TARGET_SELECTION',
    allowedTargets: ['LOCATION', 'OBJECT'],
    overlays: ['TRAJECTORY', 'RANGE'],
    entryActions: ['open-relay'],
    requiredState: ['isConscious', 'canUseNen'],
    customComponent: 'PortalNetworkView',
  }),
})

/**
 * Aura projectile — Theta
 *
 * A single weak shot whose point is not the damage: it is a Zetsu test on
 * Tserriednich, and what it produces is knowledge — she learns how much control
 * the prince already has, and keeps it to herself.
 */
export const thetaAuraProjectile = defineAbility({
  id: 'theta-aura-projectile',
  name: 'Aura Projectile',
  owner: 'theta',
  category: 'emitter',

  site: {
    kind: 'training-shot',
    instruction:
      'Select a target to seal its action in Zetsu; holding perfectly still for three seconds restores it after the controlled shot.',
    rule: 'Theta fires a controlled aura projectile to test whether a student can maintain complete Zetsu under pressure.',
    cost: 'Three seconds of flawless concentration',
    color: '#8fe3f0',
    action: 'Choose a Zetsu trainee',
  },

  conditions: [canUseNen(), isConscious()],

  targets: [person()],

  cost: { label: 'Trois secondes de concentration sans faille', amount: 3, unit: 'secondes' },

  actions: {
    'restore-after-the-shot': {
      label: 'Rendre l’action après le tir',
      evidence: shown({
        kind: 'chapter',
        chapter: 385,
        label: 'ch. 385 — trois secondes d’immobilité parfaite, puis on reprend',
      }),
      conditions: [effectIsLive()],
      effects: [setEffectState({ state: 'ENDED', attributes: { restoredAfterSeconds: 3 } })],
    },

    'keep-what-she-learned': {
      label: 'Garder l’information pour soi',
      // The shot's real output: Theta knows what the prince can do, and nobody
      // else does — the exact shape Predator's sole-observer condition wants.
      evidence: shown({
        kind: 'chapter',
        chapter: 385,
        label: 'ch. 385 — elle ne rapporte pas ce qu’elle a compris',
      }),
      effects: [
        knowledgeGrant({
          factId: (ctx) => `nen-control-level:${ctx.targets[0] ?? 'student'}`,
          state: 'KNOWN',
          confidence: 0.9,
        }),
      ],
    },

    'test-a-hostile-target': {
      label: 'Employer le tir comme attaque',
      refusal: 'Le projectile est faible : c’est un exercice, pas une arme',
    },

    test: {
      label: 'Tester l’élève',
      evidence: shown({
        kind: 'chapter',
        chapter: 385,
        label: 'ch. 385 — le tir d’exercice sur le prince en Zetsu',
      }),
      conditions: [
        requiresTarget('Un élève est testé'),
        condition('student-zetsu', 'L’élève maintient le Zetsu', (ctx) => {
          if (ctx.targets.length !== 1 || ctx.targets[0] === ctx.actorId) return 'UNMET'
          const mode = ctx.worldState?.entities[ctx.targets[0]!]?.metadata?.auraState
          if (mode !== undefined) return mode === 'ZETSU' ? 'MET' : 'UNMET'
          const declared = ctx.parameters?.targetInZetsu
          return zetsuDeclaration(declared)
        }),
      ],
      effects: [
        auraModifier({ mode: 'PROJECTILE', strength: 'weak', purpose: 'zetsu-exercise' }),
        constraint({ rules: ['L’exercice se déroule en Zetsu.'] }),
        // The real output: Theta now knows what the prince can do, and nobody
        // else does — which is exactly the shape Predator's condition looks for.
        knowledgeGrant({
          factId: (ctx) => `nen-control-level:${ctx.targets[0] ?? 'student'}`,
          state: 'KNOWN',
          confidence: 0.9,
        }),
      ],
    },
  },

  ui: { componentKey: 'ZetsuTestView' },

  interactionManifest: buildManifest('theta-aura-projectile', {
    inputMode: 'TARGET_SELECTION',
    allowedTargets: ['CHARACTER'],
    overlays: ['TRAJECTORY', 'AURA'],
    entryActions: ['test'],
    requiredState: ['isConscious', 'canUseNen'],
    customComponent: 'ZetsuTestView',
  }),
})

function zetsuDeclaration(value: unknown) {
  return value === undefined ? 'UNKNOWN' : value === true ? 'MET' : 'UNMET'
}
