import { describe, expect, it } from 'vitest'
import { shortestPath } from '../../hunt/navmesh'
import { pointInPolygon } from '@black-whale/scene-kit/tour/geometry-math'
import { patrolWitness } from '../patrol'
import {
  initialInfiltrationState,
  infiltrationReducer,
  type InfiltrationAction,
  type InfiltrationState,
} from '../state'
import { advanceEscortedWitness } from './escort'
import { MISSIONS, selectMission } from './definitions'
import { extractionStatus, missionObjectiveVisible, planMissionAction } from './interactions'
import { groundForMission, missionSetup } from './setup'
import type { MissionId } from './types'

function fixture(id: MissionId) {
  const ground = groundForMission(selectMission(id, 1, MISSIONS[id].variants[0].id))
  const setup = missionSetup(ground)
  let state = initialInfiltrationState(setup)
  return {
    ground,
    current: () => state,
    walkTo(spaceId: string, position = ground.graph.centers.get(spaceId)!) {
      state = infiltrationReducer(state, { type: 'WALKED', spaceId, position, moving: true })
    },
    act(type: 'EXTRACT' | 'VERIFY' | 'GAIN_TRUST' | 'ESCORT' | 'FOLLOW' | 'PLANT') {
      state = infiltrationReducer(state, { type })
    },
    send(action: InfiltrationAction) {
      state = infiltrationReducer(state, action)
    },
    waitForEscort() {
      for (let ticks = 0; ticks < 1500 && state.missionProgress?.escortingWitnessId; ticks++) {
        state = advanceEscortedWitness(state, 0.1)
      }
    },
    followCouriersPatrol() {
      const original = state.witnesses.find((witness) => witness.id === 'steward')!
      let courier = original
      for (let ticks = 0; ticks < 1500 && courier.spaceId === original.spaceId; ticks++) {
        courier = patrolWitness(courier, { ...ground, dt: 0.1 })
      }
      state = {
        ...state,
        witnesses: state.witnesses.map((witness) =>
          witness.id === courier.id ? courier : witness,
        ),
      }
      return courier
    },
  }
}

function objectiveState(state: InfiltrationState, id: string) {
  return state.objectives.find((objective) => objective.id === id)?.state
}

describe('mission interactions', () => {
  it('gains trust with the default Hatsu and extracts only once both people reach the exit', () => {
    const game = fixture('impossible-witness')
    const witness = game.current().witnesses.find((entry) => entry.id === 'steward')!
    expect(planMissionAction(game.current())).toMatchObject({
      action: 'GAIN_TRUST',
      available: false,
    })
    game.act('GAIN_TRUST')
    expect(objectiveState(game.current(), 'gain-trust')).toBe('unknown')
    game.walkTo(witness.spaceId, witness.position)
    expect(planMissionAction(game.current())).toMatchObject({
      action: 'GAIN_TRUST',
      available: true,
    })
    game.act('GAIN_TRUST')
    expect(objectiveState(game.current(), 'gain-trust')).toBe('unknown')
    game.send({ type: 'CONVINCE_WITNESS', proof: 'quiet-exit' })
    expect(objectiveState(game.current(), 'gain-trust')).toBe('unknown')
    game.send({ type: 'CONVINCE_WITNESS', proof: 'orders' })
    expect(game.current().hatsu.id).toBe('little-eye')
    expect(game.current().documentCopied).toBe(false)
    expect(planMissionAction(game.current())).toMatchObject({ action: 'ESCORT', available: true })
    game.act('ESCORT')

    const exit = game.current().extractionSpaceId
    expect(planMissionAction(game.current())).toMatchObject({
      spaceId: exit,
      reason: 'escort-in-progress',
    })
    for (const room of shortestPath(game.ground.graph, witness.spaceId, exit)!.slice(1)) {
      game.walkTo(room)
    }
    expect(extractionStatus(game.current())).toBe('objectives')
    game.act('EXTRACT')
    expect(game.current().outcome).toBe('playing')
    game.waitForEscort()
    expect(extractionStatus(game.current())).toBe('available')
    game.act('EXTRACT')
    expect(game.current().outcome).toBe('escaped')
  })

  it('follows a moving courier across rooms and checks the recipient at the rendezvous', () => {
    const game = fixture('courier')
    const courier = game.current().witnesses.find((witness) => witness.id === 'steward')!
    game.walkTo(courier.spaceId, courier.position)
    game.act('FOLLOW')
    game.act('FOLLOW')
    expect(objectiveState(game.current(), 'follow-courier')).toBe('unknown')
    const followed = game.followCouriersPatrol()
    expect(followed.spaceId).not.toBe(courier.spaceId)
    game.walkTo(followed.spaceId, followed.position)
    game.act('FOLLOW')
    expect(objectiveState(game.current(), 'follow-courier')).toBe('confirmed')
    const recipient = game.current().witnesses.find((witness) => witness.id === 'guard')!
    game.walkTo(recipient.spaceId, recipient.position)
    game.act('VERIFY')
    expect(objectiveState(game.current(), 'identify-recipient')).toBe('confirmed')
    expect(game.current().documentCopied).toBe(false)
  })

  it('requires an observed recipient and attributes the confirmation to the actual witness', () => {
    const game = fixture('courier')
    game.send({ type: 'SELECT_HATSU', id: 'dowsing-chain' })
    const courier = game.current().witnesses.find((witness) => witness.id === 'steward')!
    game.walkTo(courier.spaceId, courier.position)
    game.act('FOLLOW')
    const moved = game.followCouriersPatrol()
    game.walkTo(moved.spaceId, moved.position)
    game.act('FOLLOW')
    const recipient = game.current().witnesses.find((witness) => witness.id === 'guard')!
    game.walkTo(recipient.spaceId, [recipient.position[0] + 3, recipient.position[1]])
    game.send({ type: 'CAST_HATSU' })
    expect(objectiveState(game.current(), 'identify-recipient')).toBe('unknown')
    game.walkTo(recipient.spaceId, recipient.position)
    game.act('VERIFY')
    expect(game.current().missionProgress?.evidence?.at(-1)).toMatchObject({
      objectiveId: 'identify-recipient',
      source: 'investigation',
      witnessId: 'guard',
    })
  })

  it('places separate sources before checking the intelligence', () => {
    const game = fixture('three-princes')
    const [first, second] = game.current().missionProgress!.objectiveSpaces!['place-sources']
    const points = game.current().missionProgress!.placementPoints!
    game.walkTo(first, points[first])
    game.act('PLANT')
    game.act('PLANT')
    expect(objectiveState(game.current(), 'place-sources')).toBe('unknown')
    expect(planMissionAction(game.current())).toMatchObject({ spaceId: second })
    game.walkTo(second, points[second])
    game.act('PLANT')
    expect(objectiveState(game.current(), 'place-sources')).toBe('believed')
    game.walkTo(first)
    game.act('VERIFY')
    expect(objectiveState(game.current(), 'assess-intelligence')).toBe('unknown')
    game.send({ type: 'SUBMIT_INTELLIGENCE', spaceId: second })
    expect(objectiveState(game.current(), 'assess-intelligence')).toBe('invalidated')
    game.walkTo(game.current().extractionSpaceId)
    expect(extractionStatus(game.current())).toBe('available')
    game.act('EXTRACT')
    expect(game.current().outcome).toBe('escaped')
  })

  it('reveals the hidden listening-point objective on site', () => {
    const game = fixture('listening-device')
    const bonus = game.current().objectives.find((objective) => objective.id === 'rich-placement')!
    expect(missionObjectiveVisible(game.current(), bonus)).toBe(false)
    game.walkTo(game.current().missionProgress!.objectiveSpaces!['rich-placement'][0])
    expect(missionObjectiveVisible(game.current(), bonus)).toBe(true)
  })

  it('trades richer intelligence for a stronger trace at the exposed listening site', () => {
    const sheltered = fixture('listening-device')
    const exposed = fixture('listening-device')
    const locations = sheltered.current().missionProgress!.objectiveSpaces!['plant-device']
    for (const [index, run] of [sheltered, exposed].entries()) {
      const room = locations[index]
      run.walkTo(room, run.current().missionProgress!.placementPoints![room])
      run.act('PLANT')
    }
    expect(objectiveState(sheltered.current(), 'rich-placement')).toBe('unknown')
    expect(objectiveState(exposed.current(), 'rich-placement')).toBe('confirmed')
    expect(exposed.current().traces[0].strength).toBeGreaterThan(
      sheltered.current().traces[0].strength,
    )
  })

  it('honors distinct briefing variants with valid navigation to each authored room', () => {
    for (const mission of Object.values(MISSIONS)) {
      expect(new Set(mission.variants.map((variant) => variant.objectiveIndex)).size).toBe(3)
      for (const variant of mission.variants) {
        const selection = selectMission(mission.id, 123, variant.id)
        const ground = groundForMission(selection)
        const setup = missionSetup(ground)
        expect(selection.variant.id).toBe(variant.id)
        expect(setup.cover?.role).toBe(variant.authority)
        checkObjectives(ground, setup)
        for (const witness of setup.witnesses) {
          for (const room of witness.route) {
            expect(shortestPath(ground.graph, witness.spaceId, room)).not.toBeNull()
          }
        }
      }
    }
  })
})

function checkObjectives(
  ground: ReturnType<typeof groundForMission>,
  setup: ReturnType<typeof missionSetup>,
) {
  for (const rooms of Object.values(setup.missionProgress?.objectiveSpaces ?? {})) {
    for (const room of rooms) {
      expect(shortestPath(ground.graph, setup.extractionSpaceId, room)).not.toBeNull()
    }
  }
  for (const [room, point] of Object.entries(setup.missionProgress?.placementPoints ?? {})) {
    expect(
      pointInPolygon(point, ground.arena.spaces.find((space) => space.id === room)!.footprint),
    ).toBe(true)
  }
}
