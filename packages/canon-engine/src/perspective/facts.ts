import type {
  Belief,
  Fact,
  KnowledgeState,
  PerspectiveDifference,
  SubjectiveFact,
} from '@black-whale/domain'

function assessBeliefs(trueFacts: Fact[], beliefs: Belief[]) {
  const beliefsBySubject = new Map<string, SubjectiveFact>()
  const factsBySubject = new Map<string, typeof trueFacts>()
  for (const fact of trueFacts) {
    if (fact.truthStatus !== 'CONFIRMED') continue
    const key = assertionKey(fact)
    const matching = factsBySubject.get(key)
    if (matching) matching.push(fact)
    else factsBySubject.set(key, [fact])
  }
  for (const belief of beliefs) {
    const key = assertionKey(belief)
    if (beliefsBySubject.has(key)) continue
    const facts = factsBySubject.get(key) ?? []
    const assessment = facts.some((fact) => sameValue(fact.value, belief.believedValue))
      ? 'corroborated'
      : facts.length > 0
        ? 'contradicted'
        : 'unverified'
    beliefsBySubject.set(key, {
      kind: 'belief',
      id: belief.id,
      subjectType: belief.subjectType,
      subjectId: belief.subjectId,
      predicate: belief.predicate,
      value: belief.believedValue,
      assessment,
      truthStatus: assessment === 'contradicted' ? 'CONTESTED' : undefined,
      sourceEventId: belief.sourceEventId,
      fromEventId: belief.fromEventId,
    })
  }

  return beliefsBySubject
}

export function knownFacts(trueFacts: Fact[], knowledge: KnowledgeState[], beliefs: Belief[]) {
  const beliefsBySubject = assessBeliefs(trueFacts, beliefs)
  const knowledgeByFact = new Map(knowledge.map((state) => [state.factId, state]))
  const subjectiveFacts: SubjectiveFact[] = [...beliefsBySubject.values()]
  for (const fact of trueFacts) {
    if (beliefsBySubject.has(assertionKey(fact))) continue
    const state = knowledgeByFact.get(fact.id)
    if (state?.epistemicState !== 'KNOWN' && state?.epistemicState !== 'BELIEVED') continue
    subjectiveFacts.push({
      ...fact,
      kind: 'editorial',
      epistemicState: state.epistemicState,
      acquisitionEventId: state.acquisitionEventId,
    })
  }

  return subjectiveFacts
}

type ComparableFact = Pick<SubjectiveFact, 'subjectId' | 'subjectType' | 'predicate' | 'value'> &
  Partial<Pick<SubjectiveFact, 'assessment'>>

function assertionKey({ subjectType, subjectId, predicate }: Omit<ComparableFact, 'value'>) {
  return JSON.stringify([subjectType, subjectId, predicate])
}

function sameArray(left: unknown, right: unknown): boolean {
  return (
    Array.isArray(left) &&
    Array.isArray(right) &&
    left.length === right.length &&
    left.every((value, index) => sameValue(value, right[index]))
  )
}

function sameValue(left: unknown, right: unknown): boolean {
  if (left === right) return true
  if (Array.isArray(left) || Array.isArray(right)) {
    return sameArray(left, right)
  }
  if (!left || !right || typeof left !== 'object' || typeof right !== 'object') return false
  const rightFields = right as Record<string, unknown>
  const fields = Object.entries(left)
  return (
    fields.length === Object.keys(right).length &&
    fields.every(
      ([key, value]) =>
        Object.prototype.hasOwnProperty.call(right, key) && sameValue(value, rightFields[key]),
    )
  )
}

function difference(
  left: ComparableFact | undefined,
  right: ComparableFact | undefined,
): PerspectiveDifference['differenceType'] | null {
  if (!left) return 'RIGHT_ONLY'
  if (!right) return 'LEFT_ONLY'
  if (!sameValue(left.value, right.value)) return 'CONTRADICTION'
  return left.assessment === right.assessment ? null : 'CONFIDENCE_GAP'
}

export function comparePerspectiveFacts(
  left: readonly ComparableFact[],
  right: readonly ComparableFact[],
): PerspectiveDifference[] {
  const leftByKey = new Map(left.map((fact) => [assertionKey(fact), fact]))
  const rightByKey = new Map(right.map((fact) => [assertionKey(fact), fact]))
  const keys = new Set([...leftByKey.keys(), ...rightByKey.keys()])
  const differences: PerspectiveDifference[] = []

  for (const key of keys) {
    const leftFact = leftByKey.get(key)
    const rightFact = rightByKey.get(key)
    const fact = leftFact ?? rightFact!

    const differenceType = difference(leftFact, rightFact)
    if (!differenceType) continue
    differences.push({
      subjectId: fact.subjectId,
      subjectType: fact.subjectType,
      predicate: fact.predicate,
      dimension: 'BELIEF',
      leftValue: leftFact ? leftFact.value : null,
      rightValue: rightFact ? rightFact.value : null,

      differenceType,
    })
  }
  return differences
}
