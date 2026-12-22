import type { SourceArgument } from '../sourceArguments'

type Point = Pick<SourceArgument, 'stance' | 'premise' | 'reasoning' | 'hypothesisId'> & {
  startSeconds: number
}

export type PassageSet = Record<string, { video: string; points: Point[] }>
