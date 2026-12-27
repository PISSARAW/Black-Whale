import {
  buildManifest,
  param,
  condition,
  canUseNen,
  defineAbility,
  effect,
  effectIsLive,
  isConscious,
  moveEntity,
  object,
  person,
  setEffectState,
  shown,
} from '@black-whale/ability-sdk'

const packageReady = [
  effectIsLive('effectId', 'La cible est enveloppée'),
  condition('destination', 'Une destination existe', (ctx) =>
    ctx.worldState?.entities[param(ctx, 'locationId') ?? '']?.kind === 'LOCATION' ? 'MET' : 'UNMET',
  ),
  condition('contents', 'Le paquet contient cette cible', (ctx) => {
    const wrapped = ctx.worldState?.effects[param(ctx, 'effectId') ?? '']
    return ctx.targets.length === 1 && wrapped?.targets[0]?.id === ctx.targets[0] ? 'MET' : 'UNMET'
  }),
]

/**
 * Fun Fun Cloth — stolen from Owl
 *
 * Transport of an entity by another entity: whatever is wrapped leaves the
 * board — `containedIn` rather than a position — and comes back intact
 * elsewhere. Owl wraps a car in chapter 77. Chrollo uses the stolen cloth in chapter 99.
 */
export const funFunCloth = defineAbility({
  id: 'fun-fun-cloth',
  name: 'Fun Fun Cloth',
  owner: 'chrollo-lucilfer',
  category: 'conjurer',

  site: {
    kind: 'pocket',
    instruction:
      'Click any section to wrap it down to a palm-sized bundle; click the bundle to let it back out at full size, undamaged.',
    rule: 'Anything wrapped by the cloth is reduced and stored without damage.',
    cost: 'Stored targets remain bound',
    color: '#d9d1bd',
    action: 'Wrap and shrink a section',
  },

  conditions: [canUseNen(), isConscious()],

  targets: [person(), object()],

  cost: { label: 'Les cibles rangées restent prisonnières du tissu', unit: 'aura' },

  actions: {
    wrap: {
      label: 'Envelopper',
      evidence: shown({
        kind: 'chapter',
        chapter: 77,
        label: 'ch. 77 — Owl réduit la voiture et son occupant',
      }),
      conditions: [
        condition('one', 'Une cible enveloppée', (ctx) =>
          ctx.targets.length === 1 ? 'MET' : 'UNMET',
        ),
      ],
      effects: [
        effect({
          kind: 'CONSTRAINT',
          discriminator: 'wrapped',
          attributes: (ctx) => ({
            containedIn: `fun-fun-cloth:${ctx.actorId}`,
            miniaturised: true,
            rules: ['La cible est miniaturisée et restituée intacte.'],
          }),
        }),
      ],
    },

    'carry-away': {
      label: 'Emporter le paquet',
      // Transport of an entity by an entity: the target leaves the board and
      // comes back somewhere else, intact.
      evidence: shown({
        kind: 'chapter',
        chapter: 77,
        label: 'ch. 77 — Owl emporte la voiture',
      }),
      conditions: packageReady,
      effects: [
        moveEntity({ certainty: 'CONFIRMED' }),
        moveEntity({
          entity: (ctx) => ctx.actor ?? { id: ctx.actorId, kind: 'CHARACTER' },
          certainty: 'CONFIRMED',
        }),
      ],
    },

    'damage-the-contents': {
      label: 'Abîmer ce qui est enveloppé',
      refusal: 'Ce que le tissu rend, il le rend intact : il transporte, il ne détruit pas',
    },

    unwrap: {
      label: 'Déballer',
      evidence: shown({ kind: 'chapter', chapter: 77, label: 'ch. 77 — la restitution intacte' }),
      conditions: packageReady,
      effects: [
        setEffectState({ state: 'ENDED' }),
        moveEntity({ certainty: 'CONFIRMED', precision: 'EXACT_ROOM' }),
      ],
    },
  },

  ui: { componentKey: 'ContainerView' },

  interactionManifest: buildManifest('fun-fun-cloth', {
    inputMode: 'DRAG',
    allowedTargets: ['CHARACTER', 'BODY', 'OBJECT'],
    overlays: ['RANGE'],
    entryActions: ['wrap'],
    requiredState: ['isConscious', 'canUseNen'],
    customComponent: 'ContainerView',
  }),
})
