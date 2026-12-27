import type { Group } from 'three'

type Point = readonly [number, number, number]
export interface Shot {
  label: string
  from: Point
  target: Point
  fieldOfView?: number
}
interface Location {
  id: string
  label: string
  pages: string
  evidence: 'shown' | 'mentioned'
  light: 'exterior' | 'interior' | 'forest' | 'dusk' | 'mist'
  load: () => Promise<Group>
  shots: readonly Shot[]
}

export const LOCATIONS: readonly Location[] = [
  {
    id: 'decharge',
    label: 'Grande décharge',
    pages: '395, p. 96–101 et 107 · 396, p. 127 · 397, p. 133',
    evidence: 'shown',
    light: 'exterior',
    load: async () => (await import('./dump')).buildDump(),
    shots: [
      { label: 'Panorama des monticules', from: [19, 18, 23], target: [0, 2, -11] },
      { label: 'Piste de la moto', from: [1.4, 1.3, 14], target: [0, 0.8, -10] },
      { label: 'Tas d’Uvô', from: [0.2, 1.55, 3.8], target: [-9.6, 6.1, -2.7] },
    ],
  },
  {
    id: 'eglise',
    label: 'Église du père Rizole',
    pages: '395, p. 101–104 · 396, p. 109–111 · 397, p. 129 et 140–141',
    evidence: 'shown',
    light: 'exterior',
    load: async () => (await import('./church')).buildChurch(),
    shots: [
      { label: 'Dôme et flèches', from: [18, 12, 25], target: [0, 6, 0] },
      { label: 'Portail', from: [0, 1.65, 11.8], target: [0, 2.4, 8.85] },
      { label: 'Nef de la veillée', from: [0, 1.85, 7.2], target: [0, 2.25, -6.8] },
      { label: 'Salle du conseil', from: [7.45, 1.65, 5.05], target: [6.68, 1.0, 2.82] },
    ],
  },
  {
    id: 'audiovisuel',
    label: 'Salle audiovisuelle',
    pages: '395, p. 103–107',
    evidence: 'shown',
    light: 'interior',
    load: async () => (await import('./avRoom')).buildAvRoom(),
    shots: [
      { label: 'Entrée de la salle', from: [-2.03, 1.36, 2.79], target: [-0.65, 1.17, 0.2] },
      { label: 'Téléviseur et VHS', from: [-0.27, 1.34, 0.82], target: [2.18, 1.16, -0.49] },
      { label: 'Profil de l’enregistrement', from: [-0.15, 1.46, 2.89], target: [0.2, 1.1, -0.25] },
    ],
  },
  {
    id: 'auditorium',
    label: 'Auditorium',
    pages: '396, p. 111–121 et 124 · 397, p. 129–132',
    evidence: 'shown',
    light: 'interior',
    load: async () => (await import('./auditorium')).buildAuditorium(),
    shots: [
      {
        label: 'Gradins vers l’écran',
        from: [0, 4.45, 13.85],
        target: [0, 3, -11.2],
        fieldOfView: 40,
      },
      {
        label: 'Scène vers le public',
        from: [0, 2.48, -10.45],
        target: [0, 2.57, 8.2],
        fieldOfView: 48,
      },
      {
        label: 'Micro depuis le premier rang',
        from: [3.7, 1.77, -5.45],
        target: [-2.87, 2.22, -9.58],
        fieldOfView: 31,
      },
      { label: 'Régie', from: [3.15, 4.65, 12.6], target: [0.68, 4.14, 13.55], fieldOfView: 37 },
    ],
  },
  {
    id: 'abords',
    label: 'Abords de l’église',
    pages: '395, p. 106 · 396, p. 121–124',
    evidence: 'shown',
    light: 'exterior',
    load: async () => (await import('./churchApproach')).buildChurchApproach(),
    shots: [
      {
        label: 'Entrée et parvis',
        from: [6.9, 3.8, 13.4],
        target: [0, 5.25, -8.6],
        fieldOfView: 45,
      },
      {
        label: 'Accueil des enfants',
        from: [-0.4, 1.65, 0.1],
        target: [-1.45, 1.1, 2.75],
        fieldOfView: 44,
      },
      {
        label: 'Rencontre avec Uvô',
        from: [-3.12, 1.48, -5.65],
        target: [0.42, 1.18, 0.68],
        fieldOfView: 41,
      },
      {
        label: 'Chemin de Sheera et Paku',
        from: [13.7, 1.6, 7.3],
        target: [8.5, 1.18, 3.45],
        fieldOfView: 43,
      },
    ],
  },
  {
    id: 'cimetiere',
    label: 'Cimetière',
    pages: '395, p. 101–102 · 397, p. 142–145',
    evidence: 'shown',
    light: 'exterior',
    load: async () => (await import('./cemetery')).buildCemetery(),
    shots: [
      { label: 'Ensemble du cimetière', from: [12.4, 6.6, 13.2], target: [1.8, 1.3, -1.7] },
      {
        label: 'Tombe de Salassa',
        from: [-0.36, 1.38, 4.4],
        target: [2.7, 0.42, -0.55],
        fieldOfView: 35,
      },
      { label: 'Grand arbre', from: [0.2, 1.62, 1.8], target: [6.1, 3.8, -5.2] },
    ],
  },
  {
    id: 'repetition',
    label: 'Local de répétition',
    pages: '396, p. 124–127',
    evidence: 'shown',
    light: 'interior',
    load: async () => (await import('./rehearsal')).buildRehearsal(),
    shots: [
      {
        label: 'Ensemble du local',
        from: [1.05, 1.52, 4.27],
        target: [-0.2, 1.13, -3.3],
        fieldOfView: 53,
      },
      {
        label: 'Répétition de trois quarts',
        from: [4.1, 1.55, -2.36],
        target: [-3.4, 1.15, 0.6],
        fieldOfView: 44,
      },
      {
        label: 'Scripts au premier plan',
        from: [-3.61, 1.3, 3.8],
        target: [-2.58, 0.26, 1.8],
        fieldOfView: 37,
      },
    ],
  },
  {
    id: 'quartier',
    label: 'Rue du quartier et atelier de la nourrice',
    pages: '397, p. 129',
    evidence: 'shown',
    light: 'exterior',
    load: async () => (await import('./neighborhood')).buildNeighborhood(),
    shots: [
      {
        label: 'Rue des échoppes',
        from: [0.26, 1.66, 11.4],
        target: [-0.28, 1.54, -8.6],
        fieldOfView: 55,
      },
      {
        label: 'Étal de la nourrice',
        from: [1.32, 1.54, 2.4],
        target: [-3.61, 1.2, -0.46],
        fieldOfView: 47,
      },
      {
        label: 'Depuis l’étal',
        from: [-5.62, 1.51, -0.78],
        target: [-1.12, 1.28, 0.66],
        fieldOfView: 49,
      },
    ],
  },
  {
    id: 'foret',
    label: 'Forêt des recherches',
    pages: '396, p. 127 · 397, p. 133–139 et 142–146',
    evidence: 'shown',
    light: 'forest',
    load: async () => (await import('./searchForest')).buildSearchForest(),
    shots: [
      { label: 'Lisière', from: [0.2, 2.6, 20.2], target: [0.1, 2, 4], fieldOfView: 42 },
      {
        label: 'Replat sous la branche',
        from: [2.4, 1.66, -6.85],
        target: [-0.62, 2.1, -13.75],
        fieldOfView: 47,
      },
      {
        label: 'Rassemblement sur le chemin',
        from: [-0.12, 1.68, -34.3],
        target: [0.05, 1.68, -24.12],
        fieldOfView: 48,
      },
    ],
  },
  {
    id: 'decombres',
    label: 'Décombres de l’ellipse',
    pages: '397, p. 147',
    evidence: 'shown',
    light: 'dusk',
    load: async () => (await import('./ruins')).buildRuins(),
    shots: [
      { label: 'Rassemblement', from: [0.2, 1.65, 5.9], target: [0, 1.55, -4.65], fieldOfView: 43 },
      {
        label: 'Contrechamp de trois quarts',
        from: [4.1, 1.35, 3.8],
        target: [-0.8, 1.55, -4.75],
        fieldOfView: 45,
      },
      {
        label: 'Cadres et panneaux renversés',
        from: [-1.4, 2.38, -0.43],
        target: [0.52, 2.7, -7.16],
        fieldOfView: 50,
      },
    ],
  },
  {
    id: 'usine',
    label: 'Usine',
    pages: '397, p. 132',
    evidence: 'mentioned',
    light: 'exterior',
    load: async () => (await import('./mentionedLocations')).buildFactory(),
    shots: [
      { label: 'Cour de l’usine', from: [18, 9, 23], target: [0, 3.8, -3.3], fieldOfView: 42 },
      {
        label: 'Entrée de l’atelier',
        from: [-11.3, 1.66, 6.6],
        target: [-9.6, 1.35, -4.8],
        fieldOfView: 45,
      },
    ],
  },
  {
    id: 'vallee-brumeuse',
    label: 'Bois de la Vallée brumeuse',
    pages: '397, p. 141',
    evidence: 'mentioned',
    light: 'mist',
    load: async () => (await import('./mentionedLocations')).buildMistValley(),
    shots: [
      {
        label: 'Route et arrêt du bus',
        from: [-9, 3.8, 20.3],
        target: [-2.7, 1.4, 1.8],
        fieldOfView: 49,
      },
      {
        label: 'Départ du chemin',
        from: [-2.5, 1.68, 4.6],
        target: [12.4, 2.4, 1.2],
        fieldOfView: 45,
      },
    ],
  },
]
