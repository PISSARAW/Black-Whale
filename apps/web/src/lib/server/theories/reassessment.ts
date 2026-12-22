import type { Archive } from './history'
import type { Rating } from './credibility'

type Point = Archive['series'][string][number]
type Copy = { fr: string; en: string }
type Trigger = { kind: string }
const copy = (fr: string, en: string) => ({ fr, en })
const pending = copy(
  'Indice à vérifier avec le critère annoncé. Aucun point ajouté sur cette seule base.',
  'Check this clue against the stated test. This match alone adds no points.',
)
const indirect = copy(
  'Lien indirect. Seuls les prérequis et renforts étayés interviennent dans le calcul.',
  'Indirect link. Only prerequisites and supported links affect this calculation.',
)
function specific(rating: Rating, signals: Trigger[]): Copy | undefined {
  if (rating.decision) return rating.decision.reason
  if (signals.some((s) => s.kind === 'decision'))
    return copy(
      'Décision retirée, contestée ou inapplicable. Retour au calcul sur les preuves visibles.',
      'Withdrawn, disputed or inapplicable decision. Scoring uses visible evidence again.',
    )
  if (rating.encounter)
    return copy(
      'Présence vérifiée dans la même pièce. Aucune action déduite.',
      'Verified presence in the same room. No action inferred.',
    )
  if (rating.ceiling)
    return copy(
      'Plafond du prérequis ' + rating.ceiling,
      'Prerequisite ceiling from ' + rating.ceiling,
    )
  if (rating.spatial)
    return copy(
      'Condition spatiale ou temporelle exclue.',
      'Spatial or temporal condition ruled out.',
    )
}
function explanation(rating: Rating | undefined, signals: Trigger[], changed: boolean): Copy {
  const detail = rating && specific(rating, signals)
  if (detail) return detail
  if (changed || signals.some((s) => ['rating', 'reading', 'assessment'].includes(s.kind)))
    return rating
      ? copy(
          'Note recalculée avec les preuves, objections et liens visibles.',
          'Recalculated from visible evidence, objections and links.',
        )
      : copy(
          'Recalcul à partir des hypothèses centrales, des preuves et des prérequis.',
          'Recalculated from central hypotheses, evidence and prerequisites.',
        )
  if (signals.length && signals.every((s) => ['related', 'requires'].includes(s.kind)))
    return indirect
  return pending
}
function needsReview(rating: Rating | undefined, signals: Trigger[], state: string) {
  if (state === 'unrated') return true
  if (rating?.decision) return false
  return signals.some((s) =>
    ['scene', 'pair', 'decision', 'anchor', 'world', 'observation'].includes(s.kind),
  )
}
function score(row: Point | undefined, atom?: string) {
  return atom ? row?.assessment.credibility?.ratings[atom]?.score : row?.assessment.score
}
function status(before: number | null, after: number | null) {
  if (after === null) return 'unrated'
  if (before === null) return 'initial'
  return after === before ? 'stable' : 'changed'
}
function proof(rating?: Rating) {
  const evidence = rating?.decision ?? rating?.encounter
  return evidence
    ? { chapter: evidence.chapter, href: '/events/' + encodeURIComponent(evidence.eventId) }
    : null
}
function previousScore(prior: Point | undefined, now: Point | undefined, atom?: string) {
  return prior?.version === now?.version ? (score(prior, atom) ?? null) : null
}
export function reassess(
  points: Point[],
  chapter: number,
  { signals, atom }: { signals: Trigger[]; atom?: string },
) {
  const visible = points.filter((p) => p.chapter <= chapter)
  const now = visible.at(-1)
  const prior = visible.filter((p) => p.chapter < chapter).at(-1)
  const before = previousScore(prior, now, atom)
  const after = score(now, atom) ?? null
  const rating = atom ? now?.assessment.credibility?.ratings[atom] : undefined
  const state = status(before, after)
  const reason =
    after === null
      ? copy(
          'Données insuffisantes ou contradictoires. Vérification nécessaire.',
          'Insufficient or conflicting data. Review required.',
        )
      : explanation(rating, signals, state === 'changed')
  return {
    before,
    after,
    state,
    needsReview: needsReview(rating, signals, state),
    source: proof(rating),
    ...reason,
  }
}
