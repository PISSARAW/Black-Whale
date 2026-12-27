import type { AbilityContext } from '@black-whale/nen-engine'
import {
  condition,
  requiresParameter,
  buildManifest,
  canUseNen,
  controlLink,
  defineAbility,
  effectIsLive,
  isConscious,
  knowledgeGrant,
  param,
  person,
  asserted,
  setEffectState,
  shown,
} from '@black-whale/ability-sdk'

function planted(ctx: AbilityContext) {
  return Object.values(ctx.worldState?.effects ?? {}).filter(
    (e) =>
      e.abilityId === ctx.abilityId &&
      e.source.id === ctx.actorId &&
      e.kind === 'CONTROL_LINK' &&
      e.state === 'ACTIVE',
  )
}

/**
 * Black Voice — inherited from Shalnark
 *
 * Total control through a planted antenna, and a second antenna held as a
 * threat. The interesting event is not the control but the revocation: Shalnark
 * dies, the page dies, and the timeline shows it.
 */
export const blackVoice = defineAbility({
  id: 'black-voice',
  name: 'Black Voice',
  owner: 'chrollo-lucilfer',
  category: 'manipulator',

  site: {
    kind: 'puppet',
    instruction:
      'Plant an antenna on a button or link. Click the same control to issue an order. A second antenna can control another target.',
    rule: 'The antenna grants total remote control until removed or the target is destroyed.',
    cost: 'One antenna and one controller',
    color: '#7f92b8',
    action: 'Plant an antenna',
  },

  conditions: [canUseNen(), isConscious()],

  targets: [person()],

  cost: { label: 'Une antenne implantée par cible contrôlée', amount: 1, unit: 'antenne' },

  actions: {
    'plant-antenna': {
      label: 'Planter une antenne',
      evidence: shown({
        kind: 'chapter',
        chapter: 351,
        label: 'ch. 351 — l’antenne plantée dans la nuque',
      }),
      conditions: [
        condition('person', 'Une seule personne par antenne', (ctx) =>
          ctx.targets.length === 1 && ctx.targetRefs?.[0]?.kind === 'CHARACTER' ? 'MET' : 'UNMET',
        ),
        condition('free', 'La cible ne subit pas déjà une manipulation', (ctx) =>
          Object.values(ctx.worldState?.effects ?? {}).some(
            (e) =>
              e.kind === 'CONTROL_LINK' &&
              e.state === 'ACTIVE' &&
              e.attributes.mode === 'control' &&
              e.targets.some((t) => t.id === ctx.targets[0]),
          )
            ? 'UNMET'
            : 'MET',
        ),
        condition('antennas', 'Deux antennes au maximum', (ctx) =>
          planted(ctx).length < 2 ? 'MET' : 'UNMET',
        ),
      ],
      effects: [
        controlLink({
          vector: 'antenna',
          mode: 'control',
          attributes: {
            rules: [
              'Le contrôle est total et se commande par téléphone.',
              'Une seconde antenne sert de menace.',
            ],
          },
        }),
      ],
    },

    'threaten-with-a-second': {
      label: 'Menacer d’une seconde antenne',
      // Canon uses the antenna as leverage before it is ever planted.
      evidence: shown({
        kind: 'chapter',
        chapter: 351,
        label: 'ch. 351 — la seconde antenne brandie comme menace',
      }),
      conditions: [
        condition('spare', 'Une antenne implantée, la seconde en réserve', (ctx) =>
          planted(ctx).length === 1 && ctx.targets.length === 1 ? 'MET' : 'UNMET',
        ),
      ],
      effects: [
        knowledgeGrant({
          factId: (ctx) => `threat:second-antenna:${ctx.targets[0] ?? 'target'}`,
          state: 'KNOWN',
        }),
      ],
    },

    'command-by-phone': {
      label: 'Commander par téléphone',
      evidence: shown({
        kind: 'chapter',
        chapter: 351,
        label: 'ch. 351 — l’ordre passe par le combiné, à distance',
      }),
      conditions: [
        effectIsLive('effectId', 'Une antenne est plantée'),
        requiresParameter('order', 'Un ordre est donné'),
        condition('antenna-target', 'La cible porte cette antenne', (ctx) =>
          ctx.targets.length === 1 &&
          ctx.worldState?.effects[param(ctx, 'effectId') ?? '']?.targets.some(
            (t) => t.id === ctx.targets[0],
          )
            ? 'MET'
            : 'UNMET',
        ),
      ],
      effects: [
        setEffectState({
          state: 'ACTIVE',
          attributes: (ctx) => ({ lastOrder: param(ctx, 'order'), vector: 'phone' }),
        }),
      ],
    },

    'remove-antenna': {
      label: 'Retirer l’antenne',
      evidence: asserted({ kind: 'other', label: 'Le contrôle exige le maintien de l’antenne.' }),
      conditions: [effectIsLive('effectId', 'Une antenne est plantée')],
      effects: [setEffectState({ state: 'ENDED' })],
    },
    'command-without-antenna': {
      label: 'Commander sans antenne',
      refusal: 'Sans antenne plantée, le combiné ne commande personne',
    },

    command: {
      label: 'Donner un ordre',
      evidence: shown({
        kind: 'chapter',
        chapter: 351,
        label: 'ch. 351 — le corps de la cible exécute l’ordre reçu',
      }),
      conditions: [
        effectIsLive('effectId', 'Une antenne est plantée'),
        requiresParameter('order', 'Un ordre est donné'),
        condition('antenna-target', 'La cible porte cette antenne', (ctx) =>
          ctx.targets.length === 1 &&
          ctx.worldState?.effects[param(ctx, 'effectId') ?? '']?.targets.some(
            (t) => t.id === ctx.targets[0],
          )
            ? 'MET'
            : 'UNMET',
        ),
      ],
      // The controller acts with the target's body: actorId stays Chrollo.
      effects: [
        setEffectState({
          state: 'ACTIVE',
          attributes: (ctx) => ({ lastOrder: param(ctx, 'order'), actingBodyId: ctx.targets[0] }),
        }),
      ],
    },
  },

  ui: { componentKey: 'AntennaControl' },

  interactionManifest: buildManifest('black-voice', {
    inputMode: 'TARGET_SELECTION',
    allowedTargets: ['CHARACTER', 'BODY', 'OBJECT'],
    overlays: ['CONTROL_LINK'],
    entryActions: ['plant-antenna'],
    requiredState: ['isConscious', 'canUseNen'],
    customComponent: 'AntennaControl',
  }),
})
