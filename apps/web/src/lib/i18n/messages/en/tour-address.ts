export const messagesTourAddress = {
  /**
   * Addressing a body. Every line the panel shows is a value out of `data/`,
   * framed by one of these sentences and never written as dialogue — see
   * ADR-004 §2.4, which is why the questions are the visitor's and the
   * answers are the catalogue's.
   */
  address: {
    open: 'Question the archives',
    close: 'Say nothing',
    title: 'What this body can answer',
    nobody: 'Nobody in front of you.',
    lead: (name: string) => `You address ${name}.`,
    sourced:
      'None of these lines is dialogue: each is a value from the catalogue, with the chapter it is dated at.',
    questions: {
      who: 'Who are you?',
      allegiance: 'Who are you aboard for?',
      since: 'How long have you been here?',
      route: 'Where have you been?',
      nen: 'And your Nen?',
      techniques: 'Which techniques?',
      'allegiance-sealed': 'Who, really?',
      'identity-sealed': 'And who are you, really?',
    },
    role: (role: string) => `Aboard as: ${role}.`,
    faction: (faction: string) => `Answers to ${faction}.`,
    since: (chapter: string) => `Here since ch. ${chapter}.`,
    step: (chapter: string, place: string) => `ch. ${chapter} — ${place}`,
    route: (steps: string[]) => steps.join(' · '),
    category: (label: string) => `The catalogue declares them ${label}.`,
    techniques: (names: string[]) => `The catalogue gives them: ${names.join(', ')}.`,
    silent: 'The archive says nothing about that.',
    capped: 'The rest is past your chapter.',
    withheld: (count: number) =>
      `${count} step${count === 1 ? '' : 's'} of their route ${count === 1 ? 'is' : 'are'} past your chapter.`,
    unsealed: 'The body answered in their place',
    ask: {
      label: 'Ask them something',
      placeholder: 'Ask them something…',
      submit: 'Ask',
      pending: 'Looking for the line that answers…',
      answeredBy: (question: string) => `The archive answers with: ${question}`,
      none: 'The archive holds no line for that. It can only answer the six questions below.',
    },
  },

  dialogue: {
    open: 'Talk',
    close: 'End the conversation',
    title: 'Conversation',
    paraphrase: (chapter: number) => `Faithful contextual paraphrase · ch. ${chapter}`,
  },

  /**
   * What the visitor does to a body, and what their own aura tells them of
   * it. Nothing here outlives the room: the copy says so out loud, because a
   * held technique that looked permanent would be the walk claiming a
   * consequence the manga never gave.
   */
  body: {
    title: 'What you are doing to this body',
    aiming: (name: string) => `Aiming at ${name}`,
    aimingNobody: 'Nobody in the line',
    readingTitle: 'What your aura tells you',
    reading: {
      blind: 'Your nodes are still shut: you sense nothing of them.',
      pressure: 'Your nodes are still shut, but something presses on you from them.',
      ren: 'Their aura is up: you feel it from here.',
      ten: 'They are holding their aura close.',
      still: 'Nothing comes off them. Zetsu and no aura at all look alike — Gyo tells them apart.',
      zetsu: 'Under Gyo: they are holding themselves unfindable.',
      en: 'They are inside your En.',
      beast: 'Under Gyo: an animal stands with them.',
    },
    held: (name: string, what: string) => `${name} — ${what}`,
    needleOrder: (name: string) => `Order to ${name}: Raise your hand`,
    worn: (name: string) =>
      `You are wearing ${name}’s face. No aura shows it; only a touch gives it away.`,
    stolen: (name: string, technique: string) => `${name} — ability torn out (${technique})`,
    returned: (name: string, technique: string) =>
      `${name} — the chain unwinds, ${technique} goes back, and the aura with it`,
    delivered: (name: string) => `A bird lands, puts what it carried in ${name}’s hand, and goes`,
    consoleOn: (name: string, days: number) =>
      `The console is on ${name} · ${days} day${days === 1 ? '' : 's'} of standing beside them left`,
    marks: {
      bound: 'held',
      controlled: 'acting on an order that is not theirs',
      masked: 'not wearing their own face',
      marked: 'carrying a mark',
      soothed: 'relieved',
      linked: 'linked to you',
      drained: 'forced into Zetsu',
      struck: 'off their feet',
    },
    ephemeral: 'None of this survives the room you walk out of.',
    refusals: {
      'not-a-body': 'This technique has nothing to say to a person.',
      'no-target': 'Nobody in front of you.',
      oath: 'The vow holds: this chain closes on the Phantom Troupe and on nobody else.',
      'no-aura': 'Nothing to test: the archive declares no Nen on them.',
      resisted: 'Their aura is up — the walk will not claim the needle goes in.',
      suicide:
        'The fifth rite is the death of whoever performs it. The walk will not: it shows you the preparation and stops there.',
      unhurt: 'The chain closes what is open, and the walk wounds nobody.',
      'emperor-time': 'Judgment Chain requires Emperor Time.',
      'thumb-occupied': 'The thumb is already holding an ability.',
      'no-target-ability': 'They have no ability to steal.',
      'objects-only':
        'The left hand copies things. Ch. 371 closed the page with Kortopi and took everything it had made with it: the archive records no person copied, and no hand left to do it.',
      'spares-nobody':
        'The heat does not pick what it catches. Ch. 258 has its own user shouting at his companions to get clear, which is the whole of what the ability says about who it spares: nobody.',
      'palm-only':
        'The emission leaves the left palm towards what it is aimed at; the catalogue says no more. What it does to the person standing there is not recorded, and the walk will not invent it.',
      'no-matter':
        'Nothing but air between you and them. The blow travels in a surface; it does not cross a well.',
      'only-birds':
        'The manipulation takes birds. Aimed at a person it holds nothing — and a bird has nothing to deliver to somebody who is not expecting a Zodiac’s post.',
      'allied-soldier': 'Stand By Me can only be lent to one of Benjamin’s allied soldiers.',
      'benjamin-alive':
        'Bohemian Rhapsody requires Benjamin’s death; the canonical tour does not simulate it.',
    },
    tells: {
      'declares-aura': 'The catalogue makes them a Nen user.',
      'declares-nothing': 'The catalogue declares nothing of their Nen.',
      'holds-zetsu': 'The Zetsu held under the shot.',
      'holds-sealed': 'The chain swings: their entry holds something the archive does not date.',
      'holds-plain': 'The chain hangs still.',
      unsealed: 'The body answered in place of the person.',
      'heart-skips': 'Their heart misses a beat under what they just said.',
      'heart-steady': 'Their heart keeps time under it.',
      'not-speaking': 'Nothing is being said. A heart under no question is only a heart.',
    },
  },
}
