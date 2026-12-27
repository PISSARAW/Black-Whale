import {
  attributeCounter,
  condition,
  effectAttribute,
  declaredFlag,
  listParam,
  param,
  bodyState,
  bodyStateOf,
  buildManifest,
  canUseNen,
  defineAbility,
  effect,
  effectIsLive,
  isConscious,
  numberParam,
  person,
  requiresTarget,
  setEffectState,
  shown,
  spawnNenEntity,
  unrevealed,
} from '@black-whale/ability-sdk'

/** Canon numbers: four snakes, 44 s each, 11 s when all four bite at once. */
const SNAKE_COUNT = 4
const SECONDS_PER_SNAKE = 44
const SECONDS_WITH_ALL_SNAKES = 11
/** The victim is chosen among ten people in range. */
const CANDIDATE_POOL = 10

/**
 * Silent Majority — unidentified caster
 *
 * The owner is genuinely unknown in canon, and the module says so rather than
 * inventing one: the ability sheet reads "utilisateur non identifié" until the
 * manga decides. What the engine can already do is narrow the suspects — cross
 * presences with attacks and the deduction falls out of the world state.
 */
const puppet = effectIsLive('effectId', 'Le pantin est invoqué')
const victim = [
  puppet,
  declaredFlag('inRange', true, 'La victime reste à portée'),
  condition('victim', 'Une autre personne du groupe est visée', (ctx) => {
    const ids = effectAttribute(ctx, 'candidateIds')
    if (!Array.isArray(ids) || ctx.targets.length !== 1 || !ids.includes(ctx.targets[0]))
      return 'UNMET'
    if (effectAttribute(ctx, 'hostId') === ctx.targets[0] || effectAttribute(ctx, 'victimId'))
      return 'UNMET'
    return ctx.targets[0] === ctx.actorId ? 'UNMET' : 'MET'
  }),
]
const drain = (count?: number) =>
  attributeCounter({
    attributes: (ctx) => {
      const snakes = count ?? numberParam(ctx, 'snakes')!
      return {
        victimId: ctx.targets[0],
        activeSnakes: snakes,
        drainSecondsRemaining: SECONDS_PER_SNAKE / snakes,
      }
    },
  })
export const silentMajority = defineAbility({
  id: 'silent-majority',
  name: 'Silent Majority',
  owner: 'silent-majority-user',
  category: 'conjurer',

  site: {
    kind: 'snakes',
    instruction:
      'Mark ten page targets to conceal the user among them; four snakes then drain the next selected victim while the others remain suspects.',
    rule: 'The curse needs a ten-person range, kills through four snakes and rebounds if dismissed without a victim.',
    cost: 'Ten nearby targets · one mandatory victim',
    color: '#8765aa',
    action: 'Build the ten-target field',
  },

  arena: {
    effect: 'barrage',
    cost: 20,
    persistent: true,
    condition: 'puppet-and-ten-suspects',
    risk: 'user-damage-on-failure',
    mechanic: 'ambush',
  },

  conditions: [canUseNen(), isConscious()],

  // The user is a placeholder character until canon names them.
  notes: [unrevealed('silent-majority-owner', 'L’utilisateur n’est pas identifié par le canon')],

  targets: [person()],

  actions: {
    summon: {
      label: 'Invoquer le pantin',
      gyo: 'Le lien de Nen est masqué. Le lanceur et la personne possédée voient le pantin.',
      evidence: shown({
        kind: 'chapter',
        chapter: 370,
        label: 'ch. 370 — le pantin visible de l’hôte et du lanceur',
      }),
      conditions: [
        requiresTarget('Un hôte est possédé'),
        condition('field', 'Dix personnes distinctes à portée', (ctx) => {
          const ids = listParam(ctx, 'candidateIds')
          if (
            ctx.targets.length !== 1 ||
            ctx.targets[0] === ctx.actorId ||
            !ids.includes(ctx.targets[0]!)
          )
            return 'UNMET'
          return ids.length === CANDIDATE_POOL &&
            new Set(ids).size === CANDIDATE_POOL &&
            ids.every((id) => ctx.worldState?.entities[id]?.kind === 'CHARACTER')
            ? 'MET'
            : 'UNMET'
        }),
      ],
      effects: [
        spawnNenEntity({
          id: (ctx) => `silent-majority-puppet-${ctx.actorId}-${ctx.eventId}`,
          kind: 'NEN_ENTITY',
          label: 'Pantin de Silent Majority',
          metadata: (ctx) => ({
            masked: true,
            awareObserverIds: [ctx.actorId, ctx.targets[0]],
            snakes: SNAKE_COUNT,
          }),
        }),
        effect({
          kind: 'CUSTOM',
          discriminator: 'puppet',
          attributes: (ctx) => ({
            masked: true,
            awareObserverIds: [ctx.actorId, ctx.targets[0]],
            hostId: ctx.targets[0],
            candidateIds: listParam(ctx, 'candidateIds'),
            snakeCount: SNAKE_COUNT,
            secondsPerSnake: SECONDS_PER_SNAKE,
            secondsWithAllSnakes: SECONDS_WITH_ALL_SNAKES,
            rules: [
              'La victime est choisie parmi dix personnes à portée.',
              'Quatre serpents, 44 s par serpent, 11 s à quatre.',
              'Les serpents disparaissent hors de portée du Nen.',
              'Une désactivation prématurée retourne la malédiction sur l’utilisateur.',
            ],
          }),
        }),
      ],
    },

    bite: {
      label: 'Lancer les serpents',
      evidence: shown({
        kind: 'chapter',
        chapter: 370,
        label: 'ch. 370 — les serpents lâchés sur la victime désignée',
      }),
      conditions: [
        ...victim,
        condition('count', 'De un à quatre serpents', (ctx) => {
          const n = numberParam(ctx, 'snakes') ?? 0
          return Number.isInteger(n) && n >= 1 && n <= SNAKE_COUNT ? 'MET' : 'UNMET'
        }),
      ],
      effects: [drain()],
      cost: {
        label: 'Durée du drain',
        amount: SECONDS_PER_SNAKE,
        unit: 'secondes par serpent',
      },
    },

    'abort-early': {
      label: 'Désactiver prématurément',
      evidence: shown({
        kind: 'chapter',
        chapter: 370,
        label: 'ch. 370 — la malédiction se retourne sur qui l’interrompt',
      }),
      conditions: [effectIsLive('effectId', 'Le pantin est invoqué')],
      effects: [
        setEffectState({ state: 'ENDED', attributes: { abortedEarly: true } }),
        // The curse comes home.
        effect({
          kind: 'CURSE',
          discriminator: 'rebound',
          targets: (ctx) => [{ id: ctx.actorId, kind: 'CHARACTER' }],
          attributes: { trigger: 'premature-deactivation' },
        }),
      ],
      hint: 'Retourne la malédiction contre l’utilisateur',
    },

    'send-all-four': {
      label: 'Envoyer les quatre serpents',
      // Four snakes are eleven seconds instead of forty-four: the same curse,
      // spent faster.
      evidence: shown({
        kind: 'chapter',
        chapter: 370,
        label: 'ch. 370 — onze secondes à quatre serpents',
      }),
      conditions: victim,
      effects: [drain(SNAKE_COUNT)],
    },
    'finish-drain': {
      label: 'Achever le drainage',
      evidence: shown({ kind: 'chapter', chapter: 370, label: 'ch. 370 — le drainage simultané' }),
      conditions: [
        puppet,
        declaredFlag('inRange', true, 'La victime est restée à portée'),
        condition('duration', 'Drainage complet sur le corps de la victime', (ctx) => {
          const victimId = effectAttribute(ctx, 'victimId')
          const body = ctx.worldState?.entities[param(ctx, 'bodyId') ?? '']
          const seconds = effectAttribute(ctx, 'drainSecondsRemaining')
          if (!victimId || body?.kind !== 'BODY' || body.originalCharacterId !== victimId)
            return 'UNMET'
          if (!['ALIVE', 'INJURED'].includes(bodyStateOf(ctx, body.id) ?? '')) return 'UNMET'
          return drainageStatus(seconds, numberParam(ctx, 'secondsElapsed'))
        }),
      ],
      effects: [
        bodyState({ bodyId: (ctx) => param(ctx, 'bodyId'), state: 'DEAD' }),
        setEffectState({ state: 'ENDED' }),
      ],
    },

    'target-outside-the-pool': {
      label: 'Viser hors des dix personnes à portée',
      refusal: 'La victime se choisit parmi les dix personnes à portée, pas au-delà',
    },

    'follow-outside-nen-range': {
      label: 'Poursuivre hors de portée du Nen',
      refusal: 'Hors de portée, les serpents disparaissent',
      evidence: shown({
        kind: 'chapter',
        chapter: 370,
        label: 'ch. 370 — la règle énoncée avec la capacité',
      }),
    },
  },

  ui: { componentKey: 'SilentMajorityPuppet' },

  interactionManifest: buildManifest('silent-majority', {
    inputMode: 'TARGET_SELECTION',
    allowedTargets: ['CHARACTER', 'LOCATION'],
    overlays: ['RANGE', 'AURA'],
    entryActions: ['summon'],
    requiredState: ['isConscious', 'canUseNen'],
    customComponent: 'SilentMajorityPuppet',
  }),
})

export const SILENT_MAJORITY_LIMITS = {
  snakeCount: SNAKE_COUNT,
  secondsPerSnake: SECONDS_PER_SNAKE,
  secondsWithAllSnakes: SECONDS_WITH_ALL_SNAKES,
  candidatePool: CANDIDATE_POOL,
}

function drainageStatus(seconds: unknown, elapsed: number | undefined) {
  return typeof seconds === 'number' && (elapsed ?? 0) >= seconds ? 'MET' : 'UNMET'
}
