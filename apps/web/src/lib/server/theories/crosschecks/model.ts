export type Relation = 'conflict' | 'requires' | 'reinforces' | 'same'
// Only "requires" is directed: the left claim needs the right claim in this scenario.
export type Comparison = [left: string, relation: Relation, right: string, fr: string, en: string]
