export const messagesTourHatsuTitle = {
  title: 'Nen in the walk',

  reach: 'Any room in the ship, from anywhere in the ship',

  aiming: (room: string) => `Facing ${room}`,

  aimingNothing: 'Facing nothing the aura can hold',

  castHint: 'Or pick any room in the ship below',

  // Every key the technique in hand answers to, listed the moment it is
  // taken up: which keys a technique uses changes from aura to aura, and a
  // visitor who has just picked one out of the dock cannot be expected to
  // press them all to find out.
  keys: {
    title: 'Controls',
    click: 'click',
    touch: 'The buttons in the corner of the walk',
    actions: {
      cast: 'Cast on the room you are facing',
      castSolid: 'Cast on the solid you are facing',
      castSelf: 'Cast on yourself, wherever you are aiming',
      dowsingSweep: 'Sweep for a destination with the pendulum',
      castOnSelfInstead: 'Cast on yourself rather than on what is in front of you',
      sun: 'Put the sun on it',
      moon: 'Put the moon on it',
      alternate: 'Alternate the sun and the moon',
      openPage: 'Cast the open page',
      markedPage: 'Cast the page under the ribbon',
      airDance: 'Play the lively air',
      airBloom: 'Play the soft air',
      airScatter: 'Play the sharp air',
      doubleWatch: 'Change the double’s watch',
      owlFlight: 'Change which bird is sent',
      insectOrders: 'Change the insect’s orders',
    },
  },

  inert: (name: string, carried: number) =>
    `${name} works on what a page says, and the walk has only rooms: it does nothing here. ${carried} techniques answer to the ship — Emperor Time, Blinky, the Hideout Doors and the rest.`,

  inertShort: 'Inert in the walk',

  targets: 'Cast on a room',

  allDecks: 'The whole ship',

  holding: 'What the aura is holding',

  release: 'Let the ship go',

  nothingHeld: 'Nothing yet',

  copy: 'Empty copy',

  copySource: 'An empty duplicate of the room. Nothing in it is the ship.',

  // The double takes orders rather than being three abilities: R walks
  // through them, and the button says the same thing without a keyboard.
  double: {
    watch: 'The double’s watch',
    follow: 'At your shoulder',
    wander: 'Loose in the room',
    scout: 'Out ahead',
  },

  // Secret Window takes the same key, and sends one of three birds.
  owl: {
    watch: 'The owl’s flight',
    wander: 'Working the ship',
    shoulder: 'On your shoulder',
    random: 'Let go unaimed',
    /** How long the materialized bird has left of its twenty seconds. */
    left: (seconds: number) => `${seconds} s left`,
  },

  // And Little Eye's insect, which takes the same key and Sayird's own
  // three verbs: flown by hand, sent on ahead, or left to record.
  insect: {
    orders: 'The insect is',
    pilot: 'Flown by hand',
    scout: 'Working the deck',
    film: 'Filming where it is',
  },

  // Enchanting Music's three airs, which are played rather than aimed: the
  // room the visitor is standing in is the only one that can hear them.
  // Chosen at the moment of playing rather than cycled beforehand, which is
  // why each has a key of its own.
  tunes: {
    title: 'The flute plays',
    hint: 'Tap H, or hold H then choose 2 or 3 · each air is heard by the room you are standing in',
    dance: 'The lively air',
    bloom: 'The soft air',
    scatter: 'The sharp air',
  },

  /**
   * Absolute hearing, worded as a sense and never as a census. The count
   * goes in because a heart you cannot count is not something you heard.
   */
  hearing: {
    playing: (_: number) => 'covered by your own flute',
    alone: (_: number) => 'no heart in this room but yours',
    hearts: (count: number) => `${count} heart${count === 1 ? '' : 's'}`,
    ren: (_: number) => 'one of them has their aura up',
    ten: (_: number) => 'one is holding theirs in',
    still: (_: number) => 'one gives you nothing but the beat',
  },

  vow: {
    self: 'self',
    rules: (subject: string, ruleA: string, ruleB: string) =>
      `The chain is in ${subject}'s heart · ${ruleA} · ${ruleB}`,
    ruleA: (subject: string) =>
      subject === 'self'
        ? 'while the rule holds, Chain Jail is certain'
        : `do not enter ${subject}`,
    ruleB: (subject: string) =>
      subject === 'self'
        ? 'to break the oath is to pierce your own heart'
        : `do not lay a hand on ${subject}`,
    dormant: 'DORMANT',
    triggered: 'TRIGGERED',
    locked: 'The contract is spoken once, at activation, and never touched again',
  },

  pain: {
    title: 'Voluntary injury',
    extrapolation:
      'Playable extrapolation — self-inflicted damage has never been confirmed to power Pain Packer in canon.',
    injuries: (injuries: number, maximum: number, pace: number) =>
      `Injuries ${injuries}/${maximum} · movement ${pace}%`,
    available: (damage: number) => `Pain available to pack: ${damage}`,
    packed: (damage: number) => `Committed to the wrapping: ${damage}`,
    light: 'Light',
    medium: 'Medium',
    severe: 'Severe',
  },

  comboMaster: {
    title: 'How to use Combo Master',
    clock: '1 real second = 1 story day',
    control: 'H / click',
    touchControl: 'the Hatsu button',
    chooseTarget: (control: string) =>
      `1. Aim at a person carrying an ability, then use ${control} to start reading it.`,
    deciphering: (name: string, elapsed: number, total: number) =>
      `Reading ${name}: ${elapsed}/${total} days`,
    decipherRunning: 'Stay in this room: the counter advances once a second.',
    decipherPaused: 'Paused: return to the room where the reading began. Progress has been saved.',
    readyToBuild: (control: string) =>
      `2. Decoded. Aim away from every person, then use ${control} to start the TOOL.`,
    fabricating: (elapsed: number, total: number) => `Building TOOL: ${elapsed}/${total} days`,
    fabricationRunning: 'Stay in this room until the counter is complete.',
    fabricationReady: (control: string) => `3. TOOL ready. Use ${control} to collect it.`,
    fabricationWarning:
      'Warning: leaving the room or using the ability again before completion destroys the entire build.',
    lock: 'No other Hatsu can be used while reading or building.',
  },

  guides: {
    emperorTime: {
      title: 'How to use Emperor Time',
      clock: '1 second = 1 hour of life',
      start: (control: string) => `Use ${control} to turn the scarlet eyes on.`,
      active: (hours: number) => `Scarlet eyes active · ${hours} h of life spent`,
      stop: (control: string) =>
        `Use ${control} again to stop. Hours already spent are never returned.`,
      efficiency: '100% efficiency at the level you have mastered in each category.',
      zetsu: (seconds: number) => `Forced Zetsu: ${seconds} second${seconds === 1 ? '' : 's'} left`,
      zetsuDetail: 'No Hatsu can be used until this countdown reaches zero.',
    },
    ripper: {
      title: 'How to use Ripper Cyclotron',
      empty: (control: string) =>
        `1. Aim at a person and use ${control} to wind one rotation into the arm.`,
      charged: (turns: number, maximum: number, metres: number) =>
        `Charge: ${turns}/${maximum} rotations · reach ${metres} m`,
      next: (control: string) =>
        `Keep ${control} on a person to add rotations, or aim at a solid and use it once to spend the entire charge.`,
      shatter: 'At fifteen rotations or more, the struck solid is destroyed instead of pushed.',
    },
    worm: {
      title: 'How to use Magical Worm',
      first: (control: string) =>
        `1. From where you stand, aim at a room you already visited and use ${control} to open the Outgoing Door. You take Fugetsu’s role.`,
      second: (room: string, control: string) =>
        `Outgoing Door open from ${room}. Enter it; Kacho accompanies you and will open the return. ${control} stays unavailable during the trip.`,
      linked: (a: string, b: string, crossings: number) =>
        crossings === 0
          ? `${a} → ${b} · Outgoing Door open`
          : `${b} → ${a} · Kacho is holding the Return Door open`,
      cross:
        'On the way out, enter the Outgoing Door. After emerging, return through the door Kacho opens.',
      spent: 'The return closes the tunnel: the symbiotic trip is complete.',
    },
    curse: {
      title: 'How to use Sacrificial Curse',
      choose: (control: string) => `1. Aim at the victim's room and use ${control} to mark it.`,
      victim: (room: string) => `Victim marked: ${room}`,
      hidden: '2. The sacrifice is hidden. Activate Emperor Time to reveal its room with Gyo.',
      revealed: (room: string) => `3. Sacrifice revealed: ${room}. Enter that room to spend it.`,
      warning: 'Entering the sacrifice room immediately empties the marked victim room.',
    },
    chain: {
      title: 'Steal Chain → Stealth Dolphin',
      steal: (control: string) =>
        `1. Aim at a person carrying a playable Hatsu and use ${control} to steal it.`,
      held: (name: string, ability: string) => `Held from ${name}: ${ability}`,
      return: (name: string, control: string) =>
        `Aim at ${name} and use ${control} to return the ability, or switch to Stealth Dolphin to loan it.`,
      dolphinNeedsTheft: '1. Steal a playable ability with Steal Chain first.',
      dolphinNeedsEyes: '2. Activate Emperor Time; the Dolphin cannot appear without it.',
      dolphinLoad: (ability: string, control: string) =>
        `3. ${ability} is ready. Use ${control} to load it into the Dolphin.`,
      dolphinReady: (ability: string) =>
        `4. ${ability} is loaded. Press H to use it once and return it.`,
    },
    book: {
      title: 'Book and cards',
      target: (control: string) =>
        `First put a Hatsu effect on a room, then aim at that room and use ${control}.`,
      aimed: (ability: string, control: string) =>
        `${ability} is exposed in the aimed room. Use ${control} to acquire it.`,
      stolen: (ability: string) =>
        `${ability} is open in Skill Hunter. Use its button in the book to cast it; the original remains sealed.`,
      card: (count: number) =>
        `${count} Culdcept card${count === 1 ? '' : 's'} ready. A card disappears after one cast.`,
      double: (open: string, marked: string) =>
        `H casts ${open}; H 2 casts ${marked}. Both pages remain active together.`,
      turn: '“Turn the book” swaps which page is under H and H 2.',
    },
    majority: {
      title: 'How to use Silent Majority',
      start: (control: string) =>
        `1. Aim at a room and use ${control} to form the field from the ten nearest rooms.`,
      hungry: (rooms: number) =>
        `2. Four snakes are loose across ${rooms} rooms. Enter one of those rooms to give them a victim.`,
      rebound: 'Do not release the Hatsu yet: without a victim, the curse rebounds on you.',
      fed: '3. The snakes have taken a victim. The Hatsu can now be released without rebound.',
    },
    stamp: {
      title: 'How to use Order Stamp',
      start: (control: string) =>
        `1. Aim at an unstamped solid and use ${control} to give it the 人 mark.`,
      stamped: (stamped: number, maximum: number) => `${stamped}/${maximum} puppets stamped`,
      lock: (control: string) =>
        `2. Aim at a stamped puppet and use ${control} to lock it for the next order.`,
      locked: (locked: number, stamped: number, control: string) =>
        `3. ${locked}/${stamped} puppets locked. Aim anywhere else and use ${control} to send them there.`,
      toggle: 'Using the ability on a stamped puppet toggles whether it receives orders.',
    },
  },
}
