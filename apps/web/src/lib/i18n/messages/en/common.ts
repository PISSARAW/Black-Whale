export const messagesCommon = {
  common: {
    search: 'Search',
    clearSearch: 'Clear search',
    resetFilters: 'Reset filters',
    resetSearch: 'Reset search',
    all: 'All',
    unknown: 'Unknown',
    home: 'Home',
    close: 'Close',
    open: 'Open',
    chapterShort: (number: number | string) => `Ch. ${number}`,
    events: (count: number): string => (count === 1 ? 'event' : 'events'),
    records: (count: number): string => (count === 1 ? 'record' : 'records'),
    results: (visible: number, total: number) =>
      `${visible} of ${total} result${visible === 1 ? '' : 's'}`,
    /** The BCP 47 tag handed to `Intl` so dates and numbers match the copy. */
    intlLocale: 'en-GB',
  },

  /**
   * Shown by `+error.svelte`. The copy stays sober on purpose: an error page is
   * the one page whose job is to say what happened and where to go next.
   */
  error: {
    backHome: 'Back to the archive',
    reference: (status: number) => `Reference ${status}`,
    reportReference: (reference: string) => `Quote ${reference} if you report this.`,
    notFound: {
      title: 'This page is not in the archive',
      body: 'The address does not match anything catalogued. It may have been renamed, or never existed.',
    },
    rateLimited: {
      title: 'Too many requests',
      body: 'The archive throttles writes so a single visitor cannot exhaust the service. Wait a moment and try again.',
    },
    server: {
      title: 'The archive could not answer',
      body: 'Something failed on our side, not yours. The request was not recorded; retrying is safe.',
    },
    generic: {
      title: 'Something went wrong',
      body: 'The request could not be completed.',
    },
  },

  seo: {
    siteTitle: 'Explore Black Whale — Hunter × Hunter Search Engine',
    siteDescription:
      'Explore Black Whale is a Hunter × Hunter search engine and knowledge base for the Succession War, with an interactive map, games and fan films.',
  },

  nav: {
    explore: 'Explore',
    timeline: 'Timeline',
    characters: 'Characters',
    tour: 'Tour',
    clash: 'Clash',
    knowledge: 'Knowledge',
    abilityArchive: 'Ability Archive',
    nenArchive: 'NenDex',
    comparePerspectives: 'Compare Perspectives',
    factionNetwork: 'Faction Network',
    simulations: 'Simulations',
    virtualTour: 'Virtual Tour',
    tourModes: 'Black Whale Games',
    backToTour: 'Back to the Tour',
    shipSources: 'Ship Sources',
    arena: 'Black Whale Arena',
    reconstruction: 'Living Reconstruction',
  },

  reconstruction: {
    seoTitle: 'Living Reconstruction — Follow the Black Whale timeline',
    seoDescription:
      'Walk the reconstructed Black Whale while its known canonical presences change along the manga timeline.',
    breadcrumb: 'Living reconstruction',
    title: 'Living reconstruction',
    eyebrow: 'Canonical space-time atlas',
    intro:
      'Choose a moment in the voyage, read its geography at a glance, then enter the reconstructed scene.',
    viewLabel: 'Reconstruction view',
    overview: 'Ship overview',
    scene: 'Enter scene',
    timeline: 'Voyage timeline',
    searchEvents: 'Find an event',
    searchPlaceholder: 'Chapter, event or consequence…',
    currentState: 'Reconstructed state of the Black Whale',
    loadErrorEyebrow: 'Reconstruction unavailable',
    loadErrorTitle: 'The temporal data could not be loaded',
    loadErrorBody:
      'The timeline stays hidden so an empty ship is never presented as canonical information.',
    retry: 'Try again',
    technicalDetails: 'Technical details',
    sources: 'Sources and method',
    evidenceLevels: {
      attested: 'Attested',
      derived: 'Derived',
      inferred: 'Inferred',
    },
    evidence: {
      chapter: (chapter: number) => `Chapter ${chapter}`,
      time: (basis: string): string =>
        basis === 'stated'
          ? 'Time stated in the source'
          : basis === 'derived'
            ? 'Time derived from the source'
            : 'Reconstructed time',
      timeSource: (source: string): string =>
        source === 'community'
          ? 'Community chronology'
          : source === 'manga'
            ? 'Manga chronology'
            : 'Secondary chronology',
      source: (chapter: number | null, page: number | null): string =>
        chapter ? `Chapter ${chapter}${page ? ` · page ${page}` : ''}` : 'Source not yet resolved',
    },
    perspective: 'Point of view',
    canonicalPerspective: 'Objective canon',
    loadingPerspective: 'Reconstructing the character’s knowledge…',
    perspectiveUnavailable: 'This point of view cannot be reconstructed for this event.',
    perspectiveSummary: (visible: number, facts: number, beliefs: number) =>
      `${visible} visible ${visible === 1 ? 'body' : 'bodies'} · ${facts} known ${facts === 1 ? 'fact' : 'facts'} · ${beliefs} ${beliefs === 1 ? 'belief' : 'beliefs'}`,
    event: 'Selected event',
    shipState: 'Known ship state',
    exact: 'Exact room',
    approximate: 'Zone or tier',
    unlocated: 'Unlocated',
    showUnlocated: (count: number) =>
      `Show ${count} unlocated ${count === 1 ? 'presence' : 'presences'}`,
    methodNote:
      'The map shows attested knowledge, not invented omniscience. A missing position means unknown, not absent.',
    legendActive: 'In this event',
    legendKnown: 'Confirmed',
    legendProbable: 'Probable',
    legendLastKnown: 'Last known',
    filters: 'Map filters',
    allPresences: 'All presences',
    changesOnly: 'Changes only',
    certaintyFilter: 'Filter by certainty',
    allCertainties: 'All certainties',
    arrived: 'Arrived',
    departed: 'Departed',
    changes: 'Since the previous event',
    noChanges: 'No recorded spatial change.',
    changeLabels: {
      arrived: 'First located here',
      moved: 'Moved',
      departed: 'No longer located',
      unchanged: 'Unchanged',
    },
    followCharacter: (name: string) => `Follow ${name} through the voyage`,
    following: 'Following',
    followCount: (count: number) =>
      `${count} recorded ${count === 1 ? 'turning point' : 'turning points'}`,
    previousTrace: 'Previous trace',
    nextTrace: 'Next trace',
    hatsuLens: 'Nen lens',
    hatsuApplied: 'Effect applied to this reconstruction.',
    noHatsu: 'No technique is reading the reconstruction.',
    chooseHatsu: 'Choose a Hatsu',
    hatsuReadings: {
      future: (count: number) =>
        `${count} spatial ${count === 1 ? 'change stands' : 'changes stand'} between this state and the previous one.`,
      trace: (name: string, change: string) =>
        `${name} · ${change === 'unchanged' ? 'no spatial break at this event' : change}`,
      chooseTarget: 'Choose a passenger on the section to read their temporal trace.',
      characterTarget: 'This technique requires a body. Choose a passenger on the section.',
      sceneTarget: 'Choose a passenger or a reconstructed element to apply the technique locally.',
    },
    previous: 'Previous event',
    next: 'Next event',
    play: 'Play timeline',
    pause: 'Pause timeline',
    chooseScene: 'Choose a scene',
    sceneLabel: (chapter: number, title: string, index: number) =>
      `${index}. Ch. ${chapter} — ${title}`,
    characters: 'Characters',
    noCharacters: 'No named character is recorded for this scene.',
    watchCharacter: (name: string) => `Watch ${name}`,
    unknownPosition: 'This character’s exact position is not known in this scene.',
    unknownCharacter: 'Unknown character',
    roles: {
      ACTIVE: 'active',
      PASSIVE: 'present',
      OBSERVER: 'observer',
      VICTIM: 'victim',
      UNKNOWN: 'present',
    },
    visible: (count: number) => `${count} known ${count === 1 ? 'presence' : 'presences'}`,
    empty: 'No voyage event is available for the selected spoiler limit.',
    v3: {
      actionTypes: {
        MOVE_ENTITY: 'Move entity',
        SHARE_KNOWLEDGE: 'Share knowledge',
        ACTIVATE_HATSU: 'Activate Hatsu',
      },
      seoTitle: 'Reconstruction V3 — Black Whale',
      seoDescription: 'Build, replay and explain a causal branch aboard the Black Whale.',
      canonicalBack: 'Canonical reconstruction',
      eyebrow: 'Causal laboratory · V3',
      title: 'What if one decision had changed?',
      intro:
        'Build a rules-compatible branch, execute its real Hatsu and measure precisely where it leaves canon.',
      divergencePoint: 'Divergence point',
      spoilerNote: 'The spoiler filter also applies to the simulation.',
      titleLabel: 'Title',
      defaultTitle: 'New counterfactual branch',
      canonicalEvent: 'Canonical event',
      eventNumber: (index: number) => `Canonical event ${index}`,
      chapter: 'Ch.',
      policy: 'Policy',
      policies: { compatible: 'Rules-compatible', strict: 'Strict canon' },
      decisions: 'Decisions',
      decisionsIntro: 'Each decision may depend on a verifiable causal fact.',
      type: 'Type',
      actor: 'Actor',
      destination: 'Destination',
      target: 'Target',
      factId: 'Fact identifier',
      reliability: 'Reliability',
      reliabilities: {
        trusted: 'Trusted',
        unverified: 'Unverified',
        deceptive: 'Deceptive',
        unknown: 'Unknown',
      },
      hatsuAction: 'Engine action',
      causalPrecondition: 'Add a causal precondition',
      condition: 'Condition',
      conditions: {
        entityAt: 'Presence',
        knowsFact: 'Knowledge',
        abilityAvailable: 'Hatsu available',
        eventOccurred: 'Event occurred',
      },
      subject: 'Subject',
      defaultActor: 'default actor',
      expectedValue: 'Expected value',
      addDecision: 'Add decision',
      removeDecision: 'Remove',
      running: 'Simulating…',
      run: 'Run branch',
      copied: 'Link copied',
      share: 'Share scenario',
      report: 'Divergence report',
      fidelity: 'Fidelity',
      branch: 'Branch',
      firstDivergence: 'First divergence',
      none: 'none',
      differences: 'Canon / branch differences',
      noDifferences: 'No difference on the compared axes.',
      reportSummary: (subjects: number, axes: number) =>
        subjects === 0
          ? 'The branch rejoins the canonical state on the compared axes.'
          : `${subjects} subject${subjects === 1 ? '' : 's'} diverge on ${axes} axis${axes === 1 ? '' : 'es'}.`,
      decisiveHatsu: 'Decisive Hatsu',
      unappliedDecisions: 'Unapplied decisions',
      assumptions: 'Assumptions and deterministic replay',
      scene: {
        title: 'Interactive scene',
        hint: 'Arm the Hatsu, then aim with the reticle.',
        arm: 'Arm Hatsu',
        unavailable: 'Animation unavailable',
        move: 'Move',
        cast: 'Cast',
        silence: 'Mute sound',
        restore: 'Restore sound',
        loading: 'Loading scene…',
        unsupported: 'WebGL is required for the interactive scene.',
        rebound: 'The backlash forces Zetsu.',
        vow: (spaceId: string) => `The pact forbids leaving ${spaceId}.`,
      },
      errors: {
        requiredFields: 'Event, Hatsu and actor are required.',
        unknownFork: 'The divergence point is unknown or hidden.',
        rateLimited: (seconds: number) => `Too many simulations. Try again in ${seconds}s.`,
        invalidScenario: 'Invalid scenario',
        actionsUnavailable: 'Hatsu actions are unavailable.',
        invalidShared: 'The shared scenario is invalid or has been altered.',
        characterAndDestination: 'Choose a character and a destination.',
        knowledgeFields: 'The sender, recipient and fact are required.',
        hatsuFields: 'The Hatsu, its action, actor and target are required.',
        simulationFailed: 'The simulation failed.',
      },
    },
  },
}
