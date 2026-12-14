const PILOT_MS = 10_000
export const BLACK_VOICE_CONTACT_MS = 1_540

export const blackVoiceEndsAt = (now: number) => now + BLACK_VOICE_CONTACT_MS + PILOT_MS

/** The movement takes over at contact, with the full pilot window still ahead. */
export function blackVoiceMotion(until: number | null, now: number) {
  if (until === null || until <= now) return null
  const sinceCast = Math.max(0, now - (until - PILOT_MS - BLACK_VOICE_CONTACT_MS))
  return { sinceCast, active: sinceCast >= BLACK_VOICE_CONTACT_MS }
}
