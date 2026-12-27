import {
  condition,
  param,
  buildManifest,
  canUseNen,
  controlLink,
  declaredFlag,
  defineAbility,
  effect,
  effectIsLive,
  masked,
  person,
  requiresTarget,
  setEffectState,
  shown,
  spawnNenEntity,
} from '@black-whale/ability-sdk'

const BEAST_ID = 'momoze-guardian-spider'

/**
 * Momoze's guardian — "Are you free?"
 *
 * A beast that asks, over and over, until somebody says yes; the agreement puts
 * a spider in their ear. Hanzo, standing guard, sees nothing — the beast only
 * emits events visible to Nen perspectives, which is what makes Momoze's death
 * (ch. 390) a locked-room mystery the investigation mode can actually pose.
 */
const drainAura = effect({
  kind: 'AURA_MODIFIER',
  targets: (ctx) => [{ id: ctx.actorId, kind: 'CHARACTER' }],
  attributes: { drain: true, source: BEAST_ID },
})
export const momozeGuardianSolicitation = defineAbility({
  id: 'momoze-guardian-solicitation',
  name: 'Are You Free?',
  owner: 'prince-momoze',
  category: 'unknown',

  site: {
    kind: 'solicitation',
    instruction:
      'Ask a target and touch it again for yes; every target left unanswered keeps being pestered, and only one body can be held at a time.',
    rule: 'Only an affirmative answer lets the spider enter the ear and manipulate the victim using their own aura.',
    cost: 'Repeated solicitation · explicit yes · heavy host fatigue',
    color: '#e8a9a1',
    action: 'Ask “Are you free?”',
  },

  conditions: [canUseNen()],

  targets: [person()],

  actions: {
    solicit: {
      label: 'Solliciter',
      evidence: shown({
        kind: 'chapter',
        chapter: 361,
        label: 'ch. 361 — la bête répète son offre',
      }),
      gyo: 'la bête gardienne et l’offre qu’elle répète, invisible aux non-utilisateurs',
      conditions: [requiresTarget('Une cible est sollicitée')],
      effects: [
        spawnNenEntity({
          id: BEAST_ID,
          kind: 'NEN_ENTITY',
          label: 'Bête gardienne de Momoze',
          metadata: { visibleTo: 'nen-users-only' },
        }),
        // Dormant and masked: the offer is standing, and nobody without Nen can
        // see it being made.
        masked(
          effect({
            kind: 'CUSTOM',
            discriminator: 'solicitation',
            state: 'DORMANT',
            attributes: {
              rules: [
                'La bête répète sa sollicitation jusqu’à obtenir un accord.',
                'L’accord insère une araignée dans l’oreille de la cible.',
              ],
            },
          }),
        ),
      ],
    },

    accept: {
      label: 'La cible accepte',
      evidence: shown({
        kind: 'chapter',
        chapter: 361,
        label: 'ch. 361 — l’accord donné, l’araignée entre dans l’oreille',
      }),
      conditions: [
        effectIsLive('effectId', 'Une sollicitation est en cours'),
        condition('host', 'La personne sollicitée accepte sa propre offre', (ctx) => {
          const offer = ctx.worldState?.effects[param(ctx, 'effectId') ?? '']
          return offer?.state === 'DORMANT' &&
            ctx.targets.length === 1 &&
            offer.targets[0]?.id === ctx.targets[0]
            ? 'MET'
            : 'UNMET'
        }),
        declaredFlag('consented', true, 'La cible a donné son accord'),
      ],
      effects: [
        setEffectState({ state: 'TRIGGERED', attributes: { consented: true } }),
        controlLink({ vector: 'spider', mode: 'control' }),
        drainAura,
      ],
      cost: { label: 'Drain d’aura continu', unit: 'aura' },
    },

    drain: {
      label: 'Poursuivre le drain',
      evidence: shown({
        kind: 'chapter',
        chapter: 361,
        label: 'ch. 361 — coût en aura de la possession',
      }),
      conditions: [
        effectIsLive(),
        condition('spider', 'Le contrôle par l’araignée est actif', (ctx) => {
          const link = ctx.worldState?.effects[param(ctx, 'effectId') ?? '']
          return link?.kind === 'CONTROL_LINK' &&
            link.state === 'ACTIVE' &&
            link.attributes.vector === 'spider'
            ? 'MET'
            : 'UNMET'
        }),
      ],
      effects: [drainAura],
      cost: { label: 'Aura de la porteuse', unit: 'aura' },
    },

    'force-consent': {
      label: 'Passer outre le refus',
      refusal: 'La bête sollicite : sans accord, l’araignée n’entre pas',
      evidence: shown({
        kind: 'chapter',
        chapter: 361,
        label: 'ch. 361 — l’offre est répétée, jamais imposée',
      }),
    },

    'be-seen-by-a-non-user': {
      label: 'Être vue par un non-utilisateur',
      refusal: 'La bête n’existe que dans les perspectives Nen : la garde ne voit rien',
    },
  },

  ui: { componentKey: 'GuardianBeastView' },

  interactionManifest: buildManifest('momoze-guardian-solicitation', {
    inputMode: 'SEQUENCE',
    allowedTargets: ['CHARACTER', 'LOCATION'],
    overlays: ['CONTROL_LINK', 'AURA'],
    entryActions: ['solicit'],
    requiredState: ['canUseNen'],
    customComponent: 'GuardianBeastView',
  }),
})
