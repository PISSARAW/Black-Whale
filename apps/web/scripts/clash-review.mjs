// Provisional triage thresholds in scene units and radians per 60 Hz tick.
// Knockback and long props can legitimately exceed them.
export function reviewFlags({ frames, contacts }) {
  const flags = []
  for (const { frame, side, slide, turn, travel } of frames) {
    if (slide > 0.025) flags.push({ frame, side, slide })
    if (turn > Math.PI / 4) flags.push({ frame, side, turn })
    if (travel > 0.25) flags.push({ frame, side, travel })
  }
  for (const { frame, gap } of contacts) {
    if (gap === null || gap > 0.15) flags.push({ frame, gap })
  }
  return flags
}

function visible({ extent, turn, travel, slide }) {
  return Number.isFinite(extent) && extent <= 1 && Number.isFinite(turn + travel + (slide ?? 0))
}
export function validReview(result) {
  const { contacts, frames } = result.review
  const physical = result.hits === 2 && result.reactions >= 2 && result.overlap <= 1e-6
  const surfaces = contacts.length === 2 && contacts.every((c) => Number.isFinite(c.gap))
  return physical && surfaces && frames.length > 0 && frames.every(visible)
}
