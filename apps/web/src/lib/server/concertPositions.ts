import type { ClockScene, Step } from './scenePositions'

// Prefer the banquet cutaway over the end of the escape when the time windows
// overlap. The vision precedes the shot. Neither is timed against a flute note.
export function sceneRank(scene: ClockScene) {
  if (scene.id === '387.1') return 38300.25
  if (scene.id === '385.1') return 38300.5
  return scene.chapter * 100 + Number(scene.id.split('.')[1])
}

const hall = 'tier-1-banquet-hall'
export function concertSteps(scene: ClockScene, steps: Step[]): Step[] {
  if (scene.id === '382.5' || scene.id === '383.0') {
    const people = ['gantai', 'tamazo'].filter((id) => !steps.some((s) => s.people.includes(id)))
    if (people.length) steps.push({ people, place: hall, detail: scene.title })
  }
  if (scene.id === '383.1') {
    steps.push({
      people: ['keeney'],
      place: scene.location ?? null,
      moving: ['keeney'],
      detail: 'Keeney guide les jumelles vers le sas de secours.',
    })
  }
  // The launch happens during the solo. The death and return have no such bound.
  if (scene.id === '383.1' || scene.id === '383.2') {
    steps.push({
      people: ['melody'],
      place: hall,
      detail: 'Melody poursuit son solo pendant la fuite des jumelles.',
    })
  }
  return steps
}
