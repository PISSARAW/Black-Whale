import type { Control } from './three/fieldMovement'

export const explorationKeys: Record<string, Control> = {
  arrowup: 'forward',
  arrowdown: 'back',
  arrowleft: 'turn-left',
  arrowright: 'turn-right',
  z: 'forward',
  w: 'forward',
  q: 'left',
  a: 'left',
  s: 'back',
  d: 'right',
  shift: 'run',
}
