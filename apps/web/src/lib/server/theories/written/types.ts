import type { SourceArgument } from '../sourceArguments'
type WrittenPoint = Pick<SourceArgument, 'stance' | 'premise' | 'reasoning'> & { section: string }
export type WrittenSet = Record<string, { url: string; points: WrittenPoint[] }>
