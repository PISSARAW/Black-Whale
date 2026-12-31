import type { InfectionProgressLike, MorenaGame } from './gameState.js'

function infectionLevel(progress?: InfectionProgressLike) {
  return progress ? (progress.member?.level ?? null) : 0
}

/**
 * The three conditions of Contagion, as this game left them.
 *
 * Winning the Yes is one of them; the kiss is another; the murder the recruit
 * has to witness happens after the table is cleared and is not this game's to
 * give. Reported rather than judged, because the interesting outcome is the
 * one where the guest walks out kissed and uninfected.
 */
export function infectionAfter(
  game: MorenaGame,
  progress?: InfectionProgressLike,
): {
  said: boolean
  kissed: boolean
  witnessed: boolean
  level: number | null
  /** Whether the answer, and everything after it, landed on somebody else. */
  proxied: boolean
  /** Whether Contagion itself changed hands at this table. */
  stolen: boolean
} {
  const said = game.verdict === 'infected' || game.verdict === 'forced'
  const stolen = game.aftermath.includes('stolen')
  // A Yes given by a puppet is a Yes given by nobody: the person who sat down
  // is not the person who was recruited, and the caster was never at the table
  // to be infected. It is the correct ceiling for the best-hidden fraud there
  // is — the proxy protects you and cannot win for you.
  const onMe = said && !game.proxied
  return {
    said,
    kissed: game.kissed && !game.proxied,
    witnessed: Boolean(progress?.witnessedMurder) && onMe && game.kissed,
    level: onMe ? infectionLevel(progress) : null,
    proxied: game.proxied,
    stolen,
  }
}

// ── What the game hands back to Contagion ──────────────────────────

/**
 * The three canonical conditions of Contagion, in the order they are met.
 *
 * They live here rather than in `module.ts` because the first of them *is*
 * this game: the checklist step named `game-won-yes` is what a hand played to
 * a Yes produces, and the second is a card bought with a kiss. Only the third
 * happens after the table has been cleared.
 */
export const INFECTION_STEPS = ['game-won-yes', 'kiss', 'witnessed-murder'] as const

export type InfectionStep = (typeof INFECTION_STEPS)[number]

/**
 * Which of the three conditions this hand actually established.
 *
 * The shape `checklist()` wants: a list to hand back as `completedSteps` when
 * Morena comes to spend the game on an infection. A game that has not closed
 * establishes nothing — a Yes is only a Yes once the last card is down.
 *
 * A proxied game establishes nothing either. The puppet said it and the puppet
 * was kissed; whoever cast it was never at the table to be infected.
 */
export function infectionStepsFrom(
  game: MorenaGame,
  progress?: InfectionProgressLike,
): InfectionStep[] {
  if (game.phase !== 'over' || game.proxied) return []
  const met: InfectionStep[] = []
  if (game.verdict === 'infected' || game.verdict === 'forced') met.push('game-won-yes')
  if (game.kissed) met.push('kiss')
  if (progress?.witnessedMurder && met.includes('game-won-yes') && met.includes('kiss')) {
    met.push('witnessed-murder')
  }
  return met
}

/**
 * The game flattened into effect attributes.
 *
 * Two readings of the same move, deliberately. The flat counters are what a
 * timeline projection or a dashboard column reads without deserialising
 * anything; `game` is the state itself, so a branch can be replayed to the
 * exact hand rather than to a summary of it. `docs/jeu-de-morena.md` §4.2 asks
 * for one event per move, and this is what that event carries.
 *
 * Everything here survives `JSON.parse(JSON.stringify(...))`, which is what the
 * world reducer does to the whole state on every event.
 */
export function summariseGame(game: MorenaGame): Record<string, unknown> {
  return {
    round: game.round,
    phase: game.phase,
    questionsLeft: game.questions.length,
    answersLeft: game.hand.length,
    asked: [...game.asked],
    hand: [...game.hand],
    graveyard: [...game.graveyard],
    kissed: game.kissed,
    manipulated: game.manipulated,
    shielded: game.shielded,
    proxied: game.proxied,
    technique: game.technique,
    bookmark: game.bookmark?.kind ?? null,
    riders: [...game.riders],
    aftermath: [...game.aftermath],
    verdict: game.verdict,
    finalCard: game.finalCard,
    ending: game.ending,
    completedSteps: infectionStepsFrom(game),
    game: JSON.parse(JSON.stringify(game)) as MorenaGame,
  }
}
