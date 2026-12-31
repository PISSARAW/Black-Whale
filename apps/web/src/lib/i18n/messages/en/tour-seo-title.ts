export const messagesTourSeoTitle = {
  seoTitle: 'Virtual Tour — Walk the Black Whale',

  seoDescription:
    'A first-person walk through the reconstructed Black Whale: five tiers, every room the deck plans and the manga account for, and every corridor the reconstruction had to invent, marked as such.',

  title: 'Walk the Black Whale',

  modes: {
    seoTitle: 'Black Whale Games — Single-player and multiplayer games',
    seoDescription:
      'Explore Black Whale games, revisit favorites, track achievements and challenge a friend online in Clash and Arena.',
    eyebrow: 'Black Whale experiences',
    title: 'Choose your mode',
    intro:
      'Every experience built on the Tour is gathered here. Walk freely, follow the canon through time, or enter a playable scenario.',
    open: 'Enter mode',
    free: {
      title: 'Free Tour',
      tag: 'Explore',
      description: 'Explore all five decks of the Black Whale in first person.',
    },
    meteor: {
      title: 'Meteor City',
      tag: '3D tour',
      description:
        'Explore the streets of Meteor City, follow the forest trail and fly over the scrapyard. Visit twelve locations at your own pace.',
    },
    clash: {
      title: 'Black Whale Clash',
      tag: 'Real-time combat · 40 fighters',
      description:
        'Choose from 40 fighters and use their Hatsu in real-time duels against the AI, in local versus or online.',
      play: 'Play Clash',
    },
    morena: {
      title: 'Morena',
      tag: 'Social game',
      description:
        'Sit at Morena Prudo’s table and play the card game that decides who may join Heil-Ly.',
    },
    reconstruction: {
      title: 'Living Reconstruction',
      tag: 'Canon',
      description:
        'Pick a moment in the voyage to see where characters were last seen aboard the ship.',
    },
    infiltration: {
      title: 'Infiltration',
      tag: 'Stealth',
      description:
        'Slip through hostile territory, manage detection and reach the objective without being caught.',
    },
    hunt: {
      title: 'Hunt',
      tag: 'Pursuit',
      description:
        'Track a target through the ship, spend aura carefully and survive the confrontation.',
    },
    arena: {
      title: 'Arena',
      tag: 'Combat',
      description: 'Pick your opponent and a room aboard the Black Whale for a Nen duel.',
    },
    investigation: {
      title: 'Investigation',
      tag: 'Deduction',
      description: 'Inspect a crime scene, confront the evidence and deliver a reasoned verdict.',
    },
    strategy: {
      title: 'Strategy',
      tag: 'Tactics',
      description:
        'Command a Succession War faction through eight turns of intelligence, diplomacy and conflict.',
    },
  },

  intro: 'Explore the ship, choose a deck, and examine places to see their sources.',

  enter: 'Click inside the scene, then use WASD or the arrow keys to walk',

  // Tab is named first because it is the one that works in full screen: Esc
  // releases the pointer and leaves full screen in the same press.
  engaged: 'Press Tab to release the pointer — Esc releases it and full screen with it',

  loading: 'Building the deck…',

  unsupported:
    'This walk needs WebGL, which this browser is not offering. The deck plans on the ship map remain available.',

  deck: 'Deck',

  decks: 'Decks',

  rooms: 'Rooms',

  currentRoom: 'You are in',

  outside: 'Between decks',

  source: 'Source',

  noSource: 'No source recorded',

  scale: (metres: number) =>
    `${metres.toLocaleString('en-GB')} m of reconstructed hull, bow to stern`,

  counts: (spaces: number, decks: number, interiors: number) =>
    `${spaces} reconstructed spaces across ${decks} decks, with ${interiors} room interiors drawn at their own scale`,

  minimap: (deckName: string) => `Plan of ${deckName}`,

  jumpTo: 'Jump to a space',

  takeLink: (destination: string) => `Press E to take the stairs to ${destination}`,

  takeBulkhead: (destination: string) => `Press E to pass the bulkhead to ${destination}`,

  retractable: (destination: string) => `Take the retractable gangway to ${destination}`,

  retractableShort: 'retractable gangway',

  gangway: { extend: 'Extend gangway', retract: 'Retract gangway' },

  enterInterior: (destination: string) => `Press E to step inside ${destination}`,

  leaveInterior: (destination: string) => `Press E to step back out to ${destination}`,

  insideOf: (room: string) => `Inside ${room}`,

  atFullSize: 'Drawn at its own scale',

  controls: {
    title: 'Controls',
    move: 'Move',
    moveKeys: 'W A S D or the arrow keys',
    look: 'Look',
    lookKeys: 'Move the mouse, or drag on a touchscreen',
    sprint: 'Run',
    sprintKeys: 'Shift',
    use: 'Change deck, enter a room',
    useKeys: 'E, on a stairwell or anywhere inside a room’s interior',
    plan: 'Full-screen plan',
    planKeys: 'M',
    find: 'Find a room',
    findKeys: '⌘K, or Ctrl K',
    reveal: 'Show the evidence',
    revealKeys: 'L',
    fullscreen: 'Full screen, panel and all',
    fullscreenKeys: 'V',
    release: 'Give the pointer back to the page',
    releaseKeys: 'Tab — full screen is kept, which Esc would not do',
    nen: 'Cast the active Hatsu',
    nenKeys: 'Tap H, or click, on the room or the solid you are facing',
    nenSelf: 'Turn the active Hatsu on yourself',
    nenSelfKeys: 'Hold H, then 2 — wherever you are looking',
    nenSecond: 'Cast the second page',
    nenSecondKeys: (name: string) => `Hold H, then 2, to cast ${name}, the one under the ribbon`,
    nenMoon: 'Put the moon on rather than the sun',
    nenMoonKeys: 'Hold H, then 2, marks with the moon; tap H for the sun',
    touch: 'On a touchscreen',
    touchKeys:
      'The stick at bottom left walks, pushed to the rim it runs; drag the view to look; the buttons take a door and cast',
  },

  /**
   * The on-screen controls a touchscreen gets instead of the keyboard. The
   * button label carries the destination, so it says what E would have said
   * without naming a key the phone has not got.
   */
  /**
   * The button that silences the walk. The walk has a voice of its own —
   * footsteps, and the room answering them — and it says what pressing it will
   * do rather than what the state is.
   */
  sound: {
    silence: 'Silence the walk',
    restore: 'Hear the walk: footsteps, and the room answering them',
    /**
     * The three faders. They are named by what makes the sound rather than
     * by the part of the mixer it ends on: a visitor is turning the music
     * down, not the ambient bus.
     */
    levels: 'Levels',
    ambient: 'Music',
    walk: 'The ship',
    effects: 'Techniques',
  },

  touch: {
    hint: 'Drag to look · stick to walk',
    move: 'Walking stick',
    cast: 'Cast',
    takeLink: (destination: string) => `Take the stairs to ${destination}`,
    takeBulkhead: (destination: string) => `Pass through to ${destination}`,
    retractable: (destination: string) => `Take the retractable gangway to ${destination}`,
    enterInterior: (destination: string) => `Step inside ${destination}`,
    leaveInterior: (destination: string) => `Step back out to ${destination}`,
  },

  provenance: {
    title: 'What is canon here',
    panel: 'Shown in a panel',
    plan: 'On the deck plan',
    map: 'On the /ship plan',
    inferred: 'Reconstructed',
    panelHelp: 'A chapter shows this room; its shape is read off that panel.',
    planHelp: 'It appears on the ship’s cross-section, which gives no interior.',
    mapHelp:
      'No page of the manga shows it. The room plan on /ship draws it, and the walk is that plan at walking scale.',
    inferredHelp:
      'Nothing shows it. It exists so the deck holds together, and it is lit cold so you can tell.',
    scaleHelp:
      'The deck plans are schematic. The reconstruction scales them so the rooms come out the size the panels imply, which is not a measurement of the ship.',
  },

  reconstructionRole: {
    attested: 'Attested element',
    'metric-estimate': 'Metric estimate',
    'functional-reconstruction': 'Functional reconstruction',
    'connective-inference': 'Inferred connection',
  },

  /**
   * The reveal. The walk already tints a surface by its provenance, which is
   * enough to notice and not enough to read; this drops the categories and
   * paints the deck in its badges alone, and names the two things the
   * reconstruction authored rather than derived.
   */
  reveal: {
    toggle: 'Evidence',
    help: 'Paint the deck in what each surface is worth as evidence, and show the walls and doors the reconstruction declared.',
    blind: 'Blind wall',
    blindHelp:
      'Two rooms share this wall and nothing goes through it. The blueprint has to say so, and say why.',
    declared: 'Door placed by hand',
    declaredHelp:
      'Every other opening in the ship follows from two footprints touching. These do not.',
    none: 'None on this level.',
  },

  sourcesLink: 'Where every room comes from',

  /**
   * The plan, and what it marks. Four stairwells and one bulkhead serve a
   * hundred and seventeen deck spaces, so the plan is where they are found —
   * and at 320 px a room's name is under four pixels tall, so the plan also
   * has a size at which it can actually be read.
   */
  plan: {
    toggle: 'Map',
    open: 'Full-screen plan',
    close: 'Close',
    crossingUp: (destination: string) => `Up to ${destination}`,
    crossingDown: (destination: string) => `Down to ${destination}`,
    crossingAcross: (destination: string) => `Through to ${destination}`,
    legend: 'On the plan',
    doorway: 'Doorway',
    up: 'Stairs up',
    down: 'Stairs down',
    across: 'Door on this level',
  },

  /** Finding a place by name, across every level at once. */
  find: {
    open: 'Find a room',
    title: 'Find a room or a level',
    placeholder: 'Banquet hall, 1004, kitchen, cell…',
    showing: (shown: number, total: number) => `Showing ${shown} of ${total}`,
    noMatch: 'Nothing of that name in the ship',
    asking: 'Nothing of that name — reading the question…',
    understood: (keywords: string) => `Understood as: ${keywords}`,
    level: 'Level',
    close: 'Esc',
    hint: '↑ ↓ to choose · Enter to go · Esc to close',
  },

  /** The two verbs a room can be clicked with, so no widget has both. */
  goTo: (room: string) => `Walk to ${room}`,

  aimAt: (room: string) => `Aim at ${room}`,

  viewpoint: {
    tools: 'Tour options',
    copy: 'Copy this viewpoint',
    copied: 'Link copied',
    failed: 'Could not reach the clipboard',
  },
}
