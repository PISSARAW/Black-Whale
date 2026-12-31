import { breakdownMarks, liveDubMarks } from './formation-395-live-stills.mjs'

const openingMarks = [0.0, 1.8, 3.9, 6.2, 8.2, 9.75, 10.1, 11.85, 12.33, 13.45, 15.45, 18.0, 19.5]
const continuationMarks = [
  0, 13.12, 14.49, 15.04, 15.17, 15.29, 15.42, 15.55, 15.68, 15.86, 15.99, 16.13, 16.34, 16.46,
  16.58, 16.94, 17.65, 19.5,
]
const shipMarks = [1, 2.3, 4.7, 5.3, 6.35, 7.8, 8.6, 10.2, 12.05, 13.2, 14.8, 16.25, 18.2, 19.7]
const confrontationMarks = [
  0, 0.68, 1.28, 1.63, 1.96, 2.25, 2.56, 2.92, 3.08, 3.7, 4.77, 5.79, 6.125, 6.42, 6.85, 7.04, 7.19,
  7.27, 7.38, 7.49, 7.59, 7.7, 7.79, 7.92, 8.04, 8.16, 8.24, 8.39, 8.5, 8.67, 9.6, 11.69, 13.61,
  15.26, 17.12, 19.56,
]
const bikeMarks = [
  0, 0.83, 1.15, 2.49, 2.81, 3.26, 3.61, 3.91, 4.12, 4.39, 4.97, 5.57, 6.05, 6.31, 6.78, 7.16, 7.61,
  8.31, 8.85, 9.38, 9.65, 10.77, 12.02, 12.33, 12.54, 12.73, 13.03, 14.19, 15.36, 16.23, 17.39,
  18.4, 19.55,
]
const secondTapeMarks = [
  0, 0.96, 1.77, 2.51, 2.84, 3.18, 3.52, 4.12, 4.53, 5.19, 5.61, 6.43, 7.24, 7.69, 8.32, 8.89, 10.1,
  10.66, 11.77, 12.22, 12.62, 13.46, 13.69, 14.19, 14.9, 15.18, 16.56, 17.73, 18.59, 19.64,
]
const rizoleMarks = [
  0, 0.53, 0.94, 1.65, 2.42, 3.09, 3.63, 4.77, 5.84, 6.42, 6.89, 8.18, 9.84, 10.63, 11.33, 11.68,
  13.36, 14.69, 15.92, 16.7, 17.26, 18.42, 19.68,
]
const oathMarks = [
  0, 0.96, 2.26, 2.98, 3.86, 4.77, 5.61, 6.62, 7.82, 8.67, 9.95, 10.96, 12.38, 12.77, 13.46, 14.45,
  14.96, 15.58, 16.65, 17.12, 17.88, 18.59, 18.95, 19.35, 19.85,
]
const playbackMarks = [
  0, 0.65, 1.58, 2.38, 3.32, 3.85, 4.59, 5.64, 5.92, 6.45, 7.02, 7.37, 8.24, 9.36, 10.48, 11.31,
  12.58, 13.5, 13.97, 14.6, 15.46, 16.75, 17.92, 18.64, 19.71,
]
const rangerMarks = [
  0.13, 0.87, 1.49, 1.78, 2.16, 2.65, 3.19, 3.67, 4.22, 4.64, 5.86, 7.61, 8.26, 8.74, 9.24, 9.83,
  10.29, 11.28, 11.71, 12.22, 13.41, 13.82, 14.43, 15.58, 15.85, 16.61, 17.63, 18.49, 18.9, 19.24,
  19.74,
]
const invitationMarks = [
  0.05, 0.86, 1.72, 1.94, 2.26, 2.55, 2.81, 3.33, 3.75, 4.08, 4.44, 4.87, 5.29, 5.71, 6.0, 6.12,
  6.23, 6.4, 6.54, 6.67, 6.82, 7.04, 7.2, 7.49, 7.63, 8.18, 9.06, 9.75, 10.48, 14.64, 15.26, 15.43,
  15.57, 15.66, 15.74, 15.82, 15.9, 15.98, 16.05, 16.15, 16.28, 16.46, 17.5, 19.33,
]
const firstScriptMarks = [
  0.1, 0.48, 0.82, 1.36, 1.99, 2.4, 2.71, 2.92, 3.18, 3.46, 3.81, 4.24, 4.48, 4.92, 5.41, 5.91,
  6.22, 6.59, 6.95, 7.39, 7.84, 8.12, 8.26, 8.33, 9.64, 10.54, 10.88, 11.15, 11.84, 12.38, 13.62,
  14.43, 16.2, 17.99, 19.61,
]
const cometReturnMarks = [
  0.1, 0.5, 0.98, 1.65, 2.45, 2.8, 3.19, 3.71, 4.24, 4.88, 5.41, 5.94, 6.48, 6.71, 7.62, 8.44, 9.22,
  10.02, 10.86, 11.57, 12.22, 13.2, 13.53, 14.28, 14.94, 15.66, 16.1, 16.38, 17.02, 17.51, 18.35,
  19.18, 19.84,
]
const recordingMarks = [
  0.1, 5.84, 6.51, 9.5, 11.27, 13.35, 14.56, 14.84, 14.96, 15.04, 15.14, 15.23, 15.39, 15.58, 15.76,
  15.97, 16.23, 16.5, 16.82, 17.14, 17.42, 17.72, 18.06, 18.39, 18.86, 19.14, 19.78,
]
const screeningMarks = [
  0, 0.61, 1.54, 2.25, 3.48, 4.77, 5.2, 6.38, 7.62, 8.74, 9.91, 10.58, 11.76, 12.92, 13.62, 14.05,
  14.43, 14.89, 15.03, 15.44, 16.22, 17.22, 18.18, 19.42,
]
const interventionMarks = [
  0, 0.62, 1.5, 2.42, 3.14, 3.6, 4.29, 4.99, 5.8, 6.51, 7.58, 8.28, 8.89, 9.44, 10.28, 11.38, 12.22,
  12.81, 13.42, 14.02, 15.22, 16.25, 17.12, 17.82, 18.81, 19.7,
]
const projectionMarks = [
  0, 0.76, 1.88, 3.28, 5.42, 6.36, 7.6, 9.3, 10.83, 12.32, 13.94, 14.72, 15.65, 16.67, 17.78, 19.2,
]
const stillsBySegment = new Map([
  [
    '--founding',
    {
      marks: [0.1, 3.7, 7.1, 10.8, 15.9, 18.6, 23.8, 27.1, 31.7, 37.5, 41.45, 44.8, 48.8],
      folder: 'meteor-city-poids-du-choix-reperage',
    },
  ],
  [
    '--leadership',
    {
      marks: [0.25, 4.8, 8.9, 12.3, 17.2, 23.5, 29.65, 33.25, 39.05, 44.2, 49.7],
      folder: 'meteor-city-premier-chef-reperage',
    },
  ],
  [
    '--troupe-decision',
    {
      marks: [0.2, 2.8, 8.6, 11.1, 15.65, 19.7, 23.7, 28.62, 31.32, 36.88, 42.3, 48.8],
      folder: 'meteor-city-choix-de-la-troupe-reperage',
    },
  ],
  [
    '--three-years',
    {
      marks: [
        0.6, 3.2, 5.2, 7.8, 9.55, 11.6, 13.95, 16.6, 19.56, 23.8, 27.1, 31.1, 34.8, 36.3, 39.6,
        43.1, 49.6,
      ],
      folder: 'meteor-city-trois-ans-reperage',
    },
  ],
  [
    '--vigil',
    {
      marks: [
        0.6, 3.2, 6.7, 9.2, 12.5, 15.9, 18.7, 22.8, 26.4, 28.6, 29.8, 33.6, 38.2, 41.3, 44.6, 49.3,
      ],
      folder: 'meteor-city-veillee-salassa-reperage',
    },
  ],
  [
    '--discovery',
    {
      marks: [
        0.6, 2.3, 3.9, 4.5, 5.3, 7.6, 10.1, 12.4, 15.3, 20.4, 22.9, 26.0, 29.5, 34.8, 39.4, 43.0,
        46.2, 49.0,
      ],
      folder: 'meteor-city-decouverte-reperage',
    },
  ],
  [
    '--forest-search',
    {
      marks: [
        0.7, 3.5, 6.7, 9.55, 12.2, 16, 19.3, 21.4, 24.05, 26.9, 29.7, 31.7, 33.6, 35.5, 38.7, 42.2,
        45.4, 49.1,
      ],
      folder: 'meteor-city-foret-sous-la-pluie-reperage',
    },
  ],
  [
    '--search-call',
    {
      marks: [
        0.4, 2.8, 4.7, 7.4, 10.1, 14.4, 18.8, 22.9, 27.1, 31.5, 34.8, 37.2, 40.6, 45, 47, 48.6,
        49.6,
      ],
      folder: 'meteor-city-appel-recherches-reperage',
    },
  ],
  [
    '--salassa-absence',
    {
      marks: [
        0.7, 2.8, 4.9, 7.8, 11.1, 13.2, 16.4, 20.8, 23.7, 26.0, 28.1, 31.3, 34.8, 39.3, 42.6, 45.1,
        48.5,
      ],
      folder: 'meteor-city-absence-salassa-reperage',
    },
  ],
  [
    '--troupe-dream',
    {
      marks: [
        0.7, 1.8, 4.7, 6.7, 9.6, 12.9, 16.9, 19.8, 23.7, 25.9, 30.2, 34.7, 36.3, 38.0, 41.1, 44.6,
        47.35, 49.5,
      ],
      folder: 'meteor-city-reve-troupe-reperage',
    },
  ],
  [
    '--troupe-beginnings',
    {
      marks: [
        0.8, 2.8, 5.3, 7.4, 8.7, 10.2, 12.1, 14.4, 16.8, 19.5, 23.9, 27.1, 30.6, 34.6, 38.8, 41.1,
        44.6, 47.15, 49.4,
      ],
      folder: 'meteor-city-debuts-troupe-reperage',
    },
  ],
  [
    '--after-screening',
    {
      marks: [
        1.4, 4.7, 7.8, 10.1, 12.35, 15.92, 18.75, 22.95, 25.9, 29.8, 33.25, 35.05, 39.05, 42.8,
        44.8, 47.15, 49.25,
      ],
      folder: 'meteor-city-apres-projection-reperage',
    },
  ],
  [
    '--mission-finale',
    {
      marks: [0.7, 2.45, 4.95, 7.3, 8.86, 10.1, 11.6, 12.9, 14.7, 17.45, 19.55],
      folder: 'meteor-city-victoire-reperage',
    },
  ],
  [
    '--mission-live',
    {
      marks: [0.65, 1.65, 2.67, 3.64, 4.65, 7.3, 10.1, 13.45, 15.6, 17.72, 19.62],
      folder: 'meteor-city-mission-en-direct-reperage',
    },
  ],
  [
    '--mission-resumption',
    {
      marks: [0.7, 1.8, 3.4, 5.2, 6.7, 8.3, 9.8, 11.6, 13.9, 15.4, 17.2, 19.3],
      folder: 'meteor-city-reprise-mission-reperage',
    },
  ],
  [
    '--live-dub-start',
    { marks: liveDubMarks, folder: 'meteor-city-kuroro-prend-le-micro-v2-reperage' },
  ],
  [
    '--projection-breakdown',
    { marks: breakdownMarks, folder: 'meteor-city-panne-projection-reperage' },
  ],
  [
    '--projector-start',
    { marks: projectionMarks, folder: 'meteor-city-allumage-du-projecteur-reperage' },
  ],
  [
    '--salassa-intervenes',
    { marks: interventionMarks, folder: 'meteor-city-salassa-prend-la-main-v2-reperage' },
  ],
  ['--screening-day', { marks: screeningMarks, folder: 'meteor-city-jour-projection-reperage' }],
  [
    '--before-recording',
    { marks: recordingMarks, folder: 'meteor-city-avant-enregistrement-v2-reperage' },
  ],
  ['--comet-return', { marks: cometReturnMarks, folder: 'meteor-city-retour-comete-v2-reperage' }],
  [
    '--first-script',
    { marks: firstScriptMarks, folder: 'meteor-city-premier-scenario-v2-reperage' },
  ],
  [
    '--sunday-invitation',
    { marks: invitationMarks, folder: 'meteor-city-rendez-vous-dimanche-v2-reperage' },
  ],
  ['--clean-rangers', { marks: rangerMarks, folder: 'meteor-city-clean-rangers-v2-reperage' }],
  ['--first-playback', { marks: playbackMarks, folder: 'meteor-city-premiere-lecture-reperage' }],
  ['--meteor-oath', { marks: oathMarks, folder: 'meteor-city-serment-v2-reperage' }],
  ['--rizole', { marks: rizoleMarks, folder: 'meteor-city-rizole-reperage' }],
  ['--second-tape', { marks: secondTapeMarks, folder: 'meteor-city-seconde-cassette-v2-reperage' }],
  ['--bike-arrival', { marks: bikeMarks, folder: 'meteor-city-moto-v3-reperage' }],
  ['--confrontation', { marks: confrontationMarks, folder: 'meteor-city-face-a-face-v5-reperage' }],
  ['--continuation', { marks: continuationMarks, folder: 'meteor-city-uvo-v5-reperage' }],
])
export function stillPlan(segment, flashback) {
  if (segment) return stillsBySegment.get(segment[2])
  if (flashback) return { marks: openingMarks, folder: 'meteor-city-survol-reperage' }
  return { marks: shipMarks, folder: 'ouverture-395-reperage' }
}
