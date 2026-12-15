import type { AppCard } from './appCard'
import { encodeMorenaChallenge, type MorenaChallenge } from '../tour/morenaChallenge'
export function morenaCard(challenge: MorenaChallenge | null): AppCard {
  if (!challenge) return { app: 'morena' }
  const {
    v,
    seed,
    detectionSeed,
    streak,
    rounds,
    verdict,
    marked,
    loadout: { technique, bookmark },
  } = challenge
  return {
    app: 'morena',
    result: challenge.streak + '.' + challenge.rounds,
    query:
      '?challenge=' +
      encodeMorenaChallenge({
        v,
        seed,
        detectionSeed,
        streak,
        rounds,
        verdict,
        marked,
        loadout: { technique, bookmark },
      }),
  }
}
