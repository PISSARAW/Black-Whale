import { catalogue01 } from './catalogue01'
import { catalogue02 } from './catalogue02'
import { catalogue03 } from './catalogue03'
import { catalogue04 } from './catalogue04'
import { catalogue05 } from './catalogue05'
import { act, type Exercise } from './catalogueTypes'
import { bindExercise, type Binding, type TargetLayout } from './freeBindings'
import { firstLayouts } from './catalogueLayouts'
import { otherLayouts } from './catalogueLayoutsOther'

export const voyageHatsuExercises = {
  ...catalogue01,
  ...catalogue02,
  ...catalogue03,
  ...catalogue04,
  ...catalogue05,
} satisfies Record<string, Exercise>

const layouts = { ...firstLayouts, ...otherLayouts } satisfies Record<
  Exclude<keyof typeof voyageHatsuExercises, 'blinky'>,
  TargetLayout
>

export function voyageHatsuExercise(id: string): Exercise | undefined {
  const exercise = voyageHatsuExercises[id as keyof typeof voyageHatsuExercises]
  if (!exercise || 'direct' in exercise) return exercise
  const bindings = bindExercise(exercise, layouts[id as keyof typeof layouts])
  return { ...exercise, bindings: customBindings[id]?.(bindings) ?? bindings }
}

function blackVoiceBindings(bindings: Binding[]): Binding[] {
  const [, port, starboard, release] = bindings as [Binding, Binding, Binding, Binding]
  return [
    {
      target: 'pilot',
      unless: ['pilot-antenna'],
      grants: ['pilot-antenna'],
      action: act('Poser une antenne sur le timonier~Attach an antenna to the helmsman', {
        charge: 0.5,
      }),
    },
    {
      target: 'relief',
      unless: ['relief-antenna'],
      grants: ['relief-antenna'],
      action: act('Poser une antenne sur la relève~Attach an antenna to the relief operator', {
        charge: 0.5,
      }),
    },
    port,
    starboard,
    release,
  ]
}

function orderStampBindings(bindings: Binding[]) {
  const [stamp, ...other] = bindings
  return [
    {
      ...stamp!,
      action: act(
        'Estampiller la marionnette bâbord~Stamp the port puppet',
        { crew: 0.65, charge: 0.1 },
        1.1,
      ),
    },
    {
      target: 'puppet2' as const,
      grants: ['starboard-capstan-stamped'],
      action: act(
        'Estampiller la marionnette tribord~Stamp the starboard puppet',
        { relief: 0.65, charge: 0.1 },
        1.1,
      ),
    },
    ...other,
    {
      target: 'starboard' as const,
      needs: ['starboard-capstan-stamped'],
      action: act(
        'Commander seulement le cabestan tribord~Command only the starboard capstan',
        { moored: 0, tow: 0.75, coupling: 0.45 },
        1.4,
      ),
    },
  ]
}

function clothBindings(bindings: Binding[]) {
  return [
    ...bindings,
    {
      target: 'bundle' as const,
      state: { stored: 1 },
      unless: ['bundle-on-ramp'],
      action: act(
        'Déplier le canot à son point de rangement~Unwrap the lifeboat where it was stored',
        { stored: 0, coupling: 1 },
      ),
    },
  ]
}

function sunAndMoonBindings(bindings: Binding[]): Binding[] {
  const [sun, moon, sample, contact] = bindings as [Binding, Binding, Binding, Binding]
  const reversePort = act('Marquer la bouée bâbord Lune~Mark the port buoy with Moon', {
    charge: 0.45,
  })
  const reverseStarboard = act('Marquer la bouée tribord Soleil~Mark the starboard buoy with Sun', {
    charge: 0.45,
  })
  return [
    { ...sun, unless: ['sun-on-port'], clears: ['moon-on-port'] },
    {
      target: 'buoyPort',
      needs: ['sun-on-port'],
      clears: ['sun-on-port'],
      grants: ['moon-on-port'],
      action: reversePort,
    },
    { ...moon, unless: ['moon-on-starboard'], clears: ['sun-on-starboard'] },
    {
      target: 'buoyStarboard',
      needs: ['moon-on-starboard'],
      clears: ['moon-on-starboard'],
      grants: ['sun-on-starboard'],
      action: reverseStarboard,
    },
    sample,
    contact,
    {
      ...contact,
      needs: ['moon-on-port', 'sun-on-starboard'],
      clears: ['moon-on-port', 'sun-on-starboard'],
    },
  ]
}

const customBindings: Record<string, (bindings: Binding[]) => Binding[]> = {
  'black-voice': blackVoiceBindings,
  'sun-and-moon': sunAndMoonBindings,
  'order-stamp': orderStampBindings,
  'fun-fun-cloth': clothBindings,
}
