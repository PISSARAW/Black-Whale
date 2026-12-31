export const messagesTourMorenaHatsuTitle = {
  title: 'The aura in your hands',

  none: 'Nothing in hand. Pick a technique up from the Nen dock and sit down again — some of them have a great deal to say to twelve cards.',

  useless: (name: string) =>
    `${name} has nothing to do at a card table. The dock will hand you something else.`,

  /**
   * Why the dock stops offering the other seventy while a hand is live.
   * Shown by the dock, which is why it has to read as a sentence on its
   * own rather than as a label on this page.
   */
  sealed:
    'A hand is in play at Morena Prudo’s table. Only what has something to say to twelve cards can be picked up here.',

  play: 'Play it',

  spent: (used: number, of: number) => `${used} of ${of} used`,

  exhausted: 'Spent',

  legal: 'Legal',

  fraud: 'Fraud',

  exposure: (percent: number) =>
    percent === 0 ? 'The room cannot see this' : `About ${percent}% chance the room sees it`,

  watching: 'LSDF is standing in this room. What it sees, she is told.',

  unwatched: 'Nothing in this room is watching any more.',

  buys: 'Buys',

  /** The one that is not pressed for: it writes when the table moves. */
  unbidden: 'Nobody plays this one. It writes when she reaches into your hand.',

  costs: 'Costs',

  seen: 'She saw that.',

  unseen: 'Nobody saw that.',

  /** What the visitor now knows, shown while it is still worth knowing. */
  read: 'Her fan is face up. You can see what she has left to ask.',

  foreseen: (card: string) => `She is going to take the ${card} next.`,

  forged: (card: string) =>
    `The ${card} in your hand is not yours. Nothing at this table can tell — but the kiss is a touch.`,

  shielded:
    'The vow is spoken. Nothing can narrow your answer now, and giving the Yes anyway would kill you.',

  proxied: 'You are not the person in this chair.',

  /**
   * Double Face, which is the one thing at this table that is two things.
   *
   * Chrollo's ribbon holds a second stolen page live beside the open one,
   * so what sits down is not a technique — it is a pair of them, drawn
   * fresh every deal out of what the archive has him carrying.
   */
  book: {
    title: 'The book, open at two pages',
    body: 'Double Face is not a move. It holds two of what Chrollo has stolen live at once — these two, drawn when the cards were — and each is played on its own key and spent out of its own purse.',
  },

  /**
   * The room while it is behind itself.
   *
   * Shown only while it is true. What a reader can see for themselves is
   * that the light has gone wrong; this is the sentence that says why,
   * and it goes away the moment the ten seconds are paid back.
   */
  rewound: {
    title: 'Ten seconds ago',
    body: (cards: number) =>
      `You have been here before, and only you know it. Morena is spending these seconds exactly as she spent them the first time — ${cards === 1 ? 'one card' : `${cards} cards`} she has no choice about — and your own hand is free. The room is her colour of blue until she has caught up.`,
  },

  /**
   * The quatrain the beast writes, and what it is about.
   *
   * Automatic writing: nobody asks for it and its subject is never shown
   * their own, so what the page can honestly print is a poem rather than
   * a card name. It is about the branch that loses — which at this table
   * was decided before the deal, by whichever card she marked.
   */
  ghost: {
    title: 'The quatrain the beast wrote',
    body: 'It was writing while Morena reached into your hand. Nobody asked it to, and it will not write again — a prophecy that revised itself would be worth nothing. What it is about is the branch that loses.',
    verse: {
      yes: [
        'The small red word costs nothing to say',
        'and cannot be unsaid afterwards.',
        'The hand that comes down to it comes down',
        'on a mouth that has already agreed.',
      ],
      no: [
        'The blue one is honoured. She says so,',
        'and she is made of the promises she keeps.',
        'Watch, then, the card she never reaches for:',
        'a door left open was left open on purpose.',
      ],
      back: [
        'One card fetches the others back,',
        'and this one was opened before it was dealt.',
        'The green is not the way out of the hand.',
        'It is the hand, waiting for your arm.',
      ],
      joker: [
        'The yellow one wears either face',
        'and is told which at the last moment.',
        'Ask whose mouth does the telling',
        'once everything else has left the table.',
      ],
      x: [
        'The violet one ends the negotiation',
        'and leaves nothing signed on either side.',
        'It is the branch she cannot spend —',
        'so it is the branch she prepared.',
      ],
    },
  },

  /**
   * The owl's footage, which is the one thing here that is a past tense.
   *
   * Every other read-out on this page says what is true now. This says
   * what was true when a bird on the bulkhead happened to be looking, and
   * the difference is the whole technique: the questions she has spent
   * since are still in the picture.
   */
  owl: {
    title: 'What the owl had already filmed',
    body: 'It was on the bulkhead before you sat down. This is her fan at the moment you thought to look back at the tape — greyed where she has spent the card since.',
  },

  leave: 'Walk out',

  leaveWarning:
    'The canon puts leaving under the same sanction as cheating: the answer is narrowed to Yes or No. There is no door out of this game that is not through it.',

  narrowed: {
    title: 'The Manipulation',
    cheating:
      'She saw it. The manipulative half of Contagion closes on your hand and takes the wider words out of it: Back, Joker and X leave the table. What you have left is Yes and No, which is what she was always going to accept.',
    leaving:
      'You stood up, and standing up is cheating. Back, Joker and X leave the table. You are still sitting here, and the answer is now Yes or No.',
  },

  effects: {
    read: 'Read her hand',
    foresee: 'See the card she takes next',
    pass: 'Suspend the exchange',
    recover: 'Take a card back',
    forge: 'Slip a card in',
    shield: 'Speak the vow',
    hide: 'Put the room’s eyes out',
    proxy: 'Sit somebody else down',
    evict: 'Empty her chair',
    blind: 'Take her senses',
    rider: 'Lay the clause',
    rewind: 'Take the ten seconds back',
  },
}
