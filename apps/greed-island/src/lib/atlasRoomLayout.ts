// The rear display leaves a free aisle between the door and the atlas furniture.
export const atlasRoomEntries = new Set(['34', '50'])

export function atlasRoomDisplay(width: number, depth: number) {
  const displayDepth = depth * 0.39
  return { width: width * 0.86, depth: displayDepth, z: (displayDepth - depth) / 2 + 0.07 }
}
