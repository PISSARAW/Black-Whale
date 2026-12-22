import type { Query } from './evaluate'
type Condition = Query['test'][number]
export const requireAll = (...test: Condition[]): Query => ({ when: [], test })
export const given = (when: Condition[], ...test: Condition[]): Query => ({ when, test })
