import {
  declaredFlag,
  condition,
  asserted,
  buildManifest,
  canUseNen,
  controlLink,
  defineAbility,
  effectIsLive,
  isConscious,
  knowledgeGrant,
  listParam,
  moveEntity,
  param,
  person,
  requiresParameter,
  setEffectState,
  shown,
  spawnNenEntity,
} from '@black-whale/ability-sdk'

const scoutId = (animalId: string): string => `little-eye-${animalId}`

const linkedHost = condition('host', 'Le petit animal porte cette sphère', (ctx) => {
  const link = ctx.worldState?.effects[param(ctx, 'effectId') ?? '']
  const host = param(ctx, 'animalId')
  return host && link?.targets[0]?.id === scoutId(host) ? 'MET' : 'UNMET'
})
const observedHere = condition('seen', 'Les sujets observés sont présents dans la pièce', (ctx) => {
  const location = param(ctx, 'locationId')
  const ids = listParam(ctx, 'observedEntityIds')
  if (ctx.actionId === 'film' && !ids.length) return 'UNMET'
  return ids.every((id) => {
    const at = ctx.worldState?.presences[id]
    return at?.certainty === 'CONFIRMED' && at.locationId === location
  })
    ? 'MET'
    : 'UNMET'
})

/**
 * Little Eye — Sayird → Kurapika → Oito
 *
 * An aura sphere on a small animal, and everything it sees and hears reaches its
 * holder. Replaying Oito's cockroach round (ch. 390) room by room fills
 * Kurapika's knowledge matrix live, and following the roach is the first real
 * use of `canFollowAura`.
 *
 * Canon detail the module keeps: the link survives the user losing consciousness,
 * so only the initial attachment requires them to be conscious.
 */
export const littleEye = defineAbility({
  id: 'little-eye',
  name: 'Little Eye',
  owner: 'sayird',
  category: 'manipulator',

  site: {
    kind: 'scout',
    instruction:
      'Put the sphere on a host, then fly the insect room by room; aim at the room it is in to call it back. R changes its orders (Flown by hand, Working the deck, Filming): scouting it takes a door on its own, and filming, aiming at its own room records the room instead of recalling it.',
    rule: 'The possessed object is a flying insect enveloped in a blue Nen aura that can be remotely controlled to film.',
    cost: 'Very low aura · flying insect host',
    color: '#55c2ff',
    action: 'Pilot the insect',
  },

  conditions: [canUseNen()],

  targets: [person()],

  cost: { label: 'Très peu d’aura, mais un hôte animal vulnérable', amount: 1, unit: 'hôte' },

  actions: {
    attach: {
      label: 'Poser la sphère sur un insecte volant (ou petit animal)',
      evidence: shown({
        kind: 'chapter',
        chapter: 364,
        label: 'ch. 364 — la sphère posée sur un hôte minuscule',
      }),
      conditions: [
        isConscious(),
        requiresParameter('animalId', 'Un petit animal est choisi (hamster au maximum)'),
        declaredFlag('smallHost', true, 'Animal vivant de la taille maximale d’un hamster'),
      ],
      effects: [
        spawnNenEntity({
          reuseExisting: true,
          id: (ctx) => scoutId(param(ctx, 'animalId') ?? 'animal'),
          kind: 'NEN_ENTITY',
          label: 'Éclaireur Little Eye (Insecte volant)',
          metadata: (ctx) => ({
            animalId: param(ctx, 'animalId'),
            maxSize: 'hamster',
            survivesUserUnconsciousness: true,
            auraColor: 'blue',
            capabilities: ['film', 'fly', 'remote-control'],
          }),
        }),
        controlLink({
          vector: 'aura-sphere',
          mode: 'control',
          targets: (ctx) => [
            { id: scoutId(param(ctx, 'animalId') ?? 'animal'), kind: 'NEN_ENTITY' },
          ],
          attributes: { senses: ['sight', 'hearing'] },
        }),
      ],
    },

    scout: {
      label: 'Faire avancer l’éclaireur (Vol)',
      evidence: shown({
        kind: 'chapter',
        chapter: 368,
        label: 'ch. 368 — la ronde des cafards, pièce par pièce',
      }),
      // Deliberately no isConscious: the sphere keeps reporting even if its
      // holder passes out.
      conditions: [
        effectIsLive('effectId', 'La sphère est encore posée'),
        linkedHost,
        observedHere,
        requiresParameter('locationId', 'Une pièce est choisie'),
      ],
      effects: [
        moveEntity({
          entity: (ctx) => ({
            id: scoutId(param(ctx, 'animalId') ?? 'animal'),
            kind: 'NEN_ENTITY',
          }),
        }),
        // Each room crossed is a batch of facts, each carrying the roach it came
        // from — this is what lets the UI answer "how does Kurapika know that?".
        (ctx) =>
          listParam(ctx, 'observedEntityIds').flatMap((observedId) =>
            knowledgeGrant({
              factId: `present:${observedId}:${param(ctx, 'locationId') ?? 'room'}`,
              state: 'KNOWN',
            })(ctx).map((event) => ({
              ...event,
              sourceIds: [scoutId(param(ctx, 'animalId') ?? 'animal')],
            })),
          ),
      ],
    },

    film: {
      label: 'Filmer les environs',
      evidence: shown({
        kind: 'chapter',
        chapter: 368,
        label: 'ch. 368 — ce que voit l’hôte parvient à son porteur',
      }),
      conditions: [
        effectIsLive('effectId', 'La sphère est encore posée'),
        linkedHost,
        observedHere,
        condition('camera', 'L’éclaireur est dans la pièce filmée', (ctx) =>
          ctx.worldState?.presences[scoutId(param(ctx, 'animalId') ?? '')]?.locationId ===
          param(ctx, 'locationId')
            ? 'MET'
            : 'UNMET',
        ),
        requiresParameter('locationId', 'Une pièce est choisie'),
      ],
      effects: [
        (ctx) =>
          listParam(ctx, 'observedEntityIds').flatMap((observedId) =>
            knowledgeGrant({
              factId: `recorded:${observedId}:${param(ctx, 'locationId') ?? 'room'}`,
              state: 'KNOWN',
            })(ctx).map((event) => ({
              ...event,
              sourceIds: [scoutId(param(ctx, 'animalId') ?? 'animal')],
            })),
          ),
      ],
    },

    pilot: {
      label: 'Contrôler à distance',
      evidence: shown({
        kind: 'chapter',
        chapter: 368,
        label: 'ch. 368 — Oito dirige l’éclaireur à distance',
      }),
      conditions: [
        effectIsLive('effectId', 'La sphère est encore posée'),
        linkedHost,
        requiresParameter('locationId', 'Une direction ou pièce cible'),
        isConscious(),
      ],
      effects: [
        moveEntity({
          entity: (ctx) => ({
            id: scoutId(param(ctx, 'animalId') ?? 'animal'),
            kind: 'NEN_ENTITY',
          }),
        }),
      ],
    },

    'keep-while-unconscious': {
      label: 'Laisser courir pendant l’inconscience',
      // The canonical detail the module already encodes as a missing condition:
      // only the attachment needs a conscious user, not the link.
      evidence: shown({
        kind: 'chapter',
        chapter: 364,
        label: 'ch. 364 — le lien survit à la perte de conscience du porteur',
      }),
      conditions: [effectIsLive('effectId', 'La sphère est encore posée')],
      effects: [setEffectState({ state: 'ACTIVE', attributes: { survivesUnconsciousUser: true } })],
    },

    'attach-to-large-host': {
      label: 'Poser la sphère sur un grand animal',
      refusal: 'L’hôte doit rester minuscule : au-delà d’un hamster, la sphère ne prend pas',
      evidence: asserted({ kind: 'other', label: 'la limite de taille énoncée avec la capacité' }),
    },

    'survive-a-predator': {
      label: 'Échapper à un prédateur',
      refusal: 'L’hôte est fragile : mangé ou écrasé, l’éclaireur est perdu avec lui',
      evidence: shown({
        kind: 'chapter',
        chapter: 368,
        label: 'ch. 368 — les insectes disparaissent avec leurs hôtes',
      }),
    },

    dismiss: {
      label: 'Rappeler la sphère',
      evidence: asserted({ kind: 'other', label: 'la sphère se retire comme elle a été posée' }),
      conditions: [effectIsLive('effectId', 'La sphère est encore posée')],
      effects: [setEffectState({ state: 'ENDED' })],
    },
  },

  ui: { componentKey: 'LittleEyeScout' },

  interactionManifest: buildManifest('little-eye', {
    inputMode: 'TARGET_SELECTION',
    allowedTargets: ['CHARACTER', 'OBJECT', 'LOCATION'],
    overlays: ['CONTROL_LINK', 'RANGE'],
    entryActions: ['attach', 'pilot', 'film', 'scout', 'dismiss'],
    requiredState: ['canUseNen'],
    perspectiveTransition: {
      canChangeBody: false,
      canChangeConsciousness: false,
      // We literally follow the cockroach.
      canFollowAura: true,
    },
    customComponent: 'LittleEyeScout',
  }),
})
