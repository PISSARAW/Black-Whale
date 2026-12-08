import { at, type TargetLayout } from './freeBindings'

// Layout entries correspond to authored effects. Eligibility uses live state and
// facts about the technique or bay. The position of an entry never unlocks an action.
export const firstLayouts = {
  'texture-surprise': [
    ['plate', 'sample'],
    [at('lookout', { signal: 1 }), 'officer'],
  ],
  'emperor-time': [
    at('hull', { charge: 0 }),
    at('cleat', { charge: 1 }),
    at('antenna', { charge: 1 }),
  ],
  'steal-chain': [at('pilot', { charge: 0 }), at('relief', { charge: 1 })],
  'chain-jail': [['officer', 'crew'], 'mooring'],
  'dowsing-chain': ['pump', ['flange', 'ballast']],
  'benjamin-aura': [0, 1, 2, 3, 4].map((layer) => at('crew', { charge: layer / 5 })),
  erigeron: [
    ['plant', 'stem'],
    at('eyelet', { charge: 0.65, moored: 0 }),
    at('mooring', { moored: 1, tow: -0.95 }),
  ],
  'kurton-vehicle-transformation': [
    at('crew', { stored: 1 }),
    [at('port', { stored: 0 }), at('starboard', { stored: 0 })],
    at('cleat', { stored: 0, charge: 1 }),
    at('antenna', { charge: 1 }),
  ],
  'little-eye': [['insect', 'partition'], 'crew'],
  'cross-game': [
    'card',
    'crew',
    [at('winch', { signal: 0.5 }), at('officer', { signal: 0.5 })],
    at('relief', { brake: 1 }),
  ],
  'beyond-sacrificial-curse': ['officer', ['crew', 'partition']],
  'benjamin-baton': [['sample', 'crew'], at('pump', { charge: 1 }), 'gate'],
  'bohemian-rhapsody': [
    at('book', {}, { grants: ['benjamin-dead'], unless: ['benjamin-dead'] }),
    [at('officer', {}, { needs: ['benjamin-dead'] }), 'crew'],
    at('cargo', { charge: 1 }),
  ],
  'air-blow': [[at('lock', { nenLock: 1 }), 'winch'], at('crew', { nenLock: 0 })],
  'combo-master': [
    at('lock', { nenLock: 1 }, { grants: ['lock-observed'], exclusive: true }),
    at(
      'bench',
      {},
      { needs: ['lock-observed'], grants: ['countermeasure-ready'], exclusive: true },
    ),
    at('gate', { nenLock: 1 }, { needs: ['countermeasure-ready'] }),
  ],
  'secret-window': [
    at('officer', {}, { grants: ['owl-attached'] }),
    at('bird', {}, { needs: ['owl-attached'] }),
    'relief',
  ],
  culdcept: [
    at('mooring', {}, { grants: ['tow-witnessed'] }),
    at('card', { charge: 0 }, { needs: ['tow-witnessed'] }),
    at('cleat', { charge: 1 }),
  ],
  'stand-by-me': [at('crew', { charge: 0 }), 'relief', at('winch', { relief: 1 })],
  'parallel-future': ['hull', ['port', 'starboard']],
  'grimmel-the-dissonance': ['officer', at('pilot', { charge: 1 }), at('port', { relief: 1 })],
  'without-you': [
    'crew',
    at('partition', { obstruction: { min: 0.75 } }),
    at('winch', { obstruction: { max: 0.25 } }),
  ],
  'magical-worm': [
    [
      at(
        'threshold',
        { signal: 0 },
        { unless: ['night-crossing-spent'], grants: ['night-crossing-spent'] },
      ),
      'cabin',
    ],
    at('passage', { signal: 1 }, { grants: ['on-visited-deck'] }),
    at('cleat', { moored: 1 }, { needs: ['on-visited-deck'] }),
    at('eyelet', { signal: 1 }, { needs: ['on-visited-deck'], clears: ['on-visited-deck'] }),
  ],
  contagion: [['crew', 'officer'], at('radio', { charge: 0.2 }), 'pilot'],
  'cats-name': [
    [at('officer', {}, { grants: ['camilla-dead'], unless: ['camilla-dead', 'revived'] }), 'crew'],
    at('puppet', {}, { needs: ['camilla-dead'], clears: ['camilla-dead'], grants: ['revived'] }),
    'relief',
  ],
  'skill-hunter': [
    at('mooring', {}, { grants: ['tow-witnessed'] }),
    at('pilot', {}, { grants: ['owner-questioned'] }),
    [
      at('book', { charge: 0 }, { needs: ['tow-witnessed', 'owner-questioned'] }),
      at('radio', { charge: 0 }, { clears: ['tow-witnessed', 'owner-questioned'] }),
    ],
    at('buoyStarboard', { charge: 1 }),
  ],
  'double-face': [
    at('book', { tow: 0 }),
    at('cargo', { cargo: { min: 0.8 } }),
    [at('card', { tow: 0.6 }), at('drydock', { cargo: 0.12 })],
  ],
  'indoor-fish': [
    at('pilot', { hatch: 0 }, { grants: ['fish-in-station'] }),
    at('gate', {}, { clears: ['fish-in-station'] }),
    at('relief', {}, { unless: ['fish-in-station'] }),
  ],
  'fun-fun-cloth': [
    [at('hull', { stored: 0 }), 'bench'],
    at('drydock', { stored: 1 }, { grants: ['bundle-on-ramp'] }),
    at('bundle', { stored: 1 }, { needs: ['bundle-on-ramp'], clears: ['bundle-on-ramp'] }),
  ],
  'chrollo-teleportation': ['pilot', ['relief', 'port']],
  'sun-and-moon': [
    at('buoyPort', {}, { grants: ['sun-on-port'] }),
    [at('buoyStarboard', {}, { grants: ['moon-on-starboard'] }), 'sample'],
    at(
      'mooring',
      {},
      { needs: ['sun-on-port', 'moon-on-starboard'], clears: ['sun-on-port', 'moon-on-starboard'] },
    ),
  ],
  'order-stamp': [
    [at('puppet', {}, { grants: ['port-capstan-stamped'] }), 'crew'],
    [
      at('winch', {}, { needs: ['port-capstan-stamped', 'starboard-capstan-stamped'] }),
      at('cleat', {}, { needs: ['port-capstan-stamped'] }),
    ],
  ],
  'convert-hands': ['crew', [at('lookout', { signal: 0.75 }), 'radio'], at('winch', { hatch: 1 })],
  'love-dial-6700': ['bow', 'radio', ['pilot', 'relief']],
  'lovely-ghostwriter': [
    at('lookout', {}, { grants: ['watch-record'] }),
    at('book', {}, { needs: ['watch-record'] }),
    ['winch', 'radio'],
  ],
  'gallery-fake': [
    at('fender', {}, { grants: ['fender-copied'] }),
    [
      at('quay', {}, { needs: ['fender-copied'] }),
      at('buoyPort', {}, { needs: ['fender-copied'] }),
    ],
    'drydock',
  ],
  'black-voice': [
    'pilot',
    [
      at('port', {}, { needs: ['pilot-antenna'] }),
      at('starboard', {}, { needs: ['relief-antenna'] }),
    ],
    at('antenna', { charge: { min: 0.5 } }, { clears: ['pilot-antenna', 'relief-antenna'] }),
  ],
} satisfies Record<string, TargetLayout>
