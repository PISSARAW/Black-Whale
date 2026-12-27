import {
  attributeCounter,
  condition,
  param,
  declaredFlag,
  effectAttribute,
  buildManifest,
  canUseNen,
  curse,
  defineAbility,
  effectAttributeAtLeast,
  effectIsLive,
  knowledgeGrant,
  person,
  requiresTarget,
  setEffectState,
  shown,
} from '@black-whale/ability-sdk'

/** Canon: the third lie is the one that transforms you. */
const FATAL_LIE_COUNT = 3

/**
 * Tserriednich's guardian — lie marks
 *
 * A counter worn on the skin. Theta's interrogation happens under this sword:
 * she can see her own tally, so the module publishes it in her perspective — the
 * dread is that she knows exactly how many lies she has left.
 */
const sameMark = [
  effectIsLive(),
  condition('same-liar', 'Même personne interrogée', (ctx) => {
    const mark = ctx.worldState?.effects[param(ctx, 'effectId') ?? '']
    return ctx.targets.length === 1 &&
      mark?.targets[0]?.id === ctx.targets[0] &&
      mark?.state === 'DORMANT'
      ? 'MET'
      : 'UNMET'
  }),
]
const lie = declaredFlag('liedToPrince', true, 'Mensonge adressé au prince')
export const tserriednichGuardianLieMarks = defineAbility({
  id: 'tserriednich-guardian-lie-marks',
  name: 'Three-Lie Transformation',
  owner: 'prince-tserriednich',
  category: 'unknown',

  site: {
    kind: 'lie-marks',
    instruction:
      'The beast judges each answer and only marks the ones it reads as lies: a cut, then an infected warning, then something no longer itself.',
    rule: 'Each lie escalates the curse and the third transforms the liar into something no longer human.',
    cost: 'Three lies told in Tserriednich’s presence',
    color: '#9e6d89',
    action: 'Detect the first lie',
  },

  conditions: [canUseNen()],

  targets: [person()],

  actions: {
    mark: {
      label: 'Marquer un interrogé',
      evidence: shown({
        kind: 'chapter',
        chapter: 386,
        label: 'ch. 386 — la marque posée sur l’interrogé',
      }),
      conditions: [
        lie,
        requiresTarget('Un interrogé est marqué'),
        condition('first', 'Première marque sur cet interlocuteur', (ctx) =>
          ctx.targets.length === 1 &&
          !Object.values(ctx.worldState?.effects ?? {}).some(
            (e) =>
              e.abilityId === ctx.abilityId &&
              e.state !== 'ENDED' &&
              e.targets[0]?.id === ctx.targets[0],
          )
            ? 'MET'
            : 'UNMET',
        ),
      ],
      effects: [
        curse({
          trigger: 'third-lie',
          rules: [
            'Chaque mensonge ajoute une marque.',
            'La troisième marque déclenche la transformation.',
          ],
          attributes: {
            wound: true,
            lieCount: 1,
            fatalLieCount: FATAL_LIE_COUNT,
            visibleToBearer: true,
          },
        }),
      ],
    },

    'count-lie': {
      label: 'Compter un mensonge',
      evidence: shown({
        kind: 'chapter',
        chapter: 386,
        label: 'ch. 386 — chaque mensonge ajoute sa marque',
      }),
      conditions: [
        ...sameMark,
        lie,
        condition('limit', 'Seuil non atteint', (ctx) =>
          Number(effectAttribute(ctx, 'lieCount')) < 3 ? 'MET' : 'UNMET',
        ),
      ],
      effects: [
        attributeCounter({
          increments: { lieCount: 1 },
          attributes: { infected: true, warningIssued: true },
        }),
      ],
      cost: { label: 'Une marque de plus', amount: 1, unit: 'marque' },
    },

    transform: {
      label: 'Troisième mensonge',
      evidence: shown({
        kind: 'chapter',
        chapter: 386,
        label: 'ch. 386 — au troisième mensonge, la transformation annoncée',
      }),
      conditions: [
        ...sameMark,
        effectAttributeAtLeast({
          key: 'lieCount',
          threshold: FATAL_LIE_COUNT,
          label: `Trois mensonges ont été comptés`,
        }),
      ],
      effects: [
        setEffectState({ state: 'TRIGGERED', attributes: { transformationThreatened: true } }),
      ],
    },

    'show-the-count-to-the-bearer': {
      label: 'Afficher le compteur au porteur',
      // Theta knows exactly how many she has left: the interrogation lives under
      // that sword, and her perspective has to show it.
      evidence: shown({
        kind: 'chapter',
        chapter: 386,
        label: 'ch. 386 — la porteuse sait où elle en est',
      }),
      conditions: sameMark,
      effects: [
        knowledgeGrant({
          observerId: (ctx) => ctx.targets[0]!,
          factId: (ctx) => `lie-count:${ctx.targets[0] ?? 'bearer'}`,
          state: 'KNOWN',
        }),
      ],
    },

    'erase-a-mark': {
      label: 'Effacer une marque',
      refusal: 'Les marques s’ajoutent, elles ne se retirent pas',
    },
  },

  ui: { componentKey: 'LieMarkCounter' },

  interactionManifest: buildManifest('tserriednich-guardian-lie-marks', {
    inputMode: 'TARGET_SELECTION',
    allowedTargets: ['CHARACTER', 'BODY', 'OBJECT'],
    overlays: ['AURA'],
    entryActions: ['mark'],
    requiredState: ['canUseNen'],
    customComponent: 'LieMarkCounter',
  }),
})

export const TSERRIEDNICH_FATAL_LIE_COUNT = FATAL_LIE_COUNT
