import type { Query } from './evaluate'
export const voyageQueries: Readonly<Record<string, Query>> = {
  'bw-043-1-claim-yacht': {
    when: [['departureHour', 'is', 0]],
    test: [
      ['separationSec', 'before', 'yachtMovementSec'],
      ['yachtPropulsion', 'is', 'independent'],
    ],
  },
  'bw-023-1-claim-survival': {
    when: [['departureHour', 'is', 0]],
    test: [
      ['landingSec', 'before', 'kurapikaActionSec'],
      ['landingSurvivor', 'is', 'Kurapika'],
    ],
  },
  'bw-044-1-claim-upper': {
    when: [['departureHour', 'is', 0]],
    test: [['yachtFinalState', 'is', 'submerged']],
  },
  'bw-044-1-claim-lower': {
    when: [['departureHour', 'is', 0]],
    test: [
      ['separationSec', 'before', 'lowerDeckObservationSec'],
      ['lowerDeckState', 'is', 'afloat'],
    ],
  },
  'bw-042-1-claim-failure': {
    when: [['departureHour', 'is', 0]],
    test: [
      ['departureHour', 'before', 'propulsionFailureHour'],
      ['propulsionFailureHour', 'before', 'arrivalHour'],
    ],
  },
  'bw-042-1-claim-sinking': {
    when: [['departureHour', 'is', 0]],
    test: [
      ['sinkingHour', 'before', 'arrivalHour'],
      ['hullState', 'is', 'submerged'],
    ],
  },
  'bw-042-1-claim-beyond': {
    when: [['prisoner', 'is', 'Beyond']],
    test: [
      ['evacuationSec', 'before', 'beyondActionSec'],
      ['beyondSurvivor', 'same', 'prisoner'],
    ],
  },
  'bw-042-1-claim-king': {
    when: [['departureSignal', 'is', 'horn']],
    test: [
      ['monarch', 'same', 'royalSurvivor'],
      ['evacuationSec', 'before', 'royalSightingSec'],
    ],
  },
  'bw-042-1-claim-hisoka': {
    when: [['casinoPlayer', 'is', 'Hisoka']],
    test: [
      ['evacuationSec', 'before', 'hisokaActionSec'],
      ['authenticatedSurvivor', 'same', 'casinoPlayer'],
    ],
  },
  'bw-042-1-claim-kurapika': {
    when: [['awakenedHunter', 'is', 'Kurapika']],
    test: [
      ['disasterSec', 'before', 'kurapikaRescueSec'],
      ['rescuedHunter', 'same', 'awakenedHunter'],
    ],
  },
  'bw-085-1-claim-stop': {
    when: [
      ['departureHour', 'is', 0],
      ['expeditionLogComplete', 'is', true],
    ],
    test: [
      ['finalPort', 'is', 'substituteContinent'],
      ['onwardDepartures', 'is', 0],
    ],
  },
}
