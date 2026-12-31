export const messagesTourMorenaDashboard = {
  /**
   * The Heil-Ly dashboard: `docs/jeu-de-morena.md` §4.3.
   *
   * Under `tour.morena` rather than beside it because everything it names is
   * this game — the network it fills, the rounds it counts, and the frieze
   * of what was played under an aura to get there.
   */
  dashboard: {
    title: 'Heil-Ly — recruitment',
    unrevealed:
      'Recruitment procedure unknown. Nobody outside the hideout has seen how a candidate is turned, and the archive does not guess in front of a reader who has not got there yet.',
    network: 'The network',
    empty: 'Empty slot',
    noMembers: 'Nobody infected yet. Twenty-two is the ceiling, and it is a hard one.',
    level: (level: number) => `Level ${level}`,
    game: 'The negotiation',
    noGame: 'No game running.',
    round: 'Round',
    questions: 'Her questions',
    answers: 'Your answers',
    watch: 'Watched',
    verdict: 'Answer',
    narrowed: 'Back, Joker and X are off the table.',
    frieze: 'The frieze of frauds',
    noFrauds: 'Nothing was played across this table but cards.',
    caught: 'Seen',
    unseen: 'Missed',
    at: (round: number) => `R${round}`,
    steps: {
      'game-won-yes': 'A yes, won at the table',
      kiss: 'The kiss',
      'witnessed-murder': 'A murder, witnessed',
    },
  },

  conditions: {
    title: 'The three conditions of Contagion',
    said: 'A yes, won at the table',
    kissed: 'The kiss',
    witnessed: 'A murder, witnessed',
    met: 'met',
    unmet: 'not met',
    level: (level: number) => `Level ${level}`,
    none: 'Not infected',
    kissedAnyway:
      'You took the kiss and you still walked out. One of the three conditions is met and the other two never will be — which is the whole of what the deal actually cost you.',
  },

  log: {
    title: 'What happened',
    marked: (card: string) => `Morena marks the ${card} before she deals.`,
    asked: (round: number, question: string) => `Round ${round} — you ask: ${question}`,
    taken: (round: number, card: string) => `Round ${round} — she takes the ${card}.`,
    offered: 'She offers the kiss.',
    kissed: (card: string) => `You take the deal, and the ${card} back with it.`,
    declined: 'You refuse the deal.',
    recovered: (card: string) => `The ${card} comes back out of the graveyard.`,
    settled: (card: string) => `The last card is the ${card}.`,
    played: (round: number, technique: string, seen: boolean) =>
      `Round ${round} — ${technique}. ${seen ? 'She saw it.' : 'Nobody saw it.'}`,
    narrowed: (because: 'cheating' | 'leaving'): string =>
      because === 'cheating'
        ? 'Caught. Back, Joker and X leave the table.'
        : 'You stood up, which is cheating. Back, Joker and X leave the table.',
    exposed: (card: string) => `The kiss finds the forged ${card}.`,
    /**
     * The ten seconds, taken back.
     *
     * Said in the transcript rather than cut out of it: the exchange
     * happened, and then it happened again. A record with the erased
     * stretch quietly missing would be the page pretending the vision
     * never took place.
     */
    rewound: (cards: number) =>
      `The room goes back ten seconds. She still has ${cards === 1 ? 'a card' : `${cards} cards`} to take again, and no choice about which.`,
  },

  again: 'Deal again',

  rules: {
    title: 'The twelve cards',
    lines: [
      'Twelve cards, dealt between the two of you. Morena holds seven questions; you hold five answers — Yes, No, Back, Joker and X.',
      'Each round you spend one question. She answers it truthfully, because the game is a restriction on her own ability and lying in it would cost her Contagion.',
      'Then she reaches into your hand and takes a card at random. It goes to the graveyard, and you do not get to say which one it was.',
      'That is four rounds. Four questions asked, four answers gone, and one card left in your hand. That card is your answer.',
      'Back is not an answer — it pulls a card back out of the graveyard, and whatever comes out is what you said. Joker is whichever of Yes and No you point it at. X ends the negotiation outright.',
      'Somewhere around the third round she offers a kiss for a card out of the graveyard. The kiss is one of the three conditions of Contagion in its own right, so the card is not free and she does not mention the price.',
      'And she cheats. One of your five answers was marked before it reached you. Reaching for that one at the end hands her the manipulative half of Contagion, and the answer stops being yours.',
    ],
  },
}
