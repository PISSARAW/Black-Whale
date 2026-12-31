export const messagesRoomIsolation = {
  'room-isolation': {
    realRoom: (a0: string) =>
      `${a0} is the real room · it stays exactly as it is, and everyone else gets sent somewhere that is not it`,
    inside: (a0: string) =>
      `${a0} is inside · the barrier only faces outward, so leaving is nothing`,
    emptyCopy: (a0: string, a1: number) =>
      `${a0} went for the room and walked into an empty copy of it · ${a1} things that should be there are not`,
  },

  'pain-armour': {
    packed: (a0: string, a1: number, a2: number) =>
      a1
        ? `${a0} taken and wrapped · ${a1} control${a1 > 1 ? 's' : ''} sealed inside it · ${a2} hit${a2 > 1 ? 's' : ''} packed and none given back`
        : `${a0} taken and wrapped · nothing of it worked anyway · ${a2} hit${a2 > 1 ? 's' : ''} packed`,
    alreadyPacked: (a0: string) =>
      `${a0} is already in the wrapping · the same damage is not taken twice`,
  },

  'sun-flare': {
    risen: ({
      label,
      packed,
      caught,
      opened,
    }: {
      label: string
      packed: number
      caught: number
      opened: number
    }) =>
      `The sphere rose on ${label} · ${packed} packed hit${packed > 1 ? 's' : ''} spent, ${caught} thing${caught === 1 ? '' : 's'} caught in the radius and ${opened} of them opened`,
    nothingPacked: (a0: string) =>
      `Nothing was packed, so there is nothing to spend on ${a0} · take the damage first`,
  },

  'postmortem-curse': {
    target: (a0: string) =>
      `${a0} is the target · now find something of theirs to keep, and to burn`,
    notConnected: (a0: string, a1: string) =>
      `${a1} has nothing to do with ${a0} · a curse cannot be hung on a stranger's belongings`,
    relic: (a0: string) =>
      `${a0} kept as the connected object · think of the target every day, and stay near them`,
    wrongObject: (a0: string) => `The rite is performed over the relic, not over ${a0}`,
    rite: (a0: string, a1: number, a2: number) =>
      `Rite ${a1}/5 · ${a2}px between the ashes and ${a0}, and that distance is most of the curse`,
    completed: (a0: string, a1: number, a2: boolean) =>
      `Ashes drunk and the dagger used · at ${a1}px this needs ${a2 ? 'hours' : 'months'} to finish ${a0}`,
    noAura: (a0: string) =>
      `${a0} has no aura left · whoever did this has been dead the whole time`,
  },

  /**
   * The short tokens stamped on the impact points. They are badges rather than
   * sentences, so they stay upper-case and terse in both languages.
   */
  tokens: {
    /** The four forged textures Texture Surprise cycles through. */
    forgeries: ['OFFICIAL ACCESS', 'CLEARED RECORD', 'AUTHORIZED IDENTITY', 'EMPTY SURFACE'],
    forgeryAria: (a0: string) => `${a0} — Texture Surprise forgery`,
    /** Cross Game's four cards, in the order they are played. */
    tribunalCards: [
      'BLUE · ADMISSION',
      'YELLOW · WARNING',
      'YELLOW · RESTRAINT',
      'RED · DISMISSAL',
    ],
    fatalVow: 'FATAL VOW',
    conjured: 'CONJURED',
    tooBig: 'TOO BIG',
    markFound: 'MARK FOUND',
    noTrace: 'NO TRACE',
    rested: (a0: number) => `RESTED ×${a0}`,
    guardsBroken: (a0: number) => `GUARD ×${a0}`,
    noGuard: 'NO GUARD',
    light: 'LIGHT',
    lightSeasonal: 'LIGHT ++',
    fire: 'FIRE',
    fireSeasonal: 'FIRE ++',
    noInvocation: 'NO INVOCATION',
    twoOnly: 'TWO ONLY',
    notSealed: 'NOT SEALED',
    closing: 'CLOSING',
    detonation: 'DETONATION',
    noHead: 'NO HEAD',
    locked: 'LOCKED',
    unlocked: 'UNLOCKED',
    noLock: 'NO LOCK',
    alive: 'ALIVE',
    refused: 'REFUSED',
    noCalls: 'NO CALLS',
    noOwnFuture: 'NO OWN FUTURE',
    incomplete: 'INCOMPLETE',
    recalled: 'RECALLED',
    noAura: 'NO AURA',
    stuck: 'STUCK',
    noSurface: 'NO SURFACE',
    reset: 'RESET',
    reattached: 'REATTACHED',
    nothingTorn: 'NOTHING TORN',
    notes: ['DO', 'RE', 'MI', 'FA', 'SOL', 'LA', 'SI'],
    levelZero: 'LV 0',
    nothingToRead: 'NOTHING TO READ',
    countered: 'COUNTERED',
    cleaned: 'CLEANED',
    nenTrap: 'NEN TRAP',
    outOfRange: 'OUT OF RANGE',
    spent: 'SPENT',
    unhurt: 'UNHURT',
    stake: 'STAKE',
    empty: 'EMPTY',
    reward: 'REWARD',
    zetsu: 'ZETSU',
    noJurisdiction: 'NO JURISDICTION',
    leftHand: 'LEFT HAND',
    notMoved: 'NOT MOVED',
    trapDoor: 'TRAP DOOR',
    returnDoor: 'RETURN DOOR',
    intoHideout: 'INTO THE HIDEOUT',
    backToRoom: 'BACK TO 3101',
    obeyed: 'OBEYED',
    taken: 'TAKEN',
    met: (a0: number) => `MET ${a0}/3`,
    unmet: 'UNMET',
    trueAnswer: 'TRUE',
    route: 'ROUTE',
    reveal: 'REVEAL',
    inert: 'INERT',
    taboo: 'TABOO',
    trapSprung: 'TRAP SPRUNG',
    tooTired: 'TOO TIRED',
    yes: 'YES',
    protectedRoom: 'ROOM 1013',
    emptyCopy: 'EMPTY COPY',
    notConnected: 'NOT CONNECTED',
    ren: (a0: number) => `REN ${a0}`,
    charge: (a0: string) => `CHARGE · ${a0}`,
    answered: (a0: number) => `ANSWERED ×${a0}`,
    grow: (a0: number) => `GROW ${a0}`,
    victim: (a0: string) => `VICTIM · ${a0}`,
    predicted: (a0: string) => `PREDICTED · ${a0}`,
    small: (a0: string) => `SMALL · ${a0}`,
    trueForm: (a0: string) => `TRUE · ${a0}`,
    armed: (a0: string) => `ARMED · ${a0}`,
    bite: (a0: number) => `BITE ${a0}`,
    wrapped: (a0: string) => `WRAPPED · ${a0}`,
    released: (a0: string) => `RELEASED · ${a0}`,
    chargeLevel: (a0: number) => `CHARGE ${a0}`,
    order: (a0: string) => `ORDER · ${a0}`,
    pass: (a0: number) => `PASS ${a0}`,
    doors: (a0: number) => `${a0} DOORS`,
    sewn: (a0: number) => `SEWN ${a0}px`,
    slack: (a0: number) => `SLACK ${a0}px`,
    level: (a0: string | number) => `LV ${a0}`,
    levelGain: (a0: number, a1: number) => `+${a0} → LV ${a1}`,
    hit: (a0: number) => `HIT ×${a0}`,
    abilities: (a0: number) => `${a0} ABILITIES`,
    read: (a0: number) => `READ ${a0}/3`,
    reach: (a0: number) => `REACH ${a0}`,
    freed: (a0: string) => `FREED · ${a0}`,
    coil: (a0: number) => `COIL ${a0}`,
    relay: (a0: number) => `RELAY ${a0}`,
    healed: (a0: string) => `HEALED · ${a0}`,
    mending: (a0: number) => `MENDING ${a0}/2`,
    heart: (a0: string) => `HEART · ${a0}`,
    rule: (a0: number) => `RULE ${a0}`,
    spentAbility: (a0: string) => `SPENT · ${a0}`,
    sign: (a0: number) => `SIGN ${a0}/2`,
    drop: (a0: number) => `DROP ${a0}`,
    hideout: (a0: string) => `HIDEOUT · ${a0}`,
    guardLevel: (a0: number) => `GUARD ${a0}`,
    sink: (a0: string) => `SINK · ${a0}`,
    lie: (a0: number) => `LIE ${a0}`,
    partner: (a0: string) => `PARTNER · ${a0}`,
    bait: (a0: string) => `BAIT · ${a0}`,
    inhaling: (a0: number) => `${a0} INHALING`,
    target: (a0: string) => `TARGET · ${a0}`,
    relic: (a0: string) => `RELIC · ${a0}`,
    rite: (a0: number) => `RITE ${a0}`,
    packedHits: (a0: number) => `PACKED ×${a0}`,
    nothingPacked: 'NOTHING PACKED',
    carbonised: (a0: number) => `BURNT ×${a0}`,
    noDiscrimination: 'Allies inside the radius burn with the target',
  },
}
