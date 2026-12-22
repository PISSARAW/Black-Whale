import { timing } from './historical/pacing'
import { early } from './historical/early'
import { late } from './historical/late'
import { calibrate, metrics } from './backtest'
import { isolatedScore } from './credibility'

const label = (fr: string, en: string) => ({ fr, en })
type Text = ReturnType<typeof label>
export type HistoricalCase = {
  kind?: 'story' | 'pacing'
  source: string
  date: string
  chapter: number
  claim: Text
  rationale: Text
  profile: Parameters<typeof isolatedScore>
  resolved: number
  outcome: 0 | 1
  verdict: Text
}

// Date of the discussion, not a certified timestamp of the last edit.
// One falsifiable proposition per reveal. Never use these rows to issue locks.
const cases: HistoricalCase[] = [
  {
    source: '9phjvn/comment/e81ysyz',
    date: '2018-10-19',
    chapter: 385,
    claim: label(
      'La musique de Senritsu produit la fausse scène du tir vue par Theta.',
      'Melody’s music creates the false shooting scene Theta sees.',
    ),
    rationale: label(
      'Le concert coïncide avec le tir. Lui attribuer la scène exige un effet supplémentaire alors que le prince teste son Zetsu.',
      'The concert coincides with the shot. Attributing the scene to music requires an extra effect while the prince is testing Zetsu.',
    ),
    profile: ['context', 'step', 'alternative'],
    resolved: 387,
    outcome: 0,
    verdict: label(
      'Le point de vue du prince montre sa vision préalable et son esquive.',
      'The prince’s perspective shows his advance vision and his dodge.',
    ),
  },
  {
    source: 'yfoddi',
    date: '2022-10-28',
    chapter: 392,
    claim: label(
      'La Brigade capturera Luini vivant pour Feitan lors de cette confrontation.',
      'The Troupe will take Luini alive for Feitan in this encounter.',
    ),
    rationale: label(
      'Feitan a déjà interrogé la Chouette. Il faudrait maîtriser Luini à travers son passage au lieu de le frapper.',
      'Feitan previously interrogated Owl. They would need to restrain Luini through his opening instead of striking him.',
    ),
    profile: ['precedent', 'step', 'alternative'],
    resolved: 393,
    outcome: 0,
    verdict: label('Nobunaga tue Luini sur place.', 'Nobunaga kills Luini on the spot.'),
  },
  {
    source: 'z4alle',
    date: '2022-11-25',
    chapter: 396,
    claim: label(
      'Sarasa ne survivra pas à sa sortie solitaire.',
      'Sarasa will not survive her solo outing.',
    ),
    rationale: label(
      'Le départ isolé et les enlèvements signalent un danger précis. Une disparition sans décès reste possible.',
      'Her lone trip and the abductions point to a specific danger. She could still go missing and survive.',
    ),
    profile: ['clue', 'none', 'alternative'],
    resolved: 397,
    outcome: 1,
    verdict: label(
      'Les enfants retrouvent le corps de Sarasa.',
      'The children find Sarasa’s body.',
    ),
  },
  {
    source: 'znedym',
    date: '2022-12-16',
    chapter: 398,
    claim: label(
      'Bonolenov se fait passer pour Hisoka au pont 3.',
      'Bonolenov poses as Hisoka on Tier 3.',
    ),
    rationale: label(
      'Au chapitre 377, Bonolenov évoque ses transformations. Relier cette faculté au visage du chapitre 392 suppose un déguisement. Le vrai Hisoka reste possible.',
      'Bonolenov describes transformations in chapter 377. Linking that ability to the face in chapter 392 assumes a disguise. It could still be Hisoka.',
    ),
    profile: ['precedent', 'step', 'alternative'],
    resolved: 405,
    outcome: 1,
    verdict: label(
      'Le récit révèle le rôle de Bonolenov. Le motif du billet VIP reste hors test.',
      'The disguise is revealed. The proposed VIP ticket motive is outside the test.',
    ),
  },
  {
    source: '1g80nze/comment/lsum9d9',
    date: '2024-10-20',
    chapter: 403,
    claim: label(
      'Le corps d’origine de Halkenburg mourra après l’attaque du tribunal.',
      'Halkenburg’s original body will die after the courthouse attack.',
    ),
    rationale: label(
      'Le malaise et le plan au TSK-17 indiquent un danger précis. Le malaise peut aussi être temporaire.',
      'The collapse and TSK-17 plan signal a specific risk. The collapse could also be temporary.',
    ),
    profile: ['clue', 'none', 'alternative'],
    resolved: 404,
    outcome: 1,
    verdict: label(
      'L’hôpital annonce la mort du corps d’origine. Ce test ne tranche pas le sort de la conscience.',
      'The hospital reports the original body’s death. This does not settle the fate of his consciousness.',
    ),
  },
  {
    source: '1gtfd6s/comment/lxlzf1f',
    date: '2024-11-17',
    chapter: 407,
    claim: label(
      'Morena recherche une spécialiste en recrutant Borksen.',
      'Morena is recruiting Borksen for a Specialist affinity.',
    ),
    rationale: label(
      'La compatibilité demandée pourrait concerner le Nen, mais la proximité du prince fournit une autre explication.',
      'Compatibility might refer to Nen affinity, but access to the prince also explains the choice.',
    ),
    profile: ['context', 'step', 'alternative'],
    resolved: 408,
    outcome: 1,
    verdict: label(
      'Morena identifie la spécialisation recherchée. Aucun transfert de pouvoir à Matvere n’est présumé.',
      'Morena identifies the desired specialization. This does not presume a transfer to Matvere.',
    ),
  },
  {
    source: '1h453ig',
    date: '2024-12-01',
    chapter: 409,
    claim: label(
      'Borksen pouvait sortir avec X mais y renonce pour acquérir une capacité.',
      'Borksen could leave with X but passes it up to obtain an ability.',
    ),
    rationale: label(
      'Ses questions sur les capacités et la carte Oui sont compatibles avec un calcul personnel. Le jeu peut aussi la contraindre.',
      'Her questions about abilities and the Yes card fit a personal strategy. The game could also constrain her.',
    ),
    profile: ['partial', 'step', 'alternative'],
    resolved: 410,
    outcome: 0,
    verdict: label(
      'La sanction pour triche exclut X. Le choix entre Oui et Non lui appartient encore.',
      'The cheating penalty rules out X. She still chooses between Yes and No.',
    ),
  },
]

const corpus = [...cases, ...early, ...late, ...timing].sort((a, b) => a.chapter - b.chapter)
type Scored = HistoricalCase & { score: number }

// Sensitivity check: first prediction by reading chapter, then stable source
// order for ties. Never choose by outcome, error or popularity.
function firstPerChapter(rows: Scored[]) {
  const seen = new Set<number>()
  return rows.filter((row) => {
    if (seen.has(row.resolved)) return false
    seen.add(row.resolved)
    return true
  })
}

function replay(rows: Scored[], training = rows) {
  return rows.map((row) => {
    const past = training.filter(
      (other) => other.resolved < row.chapter && other.score === row.score,
    )
    const prior = firstPerChapter(past).map((other) => ({ ...other, adjusted: other.score }))
    return { ...row, ...calibrate(row.score, prior) }
  })
}

function scoredAt(rows: HistoricalCase[], chapter: number) {
  return rows
    .filter((row) => row.resolved <= chapter)
    .map((row) => ({ ...row, score: isolatedScore(...row.profile) }))
}

export function historicalAt(chapter: number) {
  const visible = scoredAt(corpus, chapter)
  const story = visible.filter((row) => row.kind !== 'pacing')
  const results = replay(story)
  const pacing = replay(visible.filter((row) => row.kind === 'pacing'))
  const balanced = replay(firstPerChapter(story))
  return {
    ...metrics(results),
    results,
    trained: metrics(results.filter((row) => row.training > 0)),
    balanced: metrics(balanced),
    pacing: { ...metrics(pacing), results: pacing },
    original: metrics(replay(scoredAt(cases, chapter))),
    later: metrics(
      replay(
        story.filter((row) => row.chapter >= 391),
        story.filter((row) => row.resolved < 391),
      ),
    ),
  }
}
