export const messagesArena = {
  arena: {
    seoTitle: 'Black Whale Arena — Nen combat aboard the ship',
    seoDescription:
      'A deterministic combat mode built on Nen principles and fought inside an attested Black Whale room rather than an invented arena.',
    breadcrumb: 'Black Whale Arena',
    eyebrow: 'Black Whale Arena · Exhibition match',
    title: 'Black Whale Arena',
    intro:
      'The room, its tables, stage and bulkheads come directly from the ship reconstruction. Control aura flow, use the environment and commit only when the opening is real.',
    firstTo: 'Match format',
    you: 'You',
    opponent: 'Floor fighter',
    aura: 'Aura',
    score: 'Score',
    distance: 'Distance',
    source: 'Attested room',
    enter: 'Click inside the scene to take control',
    zone: { head: 'Head', torso: 'Torso', arms: 'Arms', legs: 'Legs' },
    mode: { ten: 'Ten', ren: 'Ren', zetsu: 'Zetsu' },
    condition: { ready: 'Ready', staggered: 'Staggered', down: 'Down', ko: 'KO' },
    impact: {
      miss: 'Out of range',
      blocked: 'Blocked',
      clean: 'Clean hit · 1 point',
      critical: 'Critical hit · 2 points',
      knockdown: 'Knockdown · 3 points',
      ko: 'Knockout',
    },
    controls: {
      move: 'WASD / arrows — move through the room',
      modes: 'T / R / X — Ten, Ren, Zetsu',
      zone: '1–4 — move Ryu to a body zone',
      flow: '− / = — hold aura back or push it forward',
      perception: 'G / I — Gyo and In',
      defence: 'K — Ken',
      strike: 'Space — strike',
      ko: 'C — gather Ko',
    },
    keys: {
      label: 'Combat controls',
      strike: 'Click · F · Space',
      ko: 'C',
      ryu: '1–4',
      modes: 'T · R · X',
    },
    action: {
      strike: 'Strike',
      ko: 'Gather Ko',
      guard: 'Active guard',
      feint: 'Feint',
      restart: 'Fight again',
    },
    training: 'Nen initiation',
    auraDistribution: 'Ryu distribution',
    lesson: [
      { title: 'Shift your Ryu', body: 'Choose a zone with 1–4. Aura takes a moment to arrive.' },
      {
        title: 'Close your guard',
        body: 'Hold your read, then press Shift as the attack arrives.',
      },
      { title: 'Force a reaction', body: 'Press V to feint toward the zone you are targeting.' },
      {
        title: 'Confirm a Clash hit',
        body: 'Land a move shown in the lab. Contact reveals its frame data.',
      },
      {
        title: 'Chain the confirm',
        body: 'Press the follow-up during the cancel window for a 2-hit combo.',
      },
      {
        title: 'Block for real',
        body: 'Guard an opponent move and read whether its recovery is punishable.',
      },
    ],
    state: { gyo: 'Gyo', in: 'In', ken: 'Ken', ko: 'Ko gathering', concealed: 'Aura concealed' },
    outcome: { won: 'Match won', lost: 'Match lost' },
    ui: {
      beforeFight: 'BEFORE THE FIGHT',
      briefingTitle: 'Hit your opponent before they hit you',
      briefingGoal:
        'The selected format sets the win condition. An attack only connects at close range.',
      moveKeys: 'WASD',
      approach: 'Close in',
      approachSuffix: ' until the reticle turns gold.',
      strike: 'Strike',
      strikeSuffix: ' while aiming at the opponent. A hit scores at least 1 point.',
      block: 'Block',
      blockSuffix: ' when the attack warning appears. Nen techniques are optional at first.',
      enterArena: 'Enter the arena',
      intentRead: 'INTENT READ',
      koRead: 'KO READ',
      auraDisturbance: 'AURA DISTURBANCE',
      scenery: 'TERRAIN',
      terrain: 'Arena',
      challenges: 'Challenges',
      challengesUpper: 'CHALLENGES',
      freeCombat: 'Free combat',
      difficulty: 'Difficulty',
      opponent: 'Opponent',
      quickActions: 'Quick actions',
      guard: 'Guard',
      feint: 'Feint',
      protect: 'Guard',
      chooseHatsu: 'Choose a Hatsu',
      attack: 'Attack',
      hits: 'hits',
      blocks: 'blocks',
      objective: {
        win: 'Win the duel',
        accuracy: 'Accuracy',
        aura: 'Aura remaining',
        blocks: 'Successful blocks',
        use: 'Use',
      },
      terrains: {
        banquet: 'Banquet Hall',
        screening: 'Screening Room',
        casino: 'VIP Casino',
        observation: 'Observation Deck',
      },
    },
    roadmap:
      'The banquet hall is the first terrain drawn from the Black Whale. The same engine can now host other rooms from the plan without rebuilding their geometry.',
  },

  tourSources: {
    seoTitle: 'Sources — Where every room of the Black Whale comes from',
    seoDescription:
      'Explore the Black Whale in 3D. Trace rooms and objects back to manga chapters, panels and plans, and see which details were inferred during reconstruction.',
    breadcrumb: 'Sources',
    title: 'Where every room comes from',
    intro:
      'The reconstruction makes a claim about the ship for every surface it draws, so it publishes the evidence for each one. Nothing here is a summary: this is the whole of what the tour is built on, room by room, and every space the manga does not show is listed as invented.',
    counts: (spaces: number, sources: number) =>
      `${spaces} spaces, resting on ${sources} distinct sources`,
    tally: (label: string, count: number) => `${count} ${label.toLowerCase()}`,

    /**
     * The figure the page leads with. Counted off the blueprint rather than
     * written down, so it cannot go stale: a room may be reconstructed, but
     * nothing standing in a room ever is.
     */
    nothingInvented: (solids: number, invented: number) =>
      invented === 0
        ? `Not one of the ${solids} solids the tour stands in the ship is invented. Every bed, coffin, spring and grille is drawn on a plan or shown in a panel, and carries the source it comes from. What the reconstruction does invent is circulation — corridors that make a deck contiguous — and it says so on the wall.`
        : `${invented} of the ${solids} solids the tour stands in the ship rest on nothing drawn, and are marked as such.`,
    onThisPage: 'On this page',
    sections: {
      chapters: 'Chapters',
      method: 'Method',
      departures: 'Departures',
      rooms: 'Rooms',
      levels: 'Levels',
      solids: 'Solids',
      unfurnished: 'Left bare',
      joins: 'Joins',
      walls: 'Walls',
    },

    chapters: {
      title: 'Which chapters the ship is read out of',
      help: (count: number) =>
        `${count} chapters carry the whole reconstruction. The count is the number of claims — a room, a level, a solid, a stairwell — that name that chapter as their source. Pick one to see what rests on it.`,
      chapter: (chapter: number) => `Ch. ${chapter}`,
      filter: (chapter: number) => `Show what rests on ch. ${chapter}`,
    },

    levels: {
      title: 'The levels the rooms stand on',
      help: (decks: number, interiors: number) =>
        `${decks} decks and ${interiors} interiors drawn at their own scale. These are the claims everything else rests on: a room is on a deck because one cross-section puts it there, and an interior is the inside of one room because a plan or a panel draws it.`,
    },

    unfurnished: {
      title: 'What the reconstruction does not furnish',
      help: (count: number) =>
        `${count} rooms whose walls are attested and whose contents are not are left empty. That is the same rule as the rest of this page, running the other way: the eight VVIP suites, the bare floor of 37564, the auditoriums the cineplex plan names without drawing a seat. A chair invented to fill them would be a claim about the story rather than about the ship.`,
      bare: (count: number) => `${count} ${count === 1 ? 'room left bare' : 'rooms left bare'}`,
    },

    method: {
      title: 'What the drawings actually give',
      crossSection:
        'The cross-section in ch. 349 is the backbone. It stacks the five tiers and names what sits on each, which is what most of the ship rests on — but it is a diagram of adjacency, not a survey: it says what adjoins what, never how big anything is and never what is inside a room.',
      apartmentPlan:
        'The prince apartment plan gives the seven rooms behind one door, and ch. 362 onward shows those rooms furnished for Benjamin, Tserriednich and Luzurus. The deck plan draws the same apartment as a small box, because the two drawings are not to the same scale and never were. The tour keeps both rather than distorting either: the deck holds the footprint the plan draws, and the interior is a separate level at its own size.',
      scale:
        'One unit of the deck plans is read as 0.35 m, a factor set by the size of the rooms and not by the hull. Read at face value the plans give a 450 m banquet hall nobody could cross. The 175 m the reconstruction comes out at is a property of the reconstruction, not a measurement of the Black Whale.',
      doorways:
        'Doorways are not authored. Two spaces that share a stretch of wall open onto each other, derived from the geometry alone, so a footprint nudged by two metres cannot leave a door hanging in mid-air — a room that becomes unreachable fails the test suite instead.',
    },

    /**
     * The other half of the method: where the reconstruction departs from the
     * drawing it rests on. The order of authority puts the manga first, so a
     * departure is a debt — and an undeclared one reads as an oversight rather
     * than a decision. Written here rather than counted off the blueprint,
     * because what is missing from a file is exactly what the file cannot say.
     */
    departures: {
      title: 'What the cross-section says and the tour does not take',
      help: 'The order of authority puts the manga above everything, this page included: where a drawing and the reconstruction disagree, the drawing wins and it is the reconstruction that has to be redone. Four places depart from ch. 349 anyway, because a ship you walk cannot hold everything that drawing holds. That is the only ground a departure can stand on, and each one is declared here rather than left to be caught.',
      drawn: 'The cross-section draws',
      kept: 'The tour keeps',
      items: [
        {
          drawn:
            'Each of the five tiers as a stack of thin intermediate floors. A tier is a band of the hull in that drawing, not a storey.',
          kept: 'One walked floor per tier. A deck has 4.5 to 6 m of headroom and the tiers stand 27 m of ship apart, so six decks separate a ceiling from the floor above it: that gap is where those intermediate floors are. The tour does not visit them and does not deny them. One plan per tier is what keeps /ship and the tour the same ship, and that correspondence is the whole point of the reconstruction. The spacing is counted rather than chosen: the ship has 41 decks, the reconstruction holds seven of them and the liner carries ten above, which leaves six to a gap at 4.5 m each. The cross-section gives the order the tiers stack in, never the distance.',
        },
        {
          drawn:
            'A superstructure above tier 1 — the bridge and its funnel, standing clear of the hull.',
          kept: 'Nothing. No drawing gives its inside, and a shell that cannot be entered would be scenery. The ship the tour holds stops at the deck the apartments are on.',
        },
        {
          drawn:
            'The hull in elevation: the profile of the bow and the stern, and the bulb tier 5 sits inside.',
          kept: 'One closed outline per deck, sampled from the curves of the /ship deck plans, which are drawn from above. The reconstructed ship narrows deck by deck, but the wall of each deck rises vertical. A hull curving through the floor would move a wall by metres at the one place the deck plans say nothing.',
        },
        {
          drawn: 'A waterline, with tiers 4 and 5 below it.',
          kept: 'No field: nothing in the walk changes with it. It is recorded here because it bears on the strongest claim the blueprint makes — that of 314 spaces exactly two can see out. Two decks under water is why the other 312 are lit by what somebody switched on.',
        },
      ],
    },

    controls: {
      search: 'Search a room or a source',
      searchPlaceholder: 'Burial chamber, ch. 358, corridor…',
      evidence: 'Evidence',
      groupBy: 'Group by',
      bySource: 'Source',
      byDeck: 'Deck',
    },

    spaces: (count: number) => `${count} ${count === 1 ? 'space' : 'spaces'}`,
    walkThere: (name: string) => `Walk to ${name}`,
    insideOf: (room: string) => `inside ${room}`,
    noMatch: 'No space matches that.',

    links: {
      title: 'How the decks are joined',
      help: 'Stairs, lifts and bulkheads are the only connections the blueprint stores by hand, because the two spaces they join share no wall to derive an opening from.',
      stair: 'Stairwell',
      lift: 'Lift',
      bulkhead: 'Bulkhead',
      door: 'Door',
    },

    structures: {
      title: 'What stands in the rooms',
      help: 'The tour does not decorate: it never invents where a chair stood. It draws a solid in two cases only. When a drawing puts it there — the prince apartment plan draws the beds, the sofas, the dining table and the kitchen, which is survey rather than furnishing. And when what a panel shows is what the room is: the ring of coffins is the burial chamber, the springs are what the hull carries the ship on, and the grille across its front is the cell. Each is solid, and each carries its own source, which is not always the source of the room around it.',
      standingIn: (room: string) => `in ${room}`,
      count: (count: number) => `${count} ${count === 1 ? 'solid' : 'solids'}`,
    },

    seals: {
      title: 'Walls left blind on purpose',
      help: 'Since a doorway follows from a shared wall, a wall meant to stay solid has to be declared — and a declaration is a claim about the ship, so it carries its reason.',
    },

    doors: {
      title: 'Doors placed by hand',
      help: 'A door is placed by hand when the room plan draws it somewhere other than the middle of the shared wall, and when it is the single entrance to an apartment, which nothing else could open. It is also how a wall is opened over its whole length, for the fronts the plans draw in bars rather than in wall: a cell is shut by the grille standing in the opening, not by the wall the tour would otherwise have built there.',
      walls: (count: number) => `${count} ${count === 1 ? 'wall' : 'walls'}`,
    },

    data: {
      title: 'Check it yourself',
      help: 'Every line on this page is a field in the blueprint the tour loads. It is a single hand-edited file, and the test suite fails if a space carries no source, if an inferred space claims a chapter, or if any room of the ship becomes unreachable.',
      file: 'data/ship/blueprint.json',
      walkIt: 'Walk the ship',
    },
  },

  layout: {
    issueNumber: 'No.',
    pageLoading: 'Loading…',
    skipToContent: 'Skip to main content',
    brandHome: 'Explore Black Whale — Home',
    brandTagline: 'Succession Archive',
    primaryNavigation: 'Primary navigation',
    quickFind: 'Quick find',
    openQuickNavigation: 'Open quick navigation',
    openMenu: 'Open navigation menu',
    closeMenu: 'Close navigation menu',
    siteNavigation: 'Site navigation',
    menuDossier: 'Navigation',
    menuClassified: 'CLASSIFIED / 05 SECTIONS',
    mainSections: 'Main sections',
    archiveSections: 'Archive sections',
    menuFooterExpedition: 'Dark Continent Expedition',
    menuFooterStatus: 'Archive status: active',
    footerTagline: 'Succession Archive · Kakin Royal Expedition',
    footerSections: 'Sections',
    copyright: (year: number) => `© ${year} Black Whale Archive`,
    disclaimer: 'Unofficial fan project · Hunter × Hunter is © Yoshihiro Togashi / Shueisha',
    // LICENSE-DATA puts the catalogue and the hand-drawn maps under CC BY 4.0
    // and requires the credit to be visible in the deployed interface, not only
    // in the source. The three fragments wrap two links, so they are separate
    // strings rather than one sentence with markup in it.
    dataCreditPrefix: 'Catalogue and ship maps by Ginks —',
    dataCreditRepository: 'source repository',
    dataCreditLicensedUnder: '— licensed under',
    chooseLanguage: 'Choose a language',
    spoiler: {
      label: 'Spoiler filter',
      summaryFull: 'Spoilers · full canon',
      summaryLimited: (chapter: number | string) => `Spoilers · to ch. ${chapter}`,
      intro: 'Set the last chapter you have read. The archive hides everything after it.',
      chapterField: 'Last chapter read',
      rangeHint: (first: number | string, last: number | string) =>
        `Indexed chapters ${first}–${last}`,
      apply: 'Apply',
      clear: 'Show full canon',
    },
  },
}
