import type { Expansion } from './urbanPlans'

export const boulevardDistricts: Expansion[] = [
  {
    town: '12', from: 3, name: 'Faubourg des châtaigniers',
    shift: [83.8, -65], span: [13, 11],
    rooms: ['Halle des châtaigniers', 'Café du boulevard'],
    style: {
      walls: ['#d1b798', '#be895d', '#d2c4ac'],
      roofs: ['#714539', '#6b6251'],
      roof: 'gable', paving: '#b7a08a',
    },
    boulevard: { halfWidth: 3.2, link: 2 },
  },
  {
    town: '12', from: 4, name: 'Belvédère du levant',
    shift: [115.8, -65], span: [13, 11],
    rooms: ['Auberge du belvédère', 'Maison des voyageurs du levant'],
    style: {
      walls: ['#dec6a2', '#bca99a', '#b38362'],
      roofs: ['#6c5964', '#85694a'],
      roof: 'hip', paving: '#b3a493',
    },
    boulevard: { halfWidth: 3.2 },
  },
  {
    town: '12', from: 4, name: 'Jardins du levant',
    shift: [94.8, -82], span: [14, 7.5],
    rooms: [],
    style: {
      walls: ['#ccbe9e'], roofs: ['#52605f'],
      roof: 'gable', paving: '#b3aa8c',
    },
    boulevard: { halfWidth: 3.2, park: true, link: 5 },
  },
  {
    town: '18', from: 3, name: 'Faubourg des alambics',
    shift: [64.4, -30], span: [13, 11.25],
    rooms: ['Halle des alambics', 'Salon des distillateurs'],
    style: {
      walls: ['#d4b8ac', '#e3b892', '#a8beb3'],
      roofs: ['#5b7467', '#854b55'],
      roof: 'dome', paving: '#b6a49c',
    },
    boulevard: { halfWidth: 3.25 },
  },
  {
    town: '18', from: 4, name: 'Promenade des tilleuls',
    shift: [94.4, -40.6], span: [13, 8],
    rooms: [],
    style: {
      walls: ['#c0c6b8'], roofs: ['#587067'],
      roof: 'dome', paving: '#aeb6a6',
    },
    boulevard: { halfWidth: 3.25, park: true },
  },
  {
    town: '18', from: 5, name: 'Quartier des observatoires',
    shift: [94.4, -60.1], span: [13, 11.5],
    rooms: ['Galerie des astres', 'Maison du méridien'],
    style: {
      walls: ['#c7bacf', '#dfcba7', '#aebfc2'],
      roofs: ['#51597e', '#6c5084'],
      roof: 'dome', paving: '#a9a2bb',
    },
    boulevard: { halfWidth: 3.25 },
  },
  {
    town: '18', from: 6, name: 'Cours des verriers',
    shift: [63.4, -60.1], span: [13, 11.5],
    rooms: ['Atelier des verriers', 'Salon des vitraux'],
    style: {
      walls: ['#c7d4cb', '#e1d3ac', '#b1c6c6'],
      roofs: ['#577b7f', '#556b9a'],
      roof: 'terrace', paving: '#aab8ad',
    },
    boulevard: { halfWidth: 3.25, link: 4 },
  },
]
