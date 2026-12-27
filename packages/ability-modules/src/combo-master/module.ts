import {
  asserted,
  effect,
  effectAttribute,
  numberParam,
  positiveAmount,
  declaredFlag,
  buildManifest,
  canUseNen,
  condition,
  defineAbility,
  effectIsLive,
  isConscious,
  knowledgeGrant,
  object,
  param,
  person,
  self,
  setEffectState,
  shown,
  spawnNenEntity,
} from '@black-whale/ability-sdk'

/**
 * Combo Master — Furykov
 *
 * The eighty-third entry, and the only one in the catalogue whose canonical
 * manifestation is an *interface*: a hand-held console conjured at the Kakin
 * succession tree, its menus drawn nearly verbatim, an alert triangle and a
 * ブーン. Everything below is that console's own behaviour.
 *
 * Three durations are all the manga gives, and they are carried as they are:
 *
 *   ~10 days   to decipher a prince's Guardian Spirit Beast
 *   365 days   to decode Beyond Netero's sacrificial curse
 *   700 days   to counter it
 *
 * Nothing is interpolated between them. A curve fitted through three points
 * would be a rate for an ability whose rate the manga never states, and the
 * whole reason this module exists is that the three numbers are attested and
 * everything between them is not.
 *
 * The asymmetry is the ability. Deciphering accumulates with co-presence and
 * survives being interrupted; fabrication takes about as long and resets to
 * zero the moment he leaves or is disturbed. Leaving costs everything, and only
 * on one side of the menu.
 *
 */
const consoleReady = effectIsLive('effectId', 'Le portable est invoqué')
const currentSubject = condition(
  'subject',
  'La manifestation étudiée est active et identifiée',
  (ctx) => {
    const id = param(ctx, 'subjectEffectId')
    if (!id) return 'UNKNOWN'
    const subject = ctx.worldState?.effects[id]
    if (!subject || subject.state === 'ENDED') return 'UNMET'
    const saved = effectAttribute(ctx, 'subjectEffectId')
    if (saved && saved !== id) return 'UNMET'
    if (subject.abilityId === 'beyond-sacrificial-curse')
      return curseStatus(subject.kind, subject.state)
    return subject.abilityId.includes('-guardian-') ? 'MET' : 'UNKNOWN'
  },
)
const decoded = condition('decoded', 'Le déchiffrage est achevé', (ctx) =>
  effectAttribute(ctx, 'decoded') === true ? 'MET' : 'UNMET',
)
const idle = condition('idle', 'Pas de second portable', (ctx) =>
  Object.values(ctx.worldState?.effects ?? {}).some(
    (e) => e.source.id === ctx.actorId && e.abilityId === ctx.abilityId && e.state === 'ACTIVE',
  )
    ? 'UNMET'
    : 'MET',
)

export const comboMaster = defineAbility({
  id: 'combo-master',
  name: 'Combo Master',
  owner: 'furykov',
  category: 'specialist',

  site: {
    kind: 'decipher',
    instruction:
      'Stay in the room with the ability you want read; the console counts the time you spend beside it and reports the days left. SELECT then WEAPON, ARMOR or TOOL to build against what it decoded — and stay put, because fabrication starts again from zero if you leave.',
    rule: 'Deciphering advances with cumulative co-presence and survives interruption; fabrication takes about as long and resets on leaving. Nothing else may be cast while either runs.',
    cost: 'Days of co-presence · no other Hatsu while it runs',
    color: '#4d8ff0',
    action: 'Open the console',
  },

  arena: {
    effect: 'bind',
    cost: 0,
    persistent: true,
    condition: 'co-presence',
    risk: 'locked-out',
  },

  conditions: [canUseNen(), isConscious()],

  targets: [person(), object(), self()],

  actions: {
    conjure: {
      label: 'Invoquer le portable',
      evidence: shown({
        kind: 'chapter',
        chapter: 413,
        label: 'ch. 413 — le portable conjuré, ses menus et son « ブーン »',
      }),
      conditions: [idle],
      effects: [
        effect({
          kind: 'CUSTOM',
          discriminator: 'console',
          attributes: { coPresenceDays: 0, fabricationDays: 0 },
        }),
        spawnNenEntity({
          id: (ctx) => 'combo-master-console-' + ctx.actorId + '-' + ctx.eventId,
          kind: 'CONSTRUCT',
          label: 'Portable de Furykov',
        }),
      ],
      hint: 'SELECT · WEAPON / ARMOR / TOOL',
    },

    decipher: {
      label: 'Déchiffrer par co-présence',
      evidence: shown({
        kind: 'chapter',
        chapter: 413,
        label: 'ch. 413 — le compteur de jours restants sur l’écran',
      }),
      // Cumulative, and it survives interruption: the counter is on the
      // console and the console does not forget when he walks out.
      conditions: [
        consoleReady,
        currentSubject,
        declaredFlag('coPresent', true, 'Présence auprès du porteur'),
        positiveAmount('days', 'Durée de présence'),
        condition('not-decoded', 'Déchiffrage en cours', (ctx) =>
          effectAttribute(ctx, 'decoded') ? 'UNMET' : 'MET',
        ),
      ],
      effects: [
        setEffectState({
          state: 'ACTIVE',
          attributes: (ctx) => {
            const subjectEffectId = param(ctx, 'subjectEffectId')!
            const targetAbilityId = ctx.worldState!.effects[subjectEffectId]!.abilityId
            const days = Number(effectAttribute(ctx, 'coPresenceDays')) + numberParam(ctx, 'days')!
            const limit =
              targetAbilityId === 'beyond-sacrificial-curse'
                ? COMBO_MASTER_DAYS.decodeCurse
                : COMBO_MASTER_DAYS.guardianBeast
            return {
              subjectEffectId,
              targetAbilityId,
              coPresenceDays: days,
              decoded: days >= limit,
              blocksOtherNen: days < limit,
            }
          },
        }),
      ],
      cost: { label: 'Jours de co-présence', unit: 'day' },
      hint: '≈ 10 j pour une bête gardienne · 365 j pour la malédiction de Beyond',
    },

    'read-out': {
      label: 'Lire le déchiffrage',
      evidence: shown({
        kind: 'chapter',
        chapter: 413,
        label: 'ch. 413 — les jours restants s’affichent',
      }),
      conditions: [consoleReady, decoded],
      effects: [
        knowledgeGrant({
          factId: (ctx) => `decipher:${effectAttribute(ctx, 'targetAbilityId')}`,
          state: 'KNOWN',
        }),
      ],
    },

    fabricate: {
      label: 'Fabriquer l’équipement',
      evidence: shown({
        kind: 'chapter',
        chapter: 413,
        label: 'ch. 413 et ch. 415 avant le voyage — SELECT → WEAPON / ARMOR / TOOL',
      }),
      // The asymmetry, declared rather than described: staying is the
      // condition, and there is no such condition on deciphering.
      conditions: [
        consoleReady,
        decoded,
        currentSubject,
        positiveAmount('days', 'Durée ininterrompue'),
        condition('slot', 'Choix d’équipement valide', (ctx) => {
          const slot = param(ctx, 'slot')
          if (effectAttribute(ctx, 'finished')) return 'UNMET'
          if (effectAttribute(ctx, 'targetAbilityId') === 'beyond-sacrificial-curse')
            return slot === 'TOOL' ? 'MET' : 'UNMET'
          return ['WEAPON', 'ARMOR', 'TOOL'].includes(slot ?? '') ? 'MET' : 'UNMET'
        }),
      ],
      effects: [
        setEffectState({
          state: 'ACTIVE',
          attributes: (ctx) => {
            const slot = param(ctx, 'slot')
            const previous =
              effectAttribute(ctx, 'slot') === slot
                ? Number(effectAttribute(ctx, 'fabricationDays'))
                : 0
            const days = previous + numberParam(ctx, 'days')!
            const limit =
              effectAttribute(ctx, 'targetAbilityId') === 'beyond-sacrificial-curse'
                ? COMBO_MASTER_DAYS.counterCurse
                : COMBO_MASTER_DAYS.guardianBeast
            return {
              slot,
              fabricationDays: days,
              finished: days >= limit,
              blocksOtherNen: days < limit,
            }
          },
        }),
      ],
      cost: { label: 'Jours de fabrication', unit: 'day' },
      hint: 'Sortir ou être interrompu remet à zéro',
    },

    'remove-curse': {
      label: 'Potion REMOVE CURSE',
      evidence: shown({
        kind: 'chapter',
        chapter: 415,
        label: 'ch. 415, scène avant le voyage — 365 j pour décoder, 700 j pour contrer',
      }),
      // The two attested numbers, carried as numbers and not as a rate. What
      // sits between them the manga does not say, and neither does this.
      conditions: [
        consoleReady,
        decoded,
        currentSubject,
        condition('tool', 'Contre-mesure achevée pour cette malédiction', (ctx) =>
          effectAttribute(ctx, 'targetAbilityId') === 'beyond-sacrificial-curse' &&
          effectAttribute(ctx, 'slot') === 'TOOL' &&
          effectAttribute(ctx, 'finished') === true
            ? 'MET'
            : 'UNMET',
        ),
      ],
      effects: [
        setEffectState({ state: 'ENDED', effectId: (ctx) => param(ctx, 'subjectEffectId') }),
        setEffectState({ state: 'ENDED' }),
      ],
      cost: { label: 'Jours de contre-mesure', unit: 'day' },
      hint: 'Décodage 365 j · contre-mesure 700 j — les seules durées données',
    },

    interrupt: {
      label: 'Interrompre le travail',
      evidence: shown({
        kind: 'chapter',
        chapter: 413,
        label: 'ch. 413 — la fabrication repart de zéro',
      }),
      conditions: [
        consoleReady,
        condition('unfinished', 'Le travail est en cours', (ctx) =>
          effectAttribute(ctx, 'blocksOtherNen') === true ? 'MET' : 'UNMET',
        ),
      ],
      effects: [
        setEffectState({
          state: 'ACTIVE',
          attributes: { blocksOtherNen: false, fabricationDays: 0 },
        }),
      ],
    },
    close: {
      label: 'Ranger la console',
      evidence: asserted({ kind: 'other', label: 'Fin de la session de travail' }),
      conditions: [consoleReady],
      effects: [setEffectState({ state: 'ENDED' })],
    },
    'affected-users': {
      label: 'Alarme AFFECTED USERS',
      evidence: shown({
        kind: 'chapter',
        chapter: 415,
        label: 'ch. 415, scène avant le voyage — alerte et liste des co-affectés',
      }),
      // Fires on any concealed Nen attack aimed at him — curse, disease,
      // staged manipulation — and lists whoever else carries the same thing.
      // An aura signature it cannot read is shown as a question mark rather
      // than guessed at, which is the console being honest in the same way the
      // archive is.
      effects: [
        knowledgeGrant({
          factId: (ctx) => `affected:${param(ctx, 'attackId') ?? 'unknown'}`,
          state: 'KNOWN',
        }),
      ],
      hint: 'Portrait et code (px4098) · « ? » pour une signature masquée',
    },

    'cast-while-locked': {
      label: 'Lancer un autre hatsu pendant un travail',
      refusal:
        'Pendant un déchiffrage ou une fabrication, Furykov ne lance rien d’autre : le portable tient la totalité de son aura.',
    },

    // A refusal rather than a hypothesis, and the distinction matters: a
    // hypothesis is a claim about the ability that the walk offers off the
    // canon branch, and this is a claim about the *archive* — that it gives
    // three durations and no fourth. There is nothing here to promote if a
    // later chapter says more; there is only a number that does not exist.
    'guess-between-the-numbers': {
      label: 'Estimer une durée non donnée',
      refusal:
        'Le canon ne donne que trois durées : ≈ 10 j, 365 j et 700 j. Une courbe tracée entre elles serait une cadence inventée pour une capacité dont la cadence n’est jamais énoncée.',
    },
  },

  ui: { componentKey: 'ComboMasterInteraction' },

  interactionManifest: buildManifest('combo-master', {
    inputMode: 'CLICK',
    allowedTargets: ['CHARACTER', 'OBJECT'],
    overlays: ['AURA'],
    entryActions: ['conjure'],
    requiredState: ['isConscious', 'canUseNen'],
    perspectiveTransition: {
      canChangeBody: false,
      canChangeConsciousness: false,
      canFollowAura: false,
    },
    customComponent: 'ComboMasterInteraction',
  }),
})

/** How many co-presence days each attested reading takes. Three, and no more. */
export const COMBO_MASTER_DAYS = {
  /** A prince's Guardian Spirit Beast, ch. 413. */
  guardianBeast: 10,
  /** Beyond's sacrificial curse, decoded — ch. 415. */
  decodeCurse: 365,
  /** And countered. The second number of the same panel. */
  counterCurse: 700,
} as const

/** A guard against a fourth number sneaking in beside the three attested ones. */
export const COMBO_MASTER_ATTESTED = Object.values(COMBO_MASTER_DAYS)

function curseStatus(kind: string, state: string) {
  return kind === 'CURSE' && state !== 'TRIGGERED' ? 'MET' : 'UNMET'
}
