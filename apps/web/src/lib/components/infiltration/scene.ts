import { createNenTechniqueState, transitionNen } from '@black-whale/nen-engine'
import type { Arena } from '$lib/hunt/arena'
import { infiltrationHatsuManifestations } from '$lib/infiltration/hatsuPresentation'
import type { InfiltrationState, Witness, WitnessId } from '$lib/infiltration/state'
import type { Apparition } from '$lib/tour/apparitions'
import { objectivesPermitExtraction } from '$lib/infiltration/missions/objectives'
import { centroid } from '$lib/tour/hatsu'
import { floorOf, type TierPlan } from '$lib/tour/blueprint'

const colours: Record<WitnessId, number> = {
  steward: 0x58a6ff,
  guard: 0xffb347,
  nenGuard: 0xff4f64,
}

function witnessNen(witness: Witness) {
  let nen = createNenTechniqueState<'head' | 'torso' | 'hands' | 'feet'>()
  if (witness.id !== 'nenGuard') {
    nen.mode = 'zetsu'
    return nen
  }
  if (witness.challenged) nen = transitionNen(nen, { type: 'KEN', on: true }).state
  if (witness.usesEn) nen = transitionNen(nen, { type: 'EN', radius: 8 }).state
  return nen
}

export function infiltrationFigures(
  game: InfiltrationState,
  arena: Arena,
  plan: TierPlan,
): Apparition[] {
  const room = (id?: string) => arena.spaces.find((space) => space.id === id) ?? arena.spaces[0]
  const witnesses = game.witnesses.map((witness): Apparition => ({
    id: witness.id,
    kind: 'avatar',
    colour: colours[witness.id],
    size: 0.42,
    y: floorOf(room(witness.spaceId), plan.tier),
    at: witness.position,
    heading: witness.heading,
    tierId: arena.tierId,
    spaceId: witness.spaceId,
    stage: 0,
    human: {
      role:
        witness.id === 'steward' ? 'steward' : witness.id === 'nenGuard' ? 'nen-guard' : 'guard',
      identity: `infiltration:${witness.id}`,
      alert: witness.challenged || witness.investigating !== null,
      pose: witness.investigating ? 'search' : 'walk',
      aura: witness.usesEn ? 'ten' : 'none',
      nen: witnessNen(witness),
    },
    hidden: false,
  }))
  return [
    ...witnesses,
    ...infiltrationHatsuManifestations(game).map((manifestation) => ({
      ...manifestation,
      y: floorOf(room(manifestation.spaceId), plan.tier) + 1.1,
      heading: 0,
      tierId: arena.tierId,
      stage: manifestation.stage ?? 0,
      hidden: false,
    })),
  ]
}

interface MissionPin {
  id: string | undefined
  label: string
  placement?: boolean
}

export function infiltrationMapMarkers(
  game: InfiltrationState,
  { arena, destinationId, fr }: { arena: Arena; destinationId: string; fr: boolean },
) {
  const placements = game.missionProgress?.placementPoints ?? {}
  return missionPins(game, fr).flatMap(({ id, label, placement }) => {
    const room = arena.spaces.find((space) => space.id === id && id !== destinationId)
    return room
      ? [{ at: (placement ? placements[room.id] : undefined) ?? centroid(room), label }]
      : []
  })
}

function missionPins(game: InfiltrationState, fr: boolean): MissionPin[] {
  const open = (id: string) =>
    game.objectives.some((item) => item.id === id && item.state === 'unknown')
  const locations = game.missionProgress?.objectiveSpaces ?? {}
  const labels = fr
    ? {
        exit: 'Point d’exfiltration',
        safe: 'Écoute abritée',
        exposed: 'Écoute exposée',
        duty: 'Tâche de couverture',
        register: 'Registre',
      }
    : {
        exit: 'Extraction point',
        safe: 'Screened listening post',
        exposed: 'Exposed listening post',
        duty: 'Cover duty',
        register: 'Register',
      }
  const pins: MissionPin[] = []
  if (objectivesPermitExtraction(game.objectives))
    pins.push({ id: game.extractionSpaceId, label: labels.exit })
  if (open('plant-device')) {
    const [safe, exposed] = locations['plant-device'] ?? []
    pins.push(
      { id: safe, label: labels.safe, placement: true },
      { id: exposed, label: labels.exposed, placement: true },
    )
  }
  if (open('perform-duty') && open('replace-register'))
    pins.push(...coverRoutePins(locations, labels))
  return pins
}

function coverRoutePins(
  locations: Record<string, string[]>,
  labels: { duty: string; register: string },
): MissionPin[] {
  return [
    { id: locations['perform-duty']?.[0], label: labels.duty },
    { id: locations['replace-register']?.[0], label: labels.register },
  ]
}
