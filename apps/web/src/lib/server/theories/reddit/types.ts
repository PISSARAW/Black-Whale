import type { SourceArgument } from '../sourceArguments'
import type { Revision } from '../registry'

type Point = Pick<SourceArgument, 'stance' | 'premise' | 'reasoning'> & {
  section: string
  comment?: string
}
export type Threads = Record<
  string,
  { post: string; points: Point[] } & NonNullable<Revision['redditReview']>
>
