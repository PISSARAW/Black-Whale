import {
  asserted,
  condition,
  effectAttribute,
  declaredFlag,
  auraModifier,
  buildManifest,
  canUseNen,
  defineAbility,
  effect,
  effectIsLive,
  isConscious,
  numberParam,
  perceptionMask,
  person,
  requiresTarget,
  self,
  setEffectState,
  shown,
  spawnNenEntity,
} from '@black-whale/ability-sdk'

const cookieReady = [
  effectIsLive('effectId', 'Cookie est invoquée'),
  condition('masseuse', 'Le soin est assuré par Cookie', (ctx) =>
    effectAttribute(ctx, 'mode') === 'COOKIE' ? 'MET' : 'UNMET',
  ),
]
const session = [
  ...cookieReady,
  declaredFlag('uninterrupted', true, 'Séance continue'),
  condition('duration', 'Trente minutes de massage', (ctx) =>
    (numberParam(ctx, 'elapsedMinutes') ?? 0) >= TREATMENT_MINUTES ? 'MET' : 'UNMET',
  ),
]

/** Canon: half an hour of treatment is worth eight hours of sleep. */
const TREATMENT_MINUTES = 30
const SLEEP_EQUIVALENT_HOURS = 8

/**
 * Magical Esthetician: Cookie — Biscuit Krueger
 *
 * A masseuse and a lotion, and a very concrete exchange rate. Useful the moment
 * the site tracks fatigue — the royal sector guards work shifts, and this is the
 * only ability in the catalogue that resets one.
 */
export const magicalEstheticianCookie = defineAbility({
  id: 'magical-esthetician-cookie',
  name: 'Magical Esthetician Cookie',
  owner: 'biscuit-krueger',
  category: 'transmuter',

  site: {
    kind: 'restoration',
    instruction:
      'Select a section and keep Cookie active for three seconds to simulate a thirty-minute massage.',
    rule: 'Cookie relieves exhaustion and compresses hours of rest into a short treatment.',
    cost: 'One treatment at a time',
    color: '#f3b6d2',
    action: 'Choose a section to restore',
  },

  arena: {
    effect: 'restore',
    cost: 24,
    persistent: false,
    condition: 'uninterrupted-session',
    risk: 'no-offence-during-treatment',
    mechanic: 'recovery',
  },

  conditions: [canUseNen(), isConscious()],

  targets: [person(), self()],

  actions: {
    summon: {
      label: 'Invoquer Cookie',
      evidence: shown({
        kind: 'chapter',
        chapter: 171,
        label: 'ch. 171 — Cookie invoquée pour le soin',
      }),
      conditions: [
        condition('single-cookie', 'Une seule masseuse à la fois', (ctx) =>
          Object.values(ctx.worldState?.effects ?? {}).some(
            (e) =>
              e.abilityId === ctx.abilityId &&
              e.source.id === ctx.actorId &&
              e.attributes.mode === 'COOKIE' &&
              e.state !== 'ENDED',
          )
            ? 'UNMET'
            : 'MET',
        ),
      ],
      effects: [
        auraModifier({ mode: 'COOKIE' }),
        spawnNenEntity({
          reuseExisting: true,
          id: (ctx) => `cookie-${ctx.actorId}`,
          kind: 'NEN_ENTITY',
          label: 'Cookie',
          metadata: { role: 'masseuse' },
        }),
      ],
    },

    'treat-self': {
      label: 'Se faire masser',
      evidence: asserted({
        kind: 'other',
        label: 'Soin personnel adapté du massage du chapitre 201',
      }),
      conditions: [
        ...session,
        condition('self', 'Le soin personnel ne vise pas un tiers', (ctx) =>
          ctx.targets.every((id) => id === ctx.actorId) ? 'MET' : 'UNMET',
        ),
      ],
      effects: [
        setEffectState({ state: 'ENDED', attributes: { sessionCompleted: true } }),
        auraModifier({
          mode: 'RECOVERY',
          treatmentMinutes: TREATMENT_MINUTES,
          sleepEquivalentHours: SLEEP_EQUIVALENT_HOURS,
        }),
      ],
      cost: { label: 'Durée du soin', amount: TREATMENT_MINUTES, unit: 'minutes' },
    },

    dismiss: {
      label: 'Renvoyer Cookie',
      evidence: asserted({ kind: 'other', label: 'la masseuse se range comme elle est venue' }),
      conditions: cookieReady,
      effects: [setEffectState({ state: 'ENDED' })],
    },

    'treat-during-combat': {
      label: 'Masser pendant un combat',
      refusal: 'Le soin demande une séance entière : rien d’offensif ne se mène pendant',
      evidence: asserted({ kind: 'other', label: 'le soin occupe la masseuse et le patient' }),
    },

    treat: {
      label: 'Masser',
      evidence: shown({
        kind: 'chapter',
        chapter: 201,
        label: 'ch. 201 — trente minutes de soin pour huit heures de sommeil',
      }),
      conditions: [...session, requiresTarget('Une personne est massée')],
      effects: [
        setEffectState({ state: 'ENDED', attributes: { sessionCompleted: true } }),
        auraModifier({
          mode: 'RECOVERY',
          treatmentMinutes: TREATMENT_MINUTES,
          sleepEquivalentHours: SLEEP_EQUIVALENT_HOURS,
          rules: [
            `${TREATMENT_MINUTES} minutes de soin valent ${SLEEP_EQUIVALENT_HOURS} h de sommeil.`,
          ],
        }),
      ],
      cost: {
        label: 'Durée du soin',
        amount: TREATMENT_MINUTES,
        unit: 'minutes',
      },
    },
  },

  ui: { componentKey: 'FatigueGauge' },

  interactionManifest: buildManifest('magical-esthetician-cookie', {
    inputMode: 'TARGET_SELECTION',
    allowedTargets: ['CHARACTER', 'BODY'],
    overlays: ['AURA'],
    entryActions: ['summon'],
    requiredState: ['isConscious', 'canUseNen'],
    customComponent: 'FatigueGauge',
  }),
})

/**
 * Body transformation — Biscuit Krueger
 *
 * An inverted perception mask: her small form is the disguise, and dropping it
 * shows the truth. A small sheet, but a neat illustration of the gap between
 * appearance and reality that the whole perspective layer is built on.
 */
export const biscuitBodyTransformation = defineAbility({
  id: 'biscuit-body-transformation',
  name: 'Body Transformation',
  owner: 'biscuit-krueger',
  category: 'transmuter',

  site: {
    kind: 'transformation',
    instruction:
      'Click any card to alternate between a compact form that cannot expose nested controls and a full form that restores them.',
    rule: 'The visible body changes radically while its underlying identity remains the same.',
    cost: 'Maintained transformation',
    color: '#f0a6c5',
    action: 'Transform a page body',
  },

  conditions: [canUseNen(), isConscious()],

  targets: [self()],

  cost: { label: 'Transformation maintenue en continu', unit: 'aura' },

  actions: {
    'maintain-youthful-form': {
      label: 'Maintenir la forme juvénile',
      evidence: shown({
        kind: 'chapter',
        chapter: 137,
        label: 'ch. 137 — la forme réduite portée en permanence',
      }),
      effects: [
        // The mask is the default state, not the exception.
        perceptionMask({
          appearsAs: 'biscuit-krueger-youthful',
          auraDetectable: false,
          attributes: { inverted: true, note: 'La forme réelle est massivement musclée.' },
        }),
      ],
    },

    'reveal-true-form': {
      label: 'Révéler la forme réelle',
      evidence: shown({
        kind: 'chapter',
        chapter: 177,
        label: 'ch. 177 — la forme réelle, le temps d’un coup',
      }),
      conditions: [
        effectIsLive('effectId', 'La forme juvénile est maintenue'),
        condition('youth', 'Seule la forme réduite est levée', (ctx) =>
          effectAttribute(ctx, 'inverted') === true ? 'MET' : 'UNMET',
        ),
      ],
      effects: [
        setEffectState({ state: 'ENDED', attributes: { revealedBy: 'choice' } }),
        effect({
          kind: 'AURA_MODIFIER',
          discriminator: 'true-form',
          attributes: {
            form: 'true',
            fullStrength: true,
          },
        }),
      ],
    },

    'appear-as-someone-else': {
      label: 'Prendre l’apparence d’un tiers',
      refusal: 'La transformation ne change que son propre corps : ce n’est pas un déguisement',
      evidence: asserted({ kind: 'other', label: 'l’identité sous la forme reste la sienne' }),
    },

    'hold-true-form': {
      label: 'Rester en forme réelle',
      evidence: asserted({
        kind: 'other',
        label: 'la forme juvénile est un choix maintenu, pas une contrainte',
      }),
      conditions: [
        effectIsLive('effectId', 'La forme réelle est révélée'),
        condition('form', 'Forme réelle', (ctx) =>
          effectAttribute(ctx, 'form') === 'true' ? 'MET' : 'UNMET',
        ),
      ],
      effects: [setEffectState({ state: 'ACTIVE', attributes: { sustained: true } })],
    },
  },

  ui: { componentKey: 'FormToggle' },

  interactionManifest: buildManifest('biscuit-body-transformation', {
    inputMode: 'CLICK',
    allowedTargets: ['CHARACTER', 'BODY'],
    overlays: ['AURA'],
    entryActions: ['maintain-youthful-form'],
    requiredState: ['isConscious', 'canUseNen'],
    customComponent: 'FormToggle',
  }),
})
