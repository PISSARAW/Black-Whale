import type { sources } from './sources'
import type { Revision } from '../registry'
type Copy = Revision['title']
export type Coin = {
  id: string
  key: keyof typeof sources
  chapter: number
  actors: string[]
  startSeconds?: number
  title: Copy
  premise: Copy
  condition: Copy
  summary: Copy
  check: Copy
  test: Copy
  limit: Copy
  objection: Copy
}
