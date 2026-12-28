import { supported, undecided, type ReadingIndex } from './model'

export const bw136To137: ReadingIndex = {
  'bw-136-1-claim-vision': [
    supported(
      [416, 417],
      'Le prince prévient Salkov avant le tir et attend en Zetsu. La préparation appuie une activation anticipée.',
      'The prince warns Salkov before the shot and waits in Zetsu. Preparation supports prior activation.',
    ).withObjection(
      'Prévenir Salkov pourrait relever d’un plan de secours préparé sans vision précise du tir.',
      'Warning Salkov could reflect a contingency plan made without a precise vision of the shot.',
    ),
    supported(
      [418],
      'La reprise montre le prince tester sa prévision avant l’entrée de Benjamin.',
      'The replay shows the prince testing foresight before Benjamin enters.',
    ).withObjection(
      'Un essai préliminaire ne prouve pas isolément que la même fenêtre prédictive couvrait encore le tir.',
      'A preliminary test alone cannot prove the same prediction window still covered the shot.',
    ),
  ],
  'bw-136-1-claim-witness': [
    undecided(
      [417],
      'Benjamin décrit un décès. Son seul témoignage ne distingue pas le corps réel du double.',
      'Benjamin reports a death. His account alone cannot distinguish the body from a double.',
    ).withObjection(
      'Une erreur d’identification ordinaire pourrait produire le même témoignage de décès.',
      'An ordinary identification error could produce the same death report.',
    ),
    supported(
      [418],
      'Benjamin frappe la version prévue pendant que le véritable prince assiste à la scène.',
      'Benjamin strikes the predicted version as the actual prince watches.',
    ).withObjection(
      'Une simple esquive laisserait Benjamin voir un déplacement. Le fait qu’il continue de viser le corps affaiblit cette objection.',
      'A simple dodge would let Benjamin see movement. His continued targeting of the body weakens that objection.',
    ),
  ],
  'bw-136-1-claim-alive': [
    undecided(
      [416, 417],
      'Salkov connaît le plan, mais il ignore encore à quel moment l’illusion commence.',
      'Salkov knows the plan but still cannot tell when the illusion begins.',
    ).withObjection(
      'La confiance préalable du prince pourrait être démentie par un coup supplémentaire imprévu.',
      'The prince’s advance confidence could be undone by an unexpected extra blow.',
    ),
    supported(
      [418],
      'Le prince prépare le faux testament et quitte la chambre après les coups.',
      'The prince arranges a false will and leaves the room after the blows.',
    ).withObjection(
      'Une illusion prolongée pourrait tromper les autres témoins, mais explique mal les actes privés du prince après les coups.',
      'A prolonged illusion could fool other witnesses but poorly explains the prince’s private actions afterward.',
    ),
  ],
  'bw-137-1-claim-rate': [
    supported(
      [364, 368, 369],
      'Le coût annoncé d’une heure par seconde concorde avec environ 450 jours perdus pour trois heures d’usage.',
      'The stated hour per second matches roughly 450 days lost over three hours.',
    ).withObjection(
      'Les durées arrondies et la perte de conscience rendent le calcul approximatif. La règle énoncée reste plus solide que cette estimation.',
      'Rounded timings and blackout make the calculation approximate. The stated rule remains stronger than this estimate.',
    ),
  ],
  'bw-137-1-claim-death': [
    undecided(
      [368, 369],
      'Kurapika reprend connaissance. Le coût est attesté sans preuve d’un épuisement fatal de sa vie.',
      'Kurapika regains consciousness. The cost is established without evidence of fatal lifespan exhaustion.',
    ).withObjection(
      'Kurapika pourrait réduire son usage futur ou mourir d’une autre cause avant d’épuiser le temps restant.',
      'Kurapika could reduce future use or die of another cause before exhausting his remaining lifespan.',
    ),
  ],
}
