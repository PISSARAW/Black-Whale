import type { AnimatedHuman } from '../../src/lib/tour/humanAnimation'
import type { HumanFigure } from '../../src/lib/tour/humanFigure'

export type WardrobeActor = Pick<HumanFigure, 'root' | 'joints'> & { rig: AnimatedHuman }
