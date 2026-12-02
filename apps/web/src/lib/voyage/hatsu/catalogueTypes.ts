import type { Binding } from './freeBindings'

export type Text = readonly [fr: string, en: string]
export type BayState = {
  thrust: number
  rudder: number
  moored: number
  brake: number
  hatch: number
  pump: number
  leak: number
  ballast: number
  cargo: number
  clearance: number
  suspended: number
  stored: number
  coupling: number
  tow: number
  obstruction: number
  crew: number
  relief: number
  probe: number
  signal: number
  charge: number
  pressure: number
  nenLock: number
  deformation: number
  wall: number
  fender: number
  transfer: number
  autonomy: number
  ignition: number
  assistance: number
  intake: number
}

export type Effect = Partial<BayState> & {
  impulse?: readonly [forward: number, lateral: number, arm: number]
  chargedImpulse?: true
  launchAt?: readonly [x: number, z: number, height: number]
  forecast?: true
  emperorTime?: true
}
export type Outcome = { effect: Effect; notice: Text }

export type Maneuver = {
  label: Text
  effect: Effect
  seconds: number
  retry?: Text
  cancel?: Text
  outcomes?: readonly Outcome[]
}
export type Exercise = {
  direct?: 'blinky'
  bindings?: readonly Binding[]
  initial: Partial<BayState>
  steps: readonly (readonly Maneuver[])[]
}

export function text(value: string): Text {
  const [fr, en] = value.split('~')
  if (!fr || !en) throw new Error(`Missing translation for ${value}`)
  return [fr, en]
}

export function act(label: string, effect: Effect, seconds = 0): Maneuver {
  return { label: text(label), effect, seconds }
}

export function retry(action: Maneuver, outcome: string): Maneuver {
  return { ...action, retry: text(outcome) }
}

export function exercise(
  initial: Partial<BayState>,
  ...steps: (Maneuver | Maneuver[])[]
): Exercise {
  return { initial, steps: steps.map((step) => (Array.isArray(step) ? step : [step])) }
}

export function interruptible(action: Maneuver, outcome: string): Maneuver {
  return { ...action, cancel: text(outcome) }
}

export function withDraw(action: Maneuver, outcomes: readonly Outcome[]): Maneuver {
  return { ...action, outcomes }
}
