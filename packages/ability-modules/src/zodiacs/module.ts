import { readPoem } from './poem.js'
import {
  asserted,
  condition,
  effectAttribute,
  buildManifest,
  canUseNen,
  defineAbility,
  effect,
  effectIsLive,
  isConscious,
  numberParam,
  param,
  person,
  requiresParameter,
  requiresTarget,
  self,
  setEffectState,
  shown,
  zone,
} from '@black-whale/ability-sdk'

export { SAIYU_MONKEYS, saiyuPriestStaff, saiyuThreeMonkeys } from './saiyu.js'

/**
 * Great Hiker — Basho
 *
 * The poem is the ability: its quality and its seasonal word decide the power,
 * and both are stored so the effect can explain itself in the terms the manga
 * uses.
 */
const writePoem = {
  conditions: [requiresParameter('haiku', 'Un haïku est écrit')],
  effects: [
    effect({
      kind: 'CUSTOM',
      discriminator: 'haiku',
      attributes: (ctx) => {
        const haiku = param(ctx, 'haiku')!
        return { haiku, ...readPoem(haiku), quality: numberParam(ctx, 'quality') }
      },
    }),
  ],
}
export const greatHaiku = defineAbility({
  id: 'great-haiku',
  name: 'Great Hiker',
  owner: 'basho',
  category: 'specialist',

  site: {
    kind: 'poetry',
    instruction:
      'Select three pieces of page copy; a word of light purifies what it names, a word of fire burns it, and a poem with neither does nothing.',
    rule: 'The result grows stronger when the three selected lines form a convincing poem.',
    cost: 'Three lines · quality determines power',
    color: '#e7c873',
    action: 'Choose the first line',
  },

  conditions: [canUseNen(), isConscious()],

  targets: [zone(), person()],

  cost: { label: 'Trois vers — leur qualité fixe la puissance', amount: 3, unit: 'vers' },

  actions: {
    compose: {
      label: 'Écrire un haïku',
      evidence: asserted({ kind: 'other', label: 'trois vers, dont la qualité fixe la puissance' }),
      ...writePoem,
    },

    'compose-without-a-season-word': {
      label: 'Écrire sans mot de saison',
      ...writePoem,
      conditions: [
        ...writePoem.conditions,
        condition('no-season', 'Le poème ne contient pas de mot de saison', (ctx) =>
          readPoem(param(ctx, 'haiku') ?? '').enhanced ? 'UNMET' : 'MET',
        ),
      ],
      evidence: shown({
        kind: 'chapter',
        chapter: 402,
        label: 'ch. 402 — le mot de saison amplifie la protection',
      }),
    },

    'invoke-twice': {
      label: 'Invoquer deux fois le même haïku',
      refusal: 'Un poème pour un effet : il faut en écrire un autre',
    },

    invoke: {
      label: 'Invoquer l’effet',
      evidence: asserted({ kind: 'other', label: 'l’effet suit le poème une fois écrit' }),
      conditions: [
        effectIsLive('effectId', 'Un haïku est écrit'),
        condition('unspent', 'Le poème porte une invocation encore disponible', (ctx) =>
          ctx.worldState?.effects[param(ctx, 'effectId') ?? '']?.state === 'ACTIVE' &&
          effectAttribute(ctx, 'invocation')
            ? 'MET'
            : 'UNMET',
        ),
      ],
      effects: [
        setEffectState({
          state: 'TRIGGERED',
          attributes: (ctx) => ({ invokedEffect: effectAttribute(ctx, 'invocation') }),
        }),
      ],
    },
  },

  ui: { componentKey: 'HaikuScroll' },

  interactionManifest: buildManifest('great-haiku', {
    inputMode: 'CUSTOM',
    allowedTargets: ['LOCATION', 'CHARACTER'],
    overlays: ['AURA', 'RANGE'],
    entryActions: ['compose'],
    requiredState: ['isConscious', 'canUseNen'],
    customComponent: 'HaikuScroll',
  }),
})

export { birdManipulation } from './birdManipulation.js'

/**
 * Remote punch — Leorio Paradinight
 *
 * Small and memorable: aura travels through a surface and a fist comes out
 * somewhere chosen. On the map it is a trajectory that ignores the wall it
 * passed through.
 */
export const leorioRemotePunch = defineAbility({
  id: 'leorio-remote-punch',
  name: 'Remote Punch',
  owner: 'leorio-paradinight',
  category: 'emitter',

  site: {
    kind: 'remote-strike',
    instruction:
      'Strike an element and the aura runs along its surface, coming up under another element on that same surface; strike again for another fist.',
    rule: 'Aura travels through a surface and reproduces the punch at a distant point.',
    cost: 'A connected surface and emitted aura',
    color: '#62c6e8',
    action: 'Choose a remote impact',
  },

  conditions: [canUseNen(), isConscious()],

  targets: [person(), self()],

  cost: { label: 'Une surface continue et l’aura émise à travers elle', unit: 'aura' },

  actions: {
    'punch-around-a-corner': {
      label: 'Frapper hors de vue',
      evidence: shown({
        kind: 'chapter',
        chapter: 325,
        label: 'ch. 325 — Leorio frappe ce qu’il ne voit pas directement',
      }),
      conditions: [requiresParameter('surfaceId', 'Une surface est frappée')],
      effects: [
        effect({
          kind: 'CUSTOM',
          discriminator: 'remote-punch-blind',
          attributes: (ctx) => ({ throughSurfaceId: param(ctx, 'surfaceId'), lineOfSight: false }),
        }),
      ],
    },

    'punch-through-a-gap': {
      label: 'Frapper à travers un vide',
      refusal: 'Il faut une surface continue : l’aura ne traverse pas le vide',
      evidence: shown({
        kind: 'chapter',
        chapter: 325,
        label: 'ch. 325 — le coup passe par la matière, pas par l’air',
      }),
    },

    'choose-the-exit-point': {
      label: 'Choisir le point de sortie',
      evidence: shown({
        kind: 'chapter',
        chapter: 325,
        label: 'ch. 325 — le poing ressort là où Leorio l’a décidé',
      }),
      conditions: [requiresParameter('exitPoint', 'Un point de sortie est choisi')],
      effects: [
        effect({
          kind: 'CUSTOM',
          discriminator: 'remote-punch-exit',
          attributes: (ctx) => ({ exitPoint: param(ctx, 'exitPoint') }),
        }),
      ],
    },

    punch: {
      label: 'Frapper à travers une surface',
      evidence: shown({
        kind: 'chapter',
        chapter: 325,
        label: 'ch. 325 — l’uppercut qui traverse la cloison',
      }),
      conditions: [
        requiresTarget('Une cible est visée'),
        requiresParameter('surfaceId', 'Une surface est frappée'),
      ],
      effects: [
        effect({
          kind: 'CUSTOM',
          discriminator: 'remote-punch',
          attributes: (ctx) => ({
            throughSurfaceId: param(ctx, 'surfaceId'),
            exitPoint: param(ctx, 'exitPoint'),
            rules: ['L’aura traverse la surface et ressort au point choisi.'],
          }),
        }),
      ],
    },
  },

  ui: { componentKey: 'RemoteStrikeView' },

  interactionManifest: buildManifest('leorio-remote-punch', {
    inputMode: 'DRAW',
    allowedTargets: ['CHARACTER', 'OBJECT', 'LOCATION'],
    overlays: ['TRAJECTORY'],
    entryActions: ['punch'],
    requiredState: ['isConscious', 'canUseNen'],
    customComponent: 'RemoteStrikeView',
  }),
})
