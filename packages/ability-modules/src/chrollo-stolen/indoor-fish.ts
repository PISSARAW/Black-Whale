import {
  shown,
  bodyState,
  buildManifest,
  canUseNen,
  constraint,
  defineAbility,
  effectIsLive,
  isConscious,
  locationIsSealed,
  param,
  requiresParameter,
  setEffectState,
  spawnNenEntity,
  zone,
} from '@black-whale/ability-sdk'

/**
 * Indoor Fish — stolen from an unnamed user
 *
 * The mirror image of Luini: where Luini needs a sealed room to open portals,
 * these fish need one to exist at all. Opening the room ends the effect, and the
 * wounds they inflict are painless until it does.
 */
export const indoorFish = defineAbility({
  id: 'indoor-fish',
  name: 'Indoor Fish',
  owner: 'chrollo-lucilfer',
  category: 'conjurer',

  site: {
    kind: 'devour',
    instruction:
      'Click page copy to let the fish consume its words while the layout remains eerily intact until Zetsu.',
    rule: 'Indoor Fish eat flesh only inside a sealed room; victims feel nothing and remain alive until the ability ends.',
    cost: 'Enclosed active page',
    color: '#78b6c9',
    action: 'Release the fish indoors',
  },

  conditions: [canUseNen(), isConscious()],

  targets: [zone()],

  cost: { label: 'Une pièce close, la page ouverte et maintenue', amount: 1, unit: 'pièce close' },

  actions: {
    release: {
      label: 'Lâcher les poissons',
      evidence: shown({
        kind: 'chapter',
        chapter: 97,
        label: 'les poissons ne survivent que dans une pièce close',
      }),
      conditions: [
        requiresParameter('locationId', 'Une pièce est choisie'),
        locationIsSealed('La pièce est complètement close'),
      ],
      effects: [
        spawnNenEntity({
          reuseExisting: true,
          id: (ctx) => `indoor-fish-${param(ctx, 'locationId') ?? 'room'}`,
          kind: 'CONSTRUCT',
          label: 'Poissons squelettiques',
          metadata: { survivesOnlyInSealedRoom: true },
        }),
        constraint({
          rules: [
            'Les poissons ne survivent que dans une pièce entièrement close.',
            'Les morsures sont indolores tant que l’effet dure.',
            'L’ouverture de la pièce met fin à la capacité.',
          ],
          attributes: (ctx) => ({ locationId: param(ctx, 'locationId'), painless: true }),
        }),
      ],
    },

    'release-in-the-open': {
      label: 'Lâcher les poissons à l’air libre',
      refusal: 'Hors d’une pièce entièrement close, les poissons n’existent pas',
    },

    'feel-the-bite': {
      label: 'Sentir les morsures',
      refusal: 'Les morsures sont indolores tant que l’effet dure : la victime ne sent rien',
    },

    'room-opened': {
      label: 'La pièce s’ouvre',
      evidence: shown({
        kind: 'chapter',
        chapter: 97,
        label: 'l’ouverture met fin à la capacité et rend les blessures',
      }),
      conditions: [effectIsLive('effectId', 'Les poissons sont lâchés')],
      effects: [
        setEffectState({ state: 'ENDED', attributes: { reason: 'room-opened' } }),
        (ctx) => {
          const victims = ctx.worldState?.effects[param(ctx, 'effectId') ?? '']?.targets ?? []
          return victims.flatMap((victim) => {
            const body = Object.values(ctx.worldState?.entities ?? {}).find(
              (e) => e.kind === 'BODY' && e.originalCharacterId === victim.id,
            )
            if (!body || ctx.worldState?.bodyStates[body.id] === 'DEAD') return []
            return bodyState({ bodyId: body.id, state: 'INJURED' })(ctx)
          })
        },
      ],
      hint: 'Les blessures différées deviennent effectives',
    },
  },

  ui: { componentKey: 'RuleZonePanel' },

  interactionManifest: buildManifest('indoor-fish', {
    inputMode: 'TARGET_SELECTION',
    allowedTargets: ['LOCATION', 'CHARACTER'],
    overlays: ['RANGE'],
    entryActions: ['release'],
    requiredState: ['isConscious', 'canUseNen'],
    customComponent: 'RuleZonePanel',
  }),
})
