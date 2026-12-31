import { describe, expect, it } from 'vitest'
import { buildArena, type Arena } from '../../hunt/arena'
import { buildNavGraph, shortestPath } from '../../hunt/navmesh'
import { patrolWitness } from '../patrol'
import { debriefAxes } from '../debrief'
import { infiltrationReducer, initialInfiltrationState, type InfiltrationAction } from '../state'
import { MISSIONS, selectMission } from './definitions'
import { extractionStatus, planMissionAction } from './interactions'
import { advanceEscortedWitness } from './escort'
import { missionSetup } from './setup'
import type { MissionId } from './types'
import type { Vec2 } from '@black-whale/scene-kit/tour/types'

const arenas = new Map<Arena['id'], Arena>()

function missionRun(id: MissionId, variantId: string) {
  const selection = selectMission(id, 1, variantId)
  const idTerrain = selection.definition.terrain
  const arena = arenas.get(idTerrain) ?? buildArena(idTerrain)
  arenas.set(idTerrain, arena)
  const ground = { selection, arena, graph: buildNavGraph(arena) }
  let state = initialInfiltrationState(missionSetup(ground))
  return {
    ground,
    state: () => state,
    send(action: InfiltrationAction) {
      state = infiltrationReducer(state, action)
    },
    walk(room: string, preferred?: Vec2) {
      const route = shortestPath(ground.graph, state.player.spaceId!, room)
      expect(route, `route to ${room}`).not.toBeNull()
      for (const [index, spaceId] of route!.slice(1).entries()) {
        const previous = route![index]
        const door = arena.doorways.find(
          (entry) => [entry.a, entry.b].includes(previous) && [entry.a, entry.b].includes(spaceId),
        )!
        const position: Vec2 = [
          (door.start[0] + door.end[0]) / 2,
          (door.start[1] + door.end[1]) / 2,
        ]
        this.send({ type: 'WALKED', position, spaceId, moving: true })
      }
      this.send({
        type: 'WALKED',
        position: preferred ?? ground.graph.centers.get(room)!,
        spaceId: room,
        moving: true,
      })
    },
    reachObjective() {
      const plan = planMissionAction(state)!
      this.walk(plan.spaceId!, plan.at)
      expect(planMissionAction(state)?.available).toBe(true)
      return plan.action
    },
    followCourier() {
      const initial = state.witnesses.find((witness) => witness.id === 'steward')!
      this.walk(initial.spaceId, initial.position)
      this.send({ type: 'FOLLOW' })
      let current = initial
      for (let ticks = 0; ticks < 1200 && current.spaceId === initial.spaceId; ticks++) {
        current = patrolWitness(current, { ...ground, dt: 0.1 })
      }
      expect(current.spaceId).not.toBe(initial.spaceId)
      state = {
        ...state,
        witnesses: state.witnesses.map((witness) => (witness.id === 'steward' ? current : witness)),
      }
      this.walk(current.spaceId, current.position)
      this.send({ type: 'FOLLOW' })
      const recipient = state.witnesses.find((witness) => witness.id === 'guard')!
      this.walk(recipient.spaceId, recipient.position)
      this.send({ type: 'VERIFY' })
    },
    escort() {
      const contact = state.witnesses.find((witness) => witness.id === 'steward')!
      this.walk(contact.spaceId, contact.position)
      this.send({ type: 'CONVINCE_WITNESS', proof: 'orders' })
      this.send({ type: 'ESCORT' })
      this.walk(state.extractionSpaceId)
      for (let ticks = 0; ticks < 1500 && state.missionProgress?.escortingWitnessId; ticks++) {
        state = advanceEscortedWitness(state, 0.1)
      }
    },
  }
}

function completeMission(id: MissionId, run: ReturnType<typeof missionRun>) {
  if (id === 'courier') return run.followCourier()
  if (id === 'impossible-witness') return run.escort()
  run.send({ type: run.reachObjective() })
  if (id !== 'three-princes') return
  run.send({ type: run.reachObjective() })
  run.reachObjective()
  const [first, second] = run.state().missionProgress!.objectiveSpaces!['place-sources']
  run.send({
    type: 'SUBMIT_INTELLIGENCE',
    spaceId: run.state().mission.variantId.endsWith('-b') ? second : first,
  })
}

describe('all authored infiltration variants reach extraction', () => {
  for (const mission of Object.values(MISSIONS)) {
    for (const variant of mission.variants) {
      it(variant.id, () => {
        const run = missionRun(mission.id, variant.id)
        completeMission(mission.id, run)
        run.walk(run.state().extractionSpaceId)
        expect(extractionStatus(run.state())).toBe('available')
        run.send({ type: 'EXTRACT' })
        expect(run.state().outcome).toBe('escaped')
        expect(debriefAxes(run.state()).material).toBe('complete')
      })
    }
  }
})
