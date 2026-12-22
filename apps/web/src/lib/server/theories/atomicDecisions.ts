// Append one dated decision per individual test. Never infer an outcome
// from the parent theory, a P6 reading or the absence of a later mention.
export interface AtomicDecision {
  id: string
  chapter: number
  eventId: string
  verdict: 'confirmed' | 'refuted' | 'withdrawn'
  reason: { fr: string; en: string }
}

export const decisions: readonly AtomicDecision[] = []
