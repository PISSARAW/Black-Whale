import {
  asserted,
  buildManifest,
  canUseNen,
  defineAbility,
  effect,
  isConscious,
  object,
  requiresTarget,
  shown,
  spawnNenEntity,
} from '@black-whale/ability-sdk'

/**
 * Gallery Fake — inherited from Kortopi
 *
 * Copies that last a day. Its creator is dead, so on the timeline this page is
 * revoked at Kortopi's death: the world engine does that on its own, and the
 * book's contents change as the reader scrolls.
 */
export const galleryFake = defineAbility({
  id: 'gallery-fake',
  name: 'Gallery Fake',
  owner: 'chrollo-lucilfer',
  category: 'conjurer',

  site: {
    kind: 'clone',
    instruction:
      'Click a page element to lay a perfect-looking inert duplicate beside it: the copy answers to nothing the original does.',
    rule: 'Gallery Fake creates exact copies that lack the original’s living qualities and special powers.',
    cost: 'Copies vanish after twenty-four hours',
    color: '#a7c8c5',
    action: 'Copy a visible object',
  },

  conditions: [canUseNen(), isConscious()],

  targets: [object()],

  actions: {
    'copy-a-person': {
      label: 'Copier une personne',
      allowedTargets: ['BODY', 'CHARACTER'],
      evidence: shown({
        kind: 'chapter',
        chapter: 352,
        label: 'ch. 352 — une réplique humaine inerte',
      }),
      conditions: [requiresTarget('La main gauche touche le modèle')],
      effects: [
        spawnNenEntity({
          id: (ctx) => 'gallery-fake-' + ctx.targets[0] + '-' + ctx.eventId,
          kind: 'CONSTRUCT',
          label: 'Réplique inerte',
          metadata: (ctx) => ({
            originalId: ctx.targets[0],
            hasHead: true,
            living: false,
            copiedAbilities: false,
            lifespanHours: 24,
            createdByNen: true,
          }),
        }),
        effect({
          kind: 'CUSTOM',
          discriminator: 'replica',
          attributes: { lifespanHours: 24, inert: true },
        }),
      ],
    },

    'outlive-the-creator': {
      label: 'Garder les copies après la mort de Kortopi',
      refusal: 'Les copies disparaissent avec leur créateur',
      evidence: shown({
        kind: 'chapter',
        chapter: 352,
        label: 'ch. 352 — la mort de Kortopi emporte ce qu’il avait copié',
      }),
    },

    'copy-past-a-day': {
      label: 'Conserver une copie plus de 24 h',
      refusal: 'Une copie vit vingt-quatre heures, pas davantage',
      evidence: asserted({ kind: 'other', label: 'la durée énoncée avec la capacité' }),
    },

    copy: {
      label: 'Copier un objet',
      allowedTargets: ['OBJECT'],
      evidence: shown({
        kind: 'chapter',
        chapter: 352,
        label: 'ch. 352 — les copies produites à la chaîne',
      }),
      conditions: [requiresTarget('Un objet est touché')],
      effects: [
        spawnNenEntity({
          id: (ctx) => `gallery-fake-${ctx.targets[0] ?? 'object'}-${ctx.eventId}`,
          kind: 'CONSTRUCT',
          label: 'Copie',
          metadata: (ctx) => ({
            originalId: ctx.targets[0],
            hasHead: ctx.worldState?.entities[ctx.targets[0] ?? '']?.metadata?.hasHead === true,
            living: false,
            copiedAbilities: false,
            createdByNen: true,
            lifespanHours: 24,
            diesWithCreator: 'kortopi',
          }),
        }),
        effect({
          kind: 'CUSTOM',
          discriminator: 'copy',
          attributes: { lifespanHours: 24, indistinguishable: true },
        }),
      ],
      cost: { label: 'La copie disparaît', amount: 24, unit: 'heures' },
    },
  },

  ui: { componentKey: 'CopyLedger' },

  interactionManifest: buildManifest('gallery-fake', {
    inputMode: 'CLICK',
    allowedTargets: ['OBJECT'],
    overlays: ['AURA'],
    entryActions: ['copy'],
    requiredState: ['isConscious', 'canUseNen'],
    customComponent: 'CopyLedger',
  }),
})
