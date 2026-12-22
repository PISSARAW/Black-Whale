import {
  asserted,
  attributeCounter,
  condition,
  effect,
  effectAttribute,
  declaredFlag,
  belowCapacity,
  buildManifest,
  canUseNen,
  defineAbility,
  effectIsLive,
  isConscious,
  knowledgeGrant,
  setEffectState,
  numberParam,
  param,
  person,
  requiresParameter,
  shown,
} from '@black-whale/ability-sdk'

// Chapter 406 establishes a daily limit without specifying the number.
const DAILY_QUOTA = 4
const activePhone = effectIsLive('effectId', 'Le combiné est en service')
function dialNumber(criteria: string) {
  // A simulated six-digit number. Keep leading zeros when calling back.
  let value = 0
  for (const ch of criteria) value = (value * 31 + ch.charCodeAt(0)) % 1000000
  return String(value).padStart(6, '0')
}
const reading = knowledgeGrant({
  factId: (ctx) =>
    `dial-range:${ctx.actorId}:${ctx.eventId}:${ctx.parameters?.inRange === true ? 'near' : 'outside'}`,
  state: 'BELIEVED',
  confidence: 0.5,
})
const range = condition('range', 'La réponse de proximité est renseignée', (ctx) =>
  typeof ctx.parameters?.inRange === 'boolean' ? 'MET' : 'UNKNOWN',
)

export const loveDial6700 = defineAbility({
  id: 'love-dial-6700',
  name: 'Love Dial 6700',
  owner: 'chrollo-lucilfer',
  category: 'conjurer',

  site: {
    kind: 'divination',
    instruction:
      'Enter your criteria and call the generated number. Change area before retrying in this exercise.',
    rule: 'The handset gives guidance about proximity without revealing an address.',
    cost: 'Four calls per game day',
    color: '#f08db6',
    action: 'Call the generated number',
  },

  conditions: [canUseNen(), isConscious()],

  targets: [person()],

  cost: { label: 'Appels disponibles aujourd’hui', amount: DAILY_QUOTA, unit: 'appels/jour' },

  actions: {
    dial: {
      label: 'Composer',
      evidence: shown({
        kind: 'chapter',
        chapter: 406,
        label: 'ch. 406 — la recherche par critères, chiffre après chiffre',
      }),
      conditions: [
        requiresParameter('criteria', 'Des critères de recherche sont fournis'),
        range,
        belowCapacity('callsToday', DAILY_QUOTA, 'Appels encore disponibles'),
        condition('phone', 'Réutiliser le combiné en cours', (ctx) =>
          Object.values(ctx.worldState?.effects ?? {}).some(
            (e) =>
              e.abilityId === ctx.abilityId && e.source.id === ctx.actorId && e.state !== 'ENDED',
          )
            ? 'UNMET'
            : 'MET',
        ),
      ],
      effects: [
        effect({
          kind: 'AURA_MODIFIER',
          attributes: (ctx) => ({
            mode: 'SEARCH',
            dailyQuota: DAILY_QUOTA,
            callsToday: (numberParam(ctx, 'callsToday') ?? 0) + 1,
            guidingNumber: dialNumber(String(param(ctx, 'criteria'))),
          }),
        }),
        reading,
      ],
    },

    'narrow-down': {
      label: 'Rappeler après un déplacement ou une attente',
      evidence: shown({
        kind: 'chapter',
        chapter: 406,
        label: 'ch. 406 — rappeler le même numéro',
      }),
      conditions: [
        activePhone,
        range,
        declaredFlag('retryReady', true, 'Déplacement ou attente avant le rappel'),
        condition('number', 'Composer le numéro obtenu', (ctx) =>
          String(param(ctx, 'guidingNumber') ?? '') === effectAttribute(ctx, 'guidingNumber')
            ? 'MET'
            : 'UNMET',
        ),
        condition('remaining', 'Le quota journalier le permet', (ctx) =>
          Number(effectAttribute(ctx, 'callsToday')) < DAILY_QUOTA ? 'MET' : 'UNMET',
        ),
      ],
      effects: [attributeCounter({ increments: { callsToday: 1 } }), reading],
    },

    'dial-for-an-address': {
      label: 'Demander une adresse',
      refusal: 'Le combiné répond par un nombre guide, jamais par un lieu',
    },

    'dial-past-quota': {
      label: 'Composer au-delà du quota',
      refusal: 'Le nombre d’appels par jour est fixé : le quota épuisé, l’appareil se tait',
      evidence: asserted({ kind: 'other', label: 'le quota journalier énoncé avec la capacité' }),
    },

    'reset-quota': {
      label: 'Attendre le jour suivant',
      evidence: asserted({
        kind: 'other',
        label: 'le quota est journalier : il revient avec le jour',
      }),
      conditions: [activePhone, declaredFlag('nextDay', true, 'Le jour suivant est arrivé')],
      effects: [setEffectState({ state: 'ENDED' })],
    },
  },

  ui: { componentKey: 'LoveDialSearch' },

  interactionManifest: buildManifest('love-dial-6700', {
    inputMode: 'CUSTOM',
    allowedTargets: ['CHARACTER', 'LOCATION'],
    overlays: ['RANGE'],
    entryActions: ['dial'],
    requiredState: ['isConscious', 'canUseNen'],
    customComponent: 'LoveDialSearch',
  }),
})
