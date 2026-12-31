import { aspect as mapAspect, type Point } from '@black-whale/island-kit/geography'
import { islandShelter } from '../islandShelter'
import { walkingPace } from '../islandWalk'
import type { effectMotion } from './cardEffects'

export type Control =
  'forward' | 'back' | 'left' | 'right' | 'turn-left' | 'turn-right' | 'run' | 'run-forward'

export function stepRelativeToView(position: Point, controls: Set<Control>, yaw: number) {
  const forward = Number(controls.has('forward')) - Number(controls.has('back'))
  const right = Number(controls.has('right')) - Number(controls.has('left'))
  const sin = Math.sin(yaw)
  const cos = Math.cos(yaw)
  return {
    x: position.x + sin * forward - cos * right,
    y: position.y + (cos * forward + sin * right) * mapAspect,
  }
}

export function readFieldControls(controls: Iterable<Control>) {
  const pressed = new Set(controls)
  const runForward = pressed.delete('run-forward')
  if (runForward) pressed.add('forward')
  const wantsRun =
    (pressed.delete('run') || runForward) &&
    (pressed.has('forward') || pressed.has('back') || pressed.has('left') || pressed.has('right'))
  return { pressed, wantsRun }
}

export function fieldStride(
  position: Point,
  motion: ReturnType<typeof effectMotion>,
  wantsRun: boolean,
) {
  const vehicle = Boolean(motion.vehicle)
  const running = wantsRun && !vehicle && !islandShelter(position)
  const pace = motion.speed * walkingPace(position, vehicle) * (running ? 1.66 : 1)
  return { pace, running }
}
