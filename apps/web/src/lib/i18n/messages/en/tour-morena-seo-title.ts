export const messagesTourMorenaSeoTitle = {
  seoTitle: "Morena's Game — The negotiation table aboard the Black Whale",

  seoDescription:
    'Sit down opposite Morena Prudo in the Heil-Ly hideout and play the twelve-card negotiation game she puts Borksen through in ch. 407-410: seven questions against five answers, and one of them marked.',

  breadcrumb: "Morena's Game",

  title: "Morena's Game",

  intro:
    'Ch. 407-410 sits Borksen down in the leader’s office of the Heil-Ly hideout and deals twelve cards between them. Seven of them are questions, and they are Morena’s. Five are answers, and they are yours. You spend a question a round to learn what you are agreeing to; she takes an answer a round at random. The last answer card remaining is the answer you gave.',

  source:
    'Ch. 407-410 — the negotiation game, its twelve cards, the kiss traded for a card out of the graveyard, and the card Morena marked before dealing.',

  seat: 'The room is the hideout the deck plans draw. The table, and the chair on each side of it, are what the chapters put in it.',

  loading: 'Laying out the table…',

  unsupported:
    'This table needs WebGL, which this browser is not offering. The rules below are the whole of the game and can be read without it.',

  menu: {
    canonicalTitle: 'Replay the canonical negotiation',
    quickRule:
      'Choose one question. Morena answers it, then removes one of your answers at random. The last answer left is yours.',
    play: 'Sit down opposite Morena',
    rules: 'Read the rules',
    advanced: 'Advanced options',
    back: 'Back to the table',
    leave: 'Leave the table',
    resumeTitle: 'A hand is waiting',
    resumeBody: 'The table is exactly as you left it.',
    resume: 'Resume the hand',
    abandonSave: 'Abandon this hand',
    carrying: (name: string) => `${name} will take a seat at this table.`,
    incompatible: (name: string) => `${name} is in your dock, but has no move at this table.`,
    deck: 'The deal',
    marked: 'As she deals it — one card marked',
    markedNote:
      'Morena cheats. One of your five answers is marked before it reaches you, and reaching for it at the end is what lets the manipulative half of Contagion in.',
    clean: 'A clean deal — nothing marked',
    cleanNote:
      'The same twelve cards with the marking taken out: the game as it would be if the restriction were kept. Not a hand she has ever played.',
    walk: 'Walk the hideout instead',
  },

  lab: {
    eyebrow: 'Unlocked after the canonical negotiation',
    title: 'Nen Lab',
    intro:
      'Replay the table with one Nen technique. Start with six distinct archetypes, or open the complete catalogue when you know what you want to test.',
    archetypes: 'Six starting archetypes',
    catalog: (count: number) => `All ${count} table techniques`,
    deal: 'Deal conditions',
    selected: (name: string) => `Technique selected — ${name}`,
    play: 'Start laboratory game',
    open: 'Open the Nen Lab',
  },

  table: {
    fan: 'Her questions',
    asked: 'Asked',
    hand: 'Your answers',
    graveyard: 'Graveyard',
    empty: 'Nothing yet',
    markedCard: 'Marked',
  },

  round: (spent: number, left: number) =>
    `Round ${spent + 1} — ${left} answer${left === 1 ? '' : 's'} still in your hand`,

  askTitle: 'Spend a question',

  askHint: 'She answers it, and then she takes one of your cards. You do not choose which.',

  askedLabel: 'You asked',

  answerLabel: 'She said',

  removedLabel: 'Morena removed —',

  analysis: {
    title: 'Game analysis',
    hint: 'Card piles, Nen techniques, Contagion state and the complete transcript.',
  },

  announcements: {
    started: 'Game started. Choose a question for Morena.',
    turn: (question: string, answer: string, card: string) =>
      `You asked: ${question} Morena answered: ${answer} Morena removed ${card}.`,
    offer: 'Morena offers a kiss in exchange for one discarded card.',
    declined: 'You refused the kiss. The current hand remains in play.',
    recovered: (card: string) => `You accepted the kiss and recovered ${card}.`,
    settled: (card: string) => `You played ${card}.`,
    narrowed: 'Manipulation has narrowed the possible answer to Yes or No.',
    verdict: (result: string) => `The negotiation is over. Final answer: ${result}.`,
    updated: 'The negotiation state changed.',
  },

  // The table played with the hands: what the card under the reticle would
  // do if it were taken hold of. Every one of these is a move the panel
  // beside it also offers — the room is a second pair of hands on the same
  // game, not a second game.
  // Emperor Time, which is the one seat with a clock on it.
  scarlet: {
    watching: 'She is watching you spend it',
  },

  reach: {
    hint: 'Look at a card and click it.',
    cast: (effect: string) => `L — ${effect}`,
    /** The book's other page, on the walk's own second key. */
    castSecond: (effect: string) => `⇧ L — ${effect}`,
    ask: (question: string) => `Ask — ${question}`,
    kiss: (card: string) => `Kiss her, and take the ${card} back`,
    decline: 'Refuse the kiss, and play the hand you have',
    point: (card: string) => `Point the Joker at ${card}`,
    reachFor: (card: string) => `Reach into the graveyard for the ${card}`,
    play: (card: string) => `Put the ${card} down`,
  },

  questions: {
    goal: {
      title: 'What do you actually want?',
      short: 'Aim',
      morena:
        'A world where nobody is anybody’s subject. I was born to a mistress of the King and I have been nothing my whole life. I intend to take the throne apart and hand out what is inside it.',
    },
    power: {
      title: 'What is it you would put in me?',
      short: 'Power',
      morena:
        'Contagion. Twenty-two of you at most, and I know where each one is, how they are, and what they are worth. You go up a level for a life you take. Ten for a Nen user. Fifty for a prince.',
    },
    'if-yes': {
      title: 'What happens if I say yes?',
      short: 'If yes',
      morena:
        'I kiss you, and then you watch me kill somebody. Until both of those are done you are level zero and you are nothing. After them you are mine, and at level twenty you get an ability nobody else in the world has.',
    },
    'if-no': {
      title: 'What happens if I say no?',
      short: 'If no',
      morena:
        'You walk out. The game is my restriction and I would lose the ability if I broke it, so a no costs me and costs you nothing. That is the honest half of this, and it is the only honest half.',
    },
    contract: {
      title: 'What binds you to any of it?',
      short: 'Contract',
      morena:
        'The game itself. It ends when one of us dies or when the last card is played, and until then I cannot touch you. That is the whole contract. You are holding it.',
    },
    origin: {
      title: 'Where did you come from?',
      short: 'Origin',
      morena:
        'Out of wedlock, into a family that had a use for me and no name to give me. Member Zero is a title I made up because nobody had given me one of those either.',
    },
    price: {
      title: 'What am I worth to you?',
      short: 'Price',
      morena:
        'You are a soldier, a Hunter, and a Specialist who does not know it yet. You are worth more to me than the last four people who sat there put together — which is why you are getting answers and they got a kiss.',
    },
  },

  cards: {
    yes: { name: 'Yes', rule: 'The contract. Contagion, and level zero until you kill.' },
    no: { name: 'No', rule: 'The refusal. She honours it: the game is her own restriction.' },
    back: {
      name: 'Back',
      rule: 'Not an answer. Reaches into the graveyard and pulls one back out.',
    },
    joker: { name: 'Joker', rule: 'Becomes Yes or No, decided the moment it is played.' },
    x: { name: 'X', rule: 'Cancels the negotiation. Neither of you gets anything.' },
  },

  deal: {
    title: 'She leans across the table',
    body: 'One kiss, and you may take any card back out of the graveyard.',
    bodyKnown:
      'One kiss, and you may take any card back out of the graveyard. You now know the kiss is one of Contagion’s three conditions.',
    take: 'Take the deal',
    refuse: 'Refuse it',
    pick: 'And take back',
  },

  settle: {
    title: 'One card left',
    play: 'Play it',
    joker: 'Point the Joker',
    jokerHint: 'It is whichever of the two you say it is.',
    back: 'Reach into the graveyard',
    backHint: 'Whatever you pull out is the answer you gave.',
    backEmpty: 'There is nothing in the graveyard to reach for.',
  },

  verdicts: {
    infected: {
      title: 'Yes',
      body: 'You said it, and you said it knowing what it was. Contagion, level zero — one of twenty-two, and she can feel exactly where you are from anywhere on the ship.',
    },
    refused: {
      title: 'No',
      body: 'She sits back and lets you stand up. The game was her restriction and she keeps it: breaking it would cost her the ability, and the ability is the only thing she has.',
    },
    cancelled: {
      title: 'X',
      body: 'The negotiation is cancelled. No contract, no infection, and no answer — which is the one outcome the table cannot be made to give her.',
    },
    forced: {
      title: 'Yes — and you did not say it',
      body: 'You reached for the card she marked before she dealt it. The marking is the cheat, and cheating is what lets the manipulative half of Contagion in: the answer is narrowed to Yes or No, and she is the one who picks.',
    },
  },

  dossier: {
    title: 'The seven-question dossier',
    progress: (known: number) => `${known} of 7 answers discovered`,
    unknown: 'Answer not yet known',
  },

  epilogue: {
    title: 'The third condition',
    body: 'The Yes and the kiss are secured. Morena opens another door and asks you to watch.',
    witness: 'Witness the murder',
    leave: 'Leave without watching',
    left: 'You leave before the murder. The third condition remains empty.',
    recruited: 'Contagion is complete. You now occupy one network slot at level 0.',
    network: 'Contagion network',
    you: 'You',
    level: (level: number) => `Level ${level}`,
    kills: (kills: number) => `${kills} kill${kills === 1 ? '' : 's'}`,
    record: 'Record a later murder',
    ordinary: 'Ordinary person · +1',
    nenUser: 'Nen user · +10',
    prince: 'Prince · +50',
    ability: 'Unique ability unlocked at level 20.',
  },

  challenge: {
    invitation: 'Forwarded invitation',
    streak: (wins: number) =>
      `Morena leads ${wins}–0${wins > 1 ? ' — her streak is waiting for you' : ' — take the empty chair'}`,
    invitationBody: (rounds: number) =>
      `The person before you lasted ${rounds} round${rounds === 1 ? '' : 's'} before ending on Yes. Morena is handing you the exact same game.`,
    sameGame: 'Same setup and same chance; your Hatsu and your decisions remain your own.',
    chain: 'Negotiation chain',
    morenaWins: (wins: number) => `Morena ${wins} — Players 0`,
    morenaWinsBody: (rounds: number) =>
      `You lasted ${rounds} round${rounds === 1 ? '' : 's'}. Since you lost, Morena allows you to give your chair to somebody else.`,
    share: 'Challenge someone',
    copied: 'Invitation copied',
    shareTitle: 'An invitation from Morena Prudo',
    shareText: (wins: number) =>
      `Morena has already beaten ${wins} player${wins === 1 ? '' : 's'}. Try to break her streak.`,
    broken: 'Chain broken',
    playerWins: (wins: number) =>
      `You stop Morena after ${wins} consecutive win${wins === 1 ? '' : 's'}`,
    playerWinsBody:
      'No or X remained on the table. This invitation cannot contaminate anybody else.',
    unfinished: 'Game interrupted',
    unfinishedBody:
      'Leaving the table neither beats Morena nor extends her streak. You have to reach the final card.',
    nonCanonical:
      'Non-canonical community challenge: the link carries an invitation to the game, never Contagion.',
  },
}
