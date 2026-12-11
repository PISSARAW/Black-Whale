import { designateBlinkyTarget } from '../../../../../web/src/lib/fighting/blinky'
import { createChrolloBook } from '../../../../../web/src/lib/fighting/chrolloBook'
import type { FightProjectile, FightState } from '../../../../../web/src/lib/fighting/types'

export function withBlinkyDebris(state: FightState): FightState {
  const start = designateBlinkyTarget(state, 'player', 'stone')
  const rock: FightProjectile = {
    id: start.nextProjectileId,
    owner: 'opponent',
    fighterId: 'phinks',
    shape: 'stone',
    matter: 'object',
    colour: '#998875',
    x: start.player.x + 7,
    y: 6.1,
    velocityX: 0,
    width: 0.9,
    height: 0.65,
    damage: 0,
    hitstun: 0,
    blockstun: 0,
    hitstop: 0,
    knockback: 0,
    targetZone: 'torso',
    concealed: false,
    age: 0,
    lifetime: 200,
  }
  const nen = {
    ...rock,
    id: rock.id + 1,
    x: start.player.x + 4,
    matter: 'nen',
    colour: '#bc9ad3',
  } as const
  return { ...start, nextProjectileId: rock.id + 2, projectiles: [rock, nen] }
}

export function withYorknewBook(state: FightState): FightState {
  return {
    ...state,
    player: {
      ...state.player,
      chrolloBook: createChrolloBook([
        'fun-fun-cloth',
        'indoor-fish',
        'lovely-ghostwriter',
        'chrollo-teleportation',
      ]),
    },
    battlefield: {
      interactionHeld: { player: false, opponent: false },
      completed: { player: 0, opponent: 0 },
      entities: [
        {
          id: 'yorknew-sealed-room',
          kind: 'room',
          owner: 'neutral',
          x: (state.player.x + state.opponent.x) / 2,
          y: 0,
          material: 'real',
          present: true,
          sealed: true,
          health: 100,
        },
      ],
    },
  }
}
