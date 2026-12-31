import type { WallSegment } from '@black-whale/scene-kit/tour/types'

/** A wall running along x = 0, from z = -10 to z = 10. */
export const wall: WallSegment[] = [{ spaceId: 'a', start: [0, -10], end: [0, 10] }]
