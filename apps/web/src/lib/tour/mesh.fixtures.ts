/**
 * Whether the quad starting at vertex `i` of a buffer stands up.
 *
 * The two surfaces on the deck that are lights are told apart by this and by
 * nothing else: a fitting lies flat under the ceiling, and a window's pane
 * stands in its wall. They used to share one buffer, which is what this was
 * written for; they no longer do — the glass carries the hour and a fitting
 * carries the room — so what it is for now is checking that the split holds.
 */
export const standsUp = (data: Float32Array, i: number) =>
  Math.abs(data[i + 1] - data[i + 4]) > 1e-6 || Math.abs(data[i + 1] - data[i + 7]) > 1e-6
