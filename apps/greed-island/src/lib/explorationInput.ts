import type { Control } from './three/exploration'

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
}

function isMapInput(event: KeyboardEvent) {
  return event.target instanceof Element && Boolean(event.target.closest('[data-map-controls]'))
}

export function hasModifier(event: KeyboardEvent) {
  return event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || isMapInput(event)
}
