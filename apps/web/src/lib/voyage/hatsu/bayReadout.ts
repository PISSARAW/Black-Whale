import type { BayState, Exercise, Text } from './catalogueTypes'
import type { HatsuBay } from './baySimulation'

type Meter = {
  label: Text
  reads: readonly (keyof BayState)[]
  value: (game: HatsuBay) => number
  unit?: string
}

const systems: Meter[] = [
  {
    label: ['Ouverture du sas', 'Gate opening'],
    reads: ['hatch'],
    value: (game) => game.world.boat.gate,
  },
  {
    label: ['Hauteur au palan', 'Hoist height'],
    reads: ['suspended', 'brake'],
    value: (game) => game.world.boat.height,
    unit: 'm',
  },
  {
    label: ['Tension de l’amarre', 'Line tension'],
    reads: ['moored', 'tow', 'coupling'],
    value: (game) => game.world.boat.strain / 5,
  },
  {
    label: ['Angle de barre', 'Helm angle'],
    reads: ['rudder'],
    value: (game) => game.world.systems.rudder * 32,
    unit: '°',
  },
  {
    label: ['Poussée demandée', 'Engine command'],
    reads: ['thrust'],
    value: (game) => game.world.systems.thrust,
  },
  {
    label: ['Prise d’eau dégagée', 'Clear engine intake'],
    reads: ['intake'],
    value: (game) => game.world.systems.intake,
  },
  {
    label: ['Eau embarquée', 'Flooding'],
    reads: ['leak', 'pump', 'wall'],
    value: (game) => game.world.boat.flood,
  },
  {
    label: ['Débit de pompe', 'Pump flow'],
    reads: ['pump'],
    value: (game) => game.world.systems.pump,
  },
  {
    label: ['Gîte due au ballast', 'Ballast list'],
    reads: ['ballast'],
    value: (game) => game.world.systems.ballast * 18,
    unit: '°',
  },
  {
    label: ['Chargement', 'Cargo load'],
    reads: ['cargo'],
    value: (game) => game.world.systems.cargo,
  },
  {
    label: ['Obstruction', 'Obstruction'],
    reads: ['obstruction'],
    value: (game) => game.world.systems.obstruction,
  },
]

export function metersFor(exercise: Exercise) {
  const relevant = new Set([
    ...Object.keys(exercise.initial),
    ...exercise.steps.flatMap((step) => step.flatMap((move) => Object.keys(move.effect))),
  ])
  return systems.filter(({ reads }) => reads.some((key) => relevant.has(key)))
}

export function readMeter(meter: Meter, game: HatsuBay) {
  const value = meter.value(game)
  if (!meter.unit) return `${Math.round(value * 100)} %`
  const display = meter.unit === '°' ? Math.round(value) : value.toFixed(1)
  return `${display} ${meter.unit}`
}
