import { at, type TargetLayout } from './freeBindings'

export const otherLayouts = {
  'silent-majority': ['officer', [at('crew', { charge: 1 }), at('bench', { charge: 1 })]],
  'battle-cantabile-prologue': [
    at('bench', { charge: 0 }),
    at('mooring', { charge: 1 }),
    at('bench', { charge: 1 }),
  ],
  'battle-cantabile-jupiter': [
    at('bench', { charge: 0 }),
    [at('float', { charge: 1 }), at('floatAft', { charge: 1 })],
  ],
  'battle-cantabile-metamorphosen': [
    'crew',
    at('lookout', { probe: 0.7 }),
    at('port', { hatch: 1 }),
  ],
  'double-machine-gun': [
    ['float', 'buoyStarboard'],
    ['floatAft', 'bench'],
  ],
  'ripper-cyclotron': [['port', 'starboard', 'bench'], at('fender', { charge: { min: 4 / 7 } })],
  'pain-packer': ['rail', at('crew', { charge: 0.65 }), at('winch', { obstruction: 0 })],
  'rising-sun': [
    at('bench', { ignition: 0 }, { unless: ['heat-spent'] }),
    at('fender', { ignition: { min: 0.65 } }),
    at(
      'mooring',
      { obstruction: { max: 0.25 }, ignition: { min: 0.65 } },
      { grants: ['heat-spent'] },
    ),
  ],
  'surveillance-paper-dolls': [
    at('winch', {}, { grants: ['winch-observed'], unless: ['winch-observed'] }),
    at('port', {}, { grants: ['helm-observed'] }),
    [at('winch', {}, { needs: ['winch-observed'] }), at('crew', {}, { needs: ['helm-observed'] })],
  ],
  'dance-of-the-serpents-bite': [
    at('mooring', { moored: 1, probe: 0 }),
    at('mooring', { moored: 1, probe: 1, coupling: 0.85 }),
    at('mooring', { moored: 1, probe: 1, coupling: 0.46 }),
  ],
  'nen-stitches': [
    [at('pilot', { probe: 0, crew: 0 }), 'hull'],
    at('pilot', { probe: 0.65, crew: 0 }),
    at('port', { crew: { min: 0.55 } }),
  ],
  'theta-aura-projectile': [at('pilot', { charge: 0 }), 'port'],
  'illumi-needle-people': [
    at('crew', { charge: 0 }),
    at('antenna', { charge: 1 }),
    at('winch', { autonomy: { min: 0.00001 } }),
  ],
  'melody-enchanting-music': [
    [at('passage', { signal: 0, hatch: 1 }), 'cabin'],
    at('passage', { signal: 0.3, hatch: 1 }),
    at('pilot', { signal: 0.6, hatch: 1 }),
  ],
  'magical-esthetician-cookie': [
    at('pilot', { crew: 0.45 }),
    at('kit', { crew: 0, relief: 0.58 }),
    at('port', { charge: 1 }),
  ],
  'biscuit-body-transformation': [
    [at('crew', { clearance: 1 }), at('partition', { clearance: 1 })],
    at('kit', { clearance: 0.35 }, { grants: ['jack-reached'] }),
    at(
      'winch',
      { obstruction: { min: 0.01 } },
      { needs: ['jack-reached'], clears: ['jack-reached'] },
    ),
  ],
  'hanzo-skill-4': [
    at('crew', {}, { grants: ['hanzo-asleep'] }),
    at('partition', {}, { needs: ['hanzo-asleep'] }),
    at('relief', { obstruction: { min: 0.01 } }),
  ],
  'rihan-predator': [
    at('lock', { probe: 0 }),
    at('lock', { probe: 1 / 3 }),
    at('lock', { probe: 2 / 3 }),
    [at('mooring', { probe: 1, nenLock: 1 }), 'pump'],
    at('gate', { nenLock: 0 }),
  ],
  'biohazard-hinrigh': [
    at('beacon', { charge: 0 }),
    at('beacon', { charge: 0.4 }),
    [at('radio', { signal: 1 }), 'breaker'],
  ],
  'luini-spatial-teleportation': [
    ['threshold', 'cabin'],
    at('passage', { hatch: 0, signal: 1 }),
    'ballast',
  ],
  'great-haiku': [['book', 'card'], at('mooring', { ignition: { min: 0.85 }, moored: 1 })],
  'leorio-remote-punch': [
    [at('rail', {}, { grants: ['continuous-rail'] }), 'gap'],
    at('lock', {}, { needs: ['continuous-rail'] }),
  ],
  'saiyu-priest-staff': [
    ['kit', 'cabin'],
    [at('hull', { charge: 1 }), at('bow', { charge: 1 })],
  ],
  'saiyu-three-monkeys': [
    at('sightMonkey', {}, { unless: ['sight-muted'], grants: ['sight-muted'] }),
    at('hearingMonkey', {}, { unless: ['hearing-muted'], grants: ['hearing-muted'] }),
    at('speechMonkey', {}, { unless: ['speech-muted'], grants: ['speech-muted'] }),
    [
      at('crew', { moored: 1 }),
      at(
        'pilot',
        { signal: { min: 0.3 } },
        { clears: ['sight-muted', 'hearing-muted', 'speech-muted'] },
      ),
    ],
  ],
  'snake-arm': [
    at('crew', { charge: 0 }),
    at('crew', { charge: 0.35 }),
    at('winch', { charge: 0.67 }),
    at('antenna', { charge: { min: 0.35 } }),
  ],
  'bird-manipulation': [
    'bird',
    [at('passage', { charge: 0.5 }), at('buoyStarboard', { charge: 0.5 })],
    at('lamp', { probe: 1 }),
  ],
  'transport-portals': [
    at('relay1', { probe: 0 }),
    [at('relay2', { probe: 0.33 }), 'breaker'],
    at('relay3', { probe: 0.66 }),
    at('pump', { cargo: 0.28 }),
  ],
  'yomotsu-hegui': [['sample', 'cargo'], at('officer', { charge: 1 }), 'relief'],
  'holy-chain': [
    at('crew', { crew: 0 }),
    at('crew', { crew: 0.45 }),
    at('gate', { crew: { min: 0.82 } }),
  ],
  'judgment-chain': [
    at('officer', { charge: 0 }),
    at('radio', { charge: 1 }),
    [at('winch', { charge: 1, signal: 0.4 }), 'lookout'],
  ],
  'stealth-dolphin': [
    at('book', { signal: 0 }, { unless: ['loan-spent'] }),
    at('crew', { signal: 1, charge: 0 }, { unless: ['loan-spent'] }),
    [
      at('buoyPort', { charge: 1 }, { grants: ['loan-spent'] }),
      at('buoyStarboard', { charge: 1 }, { grants: ['loan-spent'] }),
    ],
    at('antenna', { tow: { min: -0.83, max: 0.83 } }, { needs: ['loan-spent'] }),
  ],
  'moonlight-act': [
    [at('officer', { charge: 0 }), 'crew'],
    [at('lamp', { charge: 1 }), at('winch', { charge: 1 })],
  ],
  'body-and-soul': [
    at('crew', { signal: 0 }),
    at('crew', { signal: 0.45 }),
    ['breaker', 'breaker1'],
  ],
  'bloody-mary': [at('crew', { charge: 0 }), [at('passage', { charge: 0.75 }), 'cabin'], 'gate'],
  lsdf: [['officer', 'threshold'], at('relief', { signal: 1 }), at('cargo', { obstruction: 0 })],
  'damage-sweet-home': [[at('sample', { transfer: 0 }), 'rail'], 'hull'],
  'voconte-hideout-doors': [
    'threshold',
    [at('passage', { signal: 0.5 }, { grants: ['far-side-reached'] }), 'partition'],
    at('gate', {}, { needs: ['far-side-reached'] }),
  ],
  'padaille-weapon-transformation': [at('kit', { charge: 0 }), at('rail', { charge: 1 })],
  'camilla-guardian-coercion': [
    at('crew', { charge: 0 }),
    at('crew', { charge: 1 / 3 }),
    at('crew', { charge: 2 / 3 }),
    [at('winch', { charge: 1 }), at('partition', { charge: 1 })],
  ],
  'zhanglei-guardian-coins': [
    'crew',
    [at('pilot', { charge: { min: 0.2 } }), at('relief', { charge: { min: 0.2 } })],
    'radio',
  ],
  'tserriednich-guardian-lie-marks': [
    [at('officer', { charge: 0 }), at('lookout', { charge: 0 })],
    [at('officer', { charge: 1 / 3 }), at('lookout', { charge: 1 / 3 })],
    [at('officer', { charge: 2 / 3 }), at('lookout', { charge: 2 / 3 })],
    at('gate', { charge: 1 }),
  ],
  'tubeppa-guardian-synthesis': [
    at('crew', { charge: 0 }),
    [at('bench', { charge: 0.45 }), 'card'],
    at('pump', { charge: 1 }),
    ['ballast', 'flange'],
  ],
  'tyson-guardian-eye-wogs': [
    ['crew', 'relief'],
    at('book', { assistance: 0.7 }),
    at('gate', { assistance: 0.7 }),
  ],
  'luzurus-guardian-desire-trap': [
    'lookout',
    [at('kit', { charge: 1 }), at('sample', { charge: 1 })],
    at('cleat', { obstruction: 0 }),
  ],
  'salesale-guardian-smoke': [
    ['airInlet', 'fan'],
    at('passage', { probe: 1 }),
    at('crew', { pressure: 0.85, probe: 1 }),
  ],
  'momoze-guardian-solicitation': [
    at('crew', { signal: 0 }),
    [at('officer', { signal: 0.45 }), at('crew', { signal: 0.45 })],
    at('lock', { charge: 0.7 }),
  ],
  'marayam-guardian-isolation': [
    'cabin',
    [at('passage', { signal: 1 }, { grants: ['key-recovered'] }), at('threshold', { signal: 1 })],
    at('gate', {}, { needs: ['key-recovered'] }),
  ],
} satisfies Record<string, TargetLayout>
