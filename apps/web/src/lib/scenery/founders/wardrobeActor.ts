import type { AnimatedHuman } from '@black-whale/scene-kit/tour/humanAnimation'
import type { HumanFigure } from '@black-whale/scene-kit/tour/humanFigure'

export type WardrobeActor = Pick<HumanFigure, 'root' | 'joints'> & { rig: AnimatedHuman }
