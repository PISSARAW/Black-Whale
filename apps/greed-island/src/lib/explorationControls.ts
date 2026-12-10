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

export const explorationPad: { control: Control; symbol: string; label: string }[] = [
  { control: 'forward', symbol: '↑', label: 'Avancer' },
  { control: 'run-forward', symbol: '↑↑', label: 'Courir en avant' },
  { control: 'left', symbol: '←', label: 'Marcher à gauche' },
  { control: 'back', symbol: '↓', label: 'Reculer' },
  { control: 'right', symbol: '→', label: 'Marcher à droite' },
]
