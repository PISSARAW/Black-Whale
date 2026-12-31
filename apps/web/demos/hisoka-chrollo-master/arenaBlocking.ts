import type { ActorCue, Point, Shot } from '../../src/lib/scenery/arena/types'

const cameras: Record<string, Shot['camera']> = {
  '353.04': {
    from: [3.62, 4.88, -13.24],
    to: [3.22, 5.65, -13.86],
    look: [-0.15, 5.04, -14.56],
    endLook: [-0.42, 7.04, -15.01],
    fov: 58,
  },
  '355.02': {
    from: [-8.29, 11.83, -16.72],
    to: [-6.06, 9.69, -11.15],
    look: [-8.51, 11.53, -17.85],
    endLook: [-6.75, 2.66, -10.72],
    fov: 55,
  },
  '355.09': {
    from: [-3.78, -0.18, -5.64],
    to: [-3.64, -0.21, -5.32],
    look: [-2.71, -0.13, -4.74],
    endLook: [-3.02, -0.24, -4.71],
    fov: 41,
  },
}

function onSteps(actor: ActorCue, i: number): ActorCue {
  if (actor.role !== 'civil') return actor
  const high = i === 0
  const at: Point = [actor.at[0], high ? 2.64 : 2.36, high ? -14.19 : -13.42]
  const end: Point = [actor.end?.[0] ?? at[0], high ? 3.2 : 2.92, high ? -15.63 : -14.91]
  return { ...actor, at, end }
}

function toTread(actor: ActorCue): ActorCue {
  const [x, height, z] = actor.at
  const angle = Math.atan2(x, z)
  const row = height < 1.5 ? [10.31, 1.0] : height < 2.4 ? [11.44, 1.85] : [12.63, 3.72]
  const at: Point = [Math.sin(angle) * row[0], row[1], Math.cos(angle) * row[0]]
  return { ...actor, at }
}

export function fitArena(shot: Shot) {
  const camera = cameras[shot.id]
  if (!camera) return shot
  const actors =
    shot.id === '353.04'
      ? shot.actors.map(onSteps)
      : shot.id === '355.02'
        ? shot.actors.map(toTread)
        : shot.actors
  return { ...shot, camera, actors }
}
