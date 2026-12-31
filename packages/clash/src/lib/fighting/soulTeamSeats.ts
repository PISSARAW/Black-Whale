import type { SoulBodyRecord } from './halkenburgSoulBodies'
import type { FightSide, FightState } from './types'

/** Reserves stay off stage; the stock ledger may refer to an already collected physical body. */
export function teamSoulBodies(state: FightState): SoulBodyRecord[] {
  if (!state.teamMatch) return []
  return (['player', 'opponent'] as const).flatMap((side) =>
    state.teamMatch!.seats[side].members.map((body, index) => {
      const key = body.halkSoul?.key ?? `team:${side}:${index}`
      return {
        key,
        body: body.halkSoul
          ? body
          : {
              ...body,
              halkSoul: {
                key,
                origin: side,
                offstage: index !== state.teamMatch!.seats[side].active,
                mind: {
                  key: `mind:${side}:${index}`,
                  side,
                  principal: true,
                  identity: body.halkenburgOrigin ?? body.id,
                  teamIndex: index,
                },
              },
            },
      }
    }),
  )
}

export function syncSoulTeamSeats(state: FightState, bodies: SoulBodyRecord[]): FightState {
  const team = state.teamMatch
  if (!team) return state
  const seat = (side: FightSide) => ({
    ...team.seats[side],
    members: team.seats[side].members.map((old, index) => {
      const key = `mind:${side}:${index}`,
        item = state.halkSoulMinds!.find((candidate) => candidate.mind.key === key)
      const body = bodies.find((record) => record.key === item?.body)?.body ?? old
      return {
        ...body,
        halkSoulAlive: item ? item.alive && !item.eliminated : body.health > 0,
        halkTeamMind: key,
      }
    }),
  })
  return {
    ...state,
    teamMatch: { ...team, seats: { player: seat('player'), opponent: seat('opponent') } },
  }
}

/** A temporary assist cannot retreat off stage with a newly persistent transfer. */
export function interruptSoulTeamRelays(state: FightState): FightState {
  const team = state.teamMatch
  if (!team) return state
  return {
    ...state,
    teamMatch: {
      ...team,
      seats: {
        player: { ...team.seats.player, relay: null },
        opponent: { ...team.seats.opponent, relay: null },
      },
    },
  }
}
