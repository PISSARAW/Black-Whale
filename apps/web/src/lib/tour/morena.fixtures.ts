import { buildShip } from './blueprint'
import { dealTheGame, type MorenaGame, type TableKind } from './morena'

export const ship = buildShip()

/** A deal that always reaches for the same end of the hand, so a test can plan. */
export const first = () => 0

export const last = () => 0.999

// ── What a Hatsu does to twelve cards ─────────────────────────────

/** Always caught, and never caught, so detection is never the thing under test. */
export const caught_ = () => 0

export const clean = () => 0.999

/** A game with a technique in hand and the room as watchful as it really is. */
export const withTechnique = (kind: TableKind, over: Partial<MorenaGame> = {}): MorenaGame => ({
  ...dealTheGame({ marked: null, technique: kind }),
  ...over,
})
