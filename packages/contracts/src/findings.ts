import type { Catalogue, Finding } from './types.js'

export type Invariant = (catalogue: Catalogue) => Finding[]

export function finding(rule: string, where: string, message: string): Finding {
  return { rule, where, message }
}
