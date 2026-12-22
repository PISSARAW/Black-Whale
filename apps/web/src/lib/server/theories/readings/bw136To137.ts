import { supported, undecided, type ReadingIndex } from './model'

export const bw136To137: ReadingIndex = {
  'bw-136-1-claim-vision': [
    supported(
      [416, 417],
      'Le prince prévient Salkov avant le tir et attend en Zetsu. La préparation appuie une activation anticipée.',
      'The prince warns Salkov before the shot and waits in Zetsu. Preparation supports prior activation.',
    ),
    supported(
      [418],
      'La reprise montre le prince tester sa prévision avant l’entrée de Benjamin.',
      'The replay shows the prince testing foresight before Benjamin enters.',
    ),
  ],
  'bw-136-1-claim-witness': [
    undecided(
      [417],
      'Benjamin décrit un décès. Son seul témoignage ne distingue pas le corps réel du double.',
      'Benjamin reports a death. His account alone cannot distinguish the body from a double.',
    ),
    supported(
      [418],
      'Benjamin frappe la version prévue pendant que le véritable prince assiste à la scène.',
      'Benjamin strikes the predicted version as the actual prince watches.',
    ),
  ],
  'bw-136-1-claim-alive': [
    undecided(
      [416, 417],
      'Salkov connaît le plan mais ignore encore où commence l’illusion.',
      'Salkov knows the plan but still lacks the illusion’s starting point.',
    ),
    supported(
      [418],
      'Le prince prépare le faux testament et quitte la chambre après les coups.',
      'The prince arranges a false will and leaves the room after the blows.',
    ),
  ],
  'bw-137-1-claim-rate': [
    supported(
      [364, 368, 369],
      'Le coût annoncé d’une heure par seconde concorde avec environ 450 jours perdus pour trois heures d’usage.',
      'The stated hour per second matches roughly 450 days lost over three hours.',
    ),
  ],
  'bw-137-1-claim-death': [
    undecided(
      [368, 369],
      'Kurapika reprend connaissance. Le coût est attesté sans preuve d’un épuisement fatal de sa vie.',
      'Kurapika regains consciousness. The cost is established without evidence of fatal lifespan exhaustion.',
    ),
  ],
}
