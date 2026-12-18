import windows from './deckTravel.json'

export type TravelTest = keyof typeof windows.tests
function contains(span: number[] | null, second: number) {
  return !!span && span[0]! <= second && second <= span[1]!
}

// These bounds measure available time only, never actual presence or access.
export function travelAt(test: TravelTest, second: number) {
  if (!Number.isInteger(second)) return []
  return windows.cases.flatMap((cut, index) => {
    if (second < cut.lo || second > cut.hi) return []
    const { fits, short } = cut.legs[test]
    return [
      {
        combination: index + 1,
        done: cut.done,
        pending: cut.pending,
        sufficient: contains(fits, second),
        insufficient: contains(short, second),
      },
    ]
  })
}
