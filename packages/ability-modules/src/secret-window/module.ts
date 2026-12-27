import type { AbilityContext } from '@black-whale/nen-engine'
import {
  asserted,
  condition,
  param,
  unrevealed,
  buildManifest,
  canUseNen,
  controlLink,
  defineAbility,
  isConscious,
  knowledgeGrant,
  moveEntity,
  requiresParameter,
  shown,
  spawnNenEntity,
  zone,
  person,
} from '@black-whale/ability-sdk'

const OWL_IDS = ['secret-window-owl', 'secret-window-follow', 'secret-window-third'] as const
function deployed(ctx: AbilityContext, id: string) {
  return Object.values(ctx.worldState?.effects ?? {}).some(
    (e) =>
      e.abilityId === ctx.abilityId &&
      e.source.id === ctx.actorId &&
      e.kind === 'CONTROL_LINK' &&
      e.state === 'ACTIVE' &&
      e.targets.some((t) => t.id === id),
  )
}
function available(id: string) {
  return condition('owl-free', 'Ce hibou est disponible', (ctx) =>
    deployed(ctx, id) ? 'UNMET' : 'MET',
  )
}
function observations(ctx: AbilityContext) {
  const id = param(ctx, 'owlId')
  if (!id || !deployed(ctx, id)) return []
  return Object.values(ctx.worldState?.knowledgeByObserver[id] ?? {}).filter(
    (record) => record.state === 'KNOWN',
  )
}

export const secretWindow = defineAbility({
  id: 'secret-window',
  name: 'Secret Window',
  owner: 'musse',
  category: 'conjurer',

  site: {
    kind: 'surveillance',
    instruction:
      'Listen through a barrier or touch a target to follow them. The third owl’s function remains unknown.',
    rule: 'Only observations made by the selected owl can be replayed. Timers and random deployment are game adaptations.',
    cost: 'Touch for the tracking owl',
    color: '#a8b7d8',
    action: 'Attach the owl',
  },

  arena: {
    effect: 'enhance',
    cost: 8,
    persistent: true,
    condition: 'attach-owl-to-target',
    risk: 'observer-is-exposed',
    mechanic: 'surveillance',
  },

  conditions: [canUseNen(), isConscious()],

  targets: [zone(), person()],

  actions: {
    'deploy-wandering': {
      cost: { label: 'Hibou d’écoute', amount: 1, unit: 'capacité' },
      label: 'Écouter à travers une cloison',
      evidence: shown({ kind: 'chapter', chapter: 373, label: 'Écoute à travers les obstacles' }),
      conditions: [available(OWL_IDS[0])],
      effects: [
        spawnNenEntity({
          id: OWL_IDS[0],
          kind: 'NEN_ENTITY',
          label: 'Hibou d’écoute',
          metadata: { hearsThroughWalls: true },
        }),
        controlLink({
          vector: 'owl',
          mode: 'listen',
          targets: () => [{ id: OWL_IDS[0], kind: 'NEN_ENTITY' }],
        }),
      ],
    },
    'deploy-shoulder': {
      cost: { label: 'Hibou de suivi', amount: 1, unit: 'capacité' },
      label: 'Suivre une personne au toucher',
      evidence: shown({ kind: 'chapter', chapter: 373, label: 'Musse touche Camilla' }),
      conditions: [
        available(OWL_IDS[1]),
        condition('touch', 'Une personne a été touchée', (ctx) =>
          ctx.parameters?.touched === true &&
          ctx.targets.length === 1 &&
          ctx.worldState?.entities[ctx.targets[0]!]?.kind === 'CHARACTER' &&
          ctx.targets[0] !== ctx.actorId
            ? 'MET'
            : 'UNMET',
        ),
      ],
      effects: [
        spawnNenEntity({ id: OWL_IDS[1], kind: 'NEN_ENTITY', label: 'Hibou de suivi' }),
        controlLink({
          vector: 'owl',
          mode: 'observe',
          attributes: (ctx) => ({ subjectId: ctx.targets[0] }),
          targets: () => [{ id: OWL_IDS[1], kind: 'NEN_ENTITY' }],
        }),
      ],
    },
    'deploy-random': {
      label: 'Troisième hibou',
      evidence: asserted({ kind: 'other', label: 'Sa fonction reste inconnue' }),
      conditions: [unrevealed('third-owl', 'Fonction du troisième hibou inconnue')],
      effects: [],
    },
    perch: {
      label: 'Poster le hibou d’écoute',
      evidence: asserted({ kind: 'other', label: 'Position d’écoute' }),
      conditions: [
        condition('deployed', 'Hibou d’écoute actif', (ctx) =>
          deployed(ctx, OWL_IDS[0]) ? 'MET' : 'UNMET',
        ),
        requiresParameter('locationId', 'Une pièce est choisie'),
      ],
      effects: [moveEntity({ entity: () => ({ id: OWL_IDS[0], kind: 'NEN_ENTITY' }) })],
    },
    replay: {
      label: 'Revoir les observations',
      evidence: asserted({ kind: 'other', label: 'Consultation des observations de la scène' }),
      conditions: [
        requiresParameter('owlId', 'Un hibou est choisi'),
        condition('recorded', 'Ce hibou a recueilli des informations', (ctx) =>
          observations(ctx).length ? 'MET' : 'UNMET',
        ),
      ],
      effects: [
        (ctx) =>
          observations(ctx).flatMap(({ factId }) =>
            knowledgeGrant({ factId, state: 'KNOWN' })(ctx),
          ),
      ],
    },
  },

  ui: { componentKey: 'OwlScreenWall' },

  interactionManifest: buildManifest('secret-window', {
    inputMode: 'TARGET_SELECTION',
    allowedTargets: ['LOCATION', 'EVENT', 'CHARACTER'],
    overlays: ['CONTROL_LINK', 'RANGE'],
    entryActions: ['deploy-wandering', 'deploy-shoulder', 'deploy-random'],
    requiredState: ['isConscious', 'canUseNen'],
    perspectiveTransition: {
      canChangeBody: false,
      canChangeConsciousness: false,
      canFollowAura: true,
    },
    customComponent: 'OwlScreenWall',
  }),

  // No static wheel: it is derived from the actions above, so a use that is
  // added — or refused — can never be missing from the wheel.
})

export const SECRET_WINDOW_OWL_IDS = OWL_IDS
