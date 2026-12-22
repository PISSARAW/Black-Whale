import {
  effectAttribute,
  effectAttributeAtLeast,
  condition,
  positiveAmount,
  attributeCounter,
  bodyState,
  buildManifest,
  canUseNen,
  curse,
  declaredFlag,
  defineAbility,
  effect,
  effectIsLive,
  masked,
  numberParam,
  param,
  person,
  postMortem,
  requiresParameter,
  setEffectState,
  shown,
} from '@black-whale/ability-sdk'

/**
 * Yomotsu Hegui — Gidal and the Have-Nots
 *
 * Months of ritual preparation, then a knife: burn the object, drink the ashes,
 * take your own life. The curse only exists after its caster does not, so it is
 * post-mortem by definition, and its strength is a function the module records
 * rather than a number it invents — proximity, eye contact, preparation, resolve.
 *
 * What it gives the site is the omniscient view of hatred accruing for months
 * before anything visible happens.
 */
export const yomotsuHegui = defineAbility({
  id: 'yomotsu-hegui',
  name: 'Yomotsu Hegui',
  owner: 'gidal',
  category: 'specialist',

  site: {
    kind: 'postmortem-curse',
    instruction:
      'Name the target, keep something connected to it, then perform five rites on that object; distance decides the delay and the fifth ends the user.',
    rule: 'Years of fixation, a connected object, ashes, proximity and suicide empower a post-mortem curse against one target.',
    cost: 'Long preparation · connected object · user’s life',
    color: '#a04f68',
    action: 'Choose the lifelong target',
  },

  conditions: [canUseNen()],

  targets: [person()],

  cost: { label: 'La vie de l’officiant', unit: 'vie' },

  actions: {
    prepare: {
      label: 'Commencer la préparation',
      evidence: shown({
        kind: 'chapter',
        chapter: 389,
        label: 'ch. 389 — des mois de préparation rituelle',
      }),
      gyo: 'le rituel en cours, que seule la vue omnisciente suivait jusque-là',
      conditions: [requiresParameter('curseTargetId', 'Une cible est désignée')],
      effects: [
        // Dormant and masked for months: only the omniscient view sees the
        // gauge climb.
        masked(
          effect({
            kind: 'CUSTOM',
            discriminator: 'preparation',
            state: 'DORMANT',
            attributes: (ctx) => ({
              curseTargetId: param(ctx, 'curseTargetId'),
              preparationDays: 0,
              rules: [
                'Des mois de préparation rituelle.',
                'Activation : brûler l’objet, boire les cendres, se donner la mort.',
              ],
            }),
          }),
        ),
      ],
    },

    ripen: {
      label: 'Poursuivre le rituel',
      evidence: shown({
        kind: 'chapter',
        chapter: 389,
        label: 'ch. 389 — la haine mûrit avec les jours',
      }),
      conditions: [
        effectIsLive('effectId', 'Une préparation est en cours'),
        positiveAmount('days', 'Jours de préparation'),
      ],
      effects: [
        attributeCounter({
          increments: (ctx) => ({ preparationDays: numberParam(ctx, 'days') ?? 1 }),
        }),
      ],
    },

    consummate: {
      label: 'Consommer le rituel',
      evidence: shown({
        kind: 'chapter',
        chapter: 416,
        label: 'ch. 416 — Moswana achève le rituel et se donne la mort',
      }),
      conditions: [
        effectIsLive('effectId', 'Une préparation est en cours'),
        declaredFlag('ritualCompleted', true, 'Objet brûlé, cendres bues, poignard prêt'),
        effectAttributeAtLeast({
          key: 'preparationDays',
          threshold: 1,
          label: 'Une préparation a bien précédé le rituel',
        }),
        condition('own-sacrifice', 'Le sacrifice concerne le porteur du rituel', (ctx) =>
          ctx.worldState?.entities[param(ctx, 'bodyId') ?? '']?.originalCharacterId === ctx.actorId
            ? 'MET'
            : 'UNMET',
        ),
      ],
      effects: [
        setEffectState({ state: 'ENDED' }),
        // The suicide is the activation, not a side effect.
        bodyState({ bodyId: (ctx) => param(ctx, 'bodyId') ?? ctx.actorId, state: 'DEAD' }),
        postMortem(
          curse({
            active: true,
            trigger: 'ritual-suicide',
            rules: [
              'Draine l’aura de la cible après la mort de l’officiant.',
              'La force dépend de la proximité, du contact visuel, de la préparation et de la résolution.',
            ],
            attributes: (ctx) => ({
              curseTargetId: effectAttribute(ctx, 'curseTargetId'),
              strengthFactors: {
                proximity: numberParam(ctx, 'proximity'),
                eyeContact: ctx.parameters?.['eyeContact'] === true,
                preparationDays: effectAttribute(ctx, 'preparationDays'),
                resolve: numberParam(ctx, 'resolve'),
              },
            }),
          }),
        ),
      ],
    },

    'strengthen-by-proximity': {
      label: 'Se rapprocher de la cible',
      // Four factors decide how hard it lands, and this is the one the officiant
      // can still change on the day: distance, and looking her in the eye.
      evidence: shown({
        kind: 'chapter',
        chapter: 416,
        label: 'ch. 416 — proximité et contact visuel renforcent la malédiction',
      }),
      conditions: [
        effectIsLive(),
        condition('distance', 'Distance positive ou nulle', (ctx) =>
          (numberParam(ctx, 'proximityMeters') ?? -1) >= 0 ? 'MET' : 'UNMET',
        ),
      ],
      effects: [
        attributeCounter({
          attributes: (ctx) => ({
            proximityMeters: numberParam(ctx, 'proximityMeters'),
            eyeContact: ctx.parameters?.eyeContact === true,
          }),
        }),
      ],
    },

    'curse-without-the-suicide': {
      label: 'Maudire sans se donner la mort',
      refusal: 'Le suicide est l’activation : sans lui, la malédiction ne part pas',
      evidence: shown({
        kind: 'chapter',
        chapter: 389,
        label: 'ch. 389 — le rituel se conclut au poignard',
      }),
    },

    'be-seen-preparing': {
      label: 'Être vu en préparation',
      refusal: 'La préparation reste dormante et masquée : seule la vue omnisciente la montre',
    },
  },

  ui: { componentKey: 'HatredGauge' },

  interactionManifest: buildManifest('yomotsu-hegui', {
    inputMode: 'SEQUENCE',
    allowedTargets: ['CHARACTER', 'BODY'],
    overlays: ['AURA', 'RANGE'],
    entryActions: ['prepare'],
    requiredState: ['canUseNen'],
    customComponent: 'HatredGauge',
  }),
})
