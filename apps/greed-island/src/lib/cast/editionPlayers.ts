import type { EditionLook } from './editionLookTypes'

const wiki = 'https://hunterxhunter.fandom.com/wiki/'

/** Geometry follows the recurring silhouette. Edition overrides are panel- or screen-attested. */
export const playerLooks = {
  'tsezguerra-tsezugera': {
    source: `${wiki}Tsezguerra#Appearance`,
    iris: [0x45413c, 0x59748f, 0x77583e],
    common: {
      build: 'slim', height: 1.1, shoulders: 1.19, face: 'narrow', expression: 'severe',
      faceFeatures: { eyes: 'narrow', cheek: 0.163, jaw: 0.08, chin: 0.25, brow: 2, nose: 1.12 },
      hairStyle: 'slicked-back', hair: 0x262421, skin: 0xbe947a, clothing: 'uniform',
      jacket: 0x434b38, trousers: 0x3c4534, shirt: 0x373c32, accent: 0x6c7159,
      signatures: ['beard-full', 'moustache'],
      proportions: { hips: 0.91, torso: 1.05, limbs: 1.05, posture: 'upright' },
    },
    notes: [
      'Visage long et maigre, pommettes marquées et barbe qui suit la mâchoire.',
      'Combinaison de type aviateur et yeux bleus.',
      'Combinaison de type aviateur et yeux bruns.',
    ],
  },
  barry: {
    source: `${wiki}Barry#Appearance`,
    iris: [0x302a26, 0x242124, 0x74563a],
    common: {
      build: 'broad', height: 1.02, shoulders: 1.13, face: 'square',
      faceFeatures: { eyes: 'round', cheek: 0.164, jaw: 0.127, chin: 0.227 },
      hairStyle: 'spiked', hair: 0xb9a997, skin: 0xc99575, clothing: 'uniform',
      jacket: 0x585e48, trousers: 0x414838, shirt: 0x585342, accent: 0x747a62,
      proportions: { torso: 1.025, hips: 0.94 },
    },
    ova: { hair: 0x76513d },
    anime: { hair: 0xe7e2d9 },
    notes: [
      'Visage jeune, menton fendu, taches de rousseur et casquette tournée de côté.',
      'Cheveux châtains et yeux noirs.',
      'Cheveux blancs et yeux bruns.',
    ],
  },
  kess: {
    source: `${wiki}Kess#Appearance`,
    common: {
      build: 'average', height: 1.11, shoulders: 1.06, face: 'narrow',
      faceFeatures: { eyes: 'narrow', jaw: 0.087, nose: 1.66, brow: 1.32 },
      hairStyle: 'curly', hair: 0x795b43, skin: 0xc19678, clothing: 'uniform',
      jacket: 0x626955, trousers: 0x525844, shirt: 0x4d5141,
      signatures: ['mutton-chops'], proportions: { limbs: 1.06, hips: 0.93 },
    },
  },
  bopobo: {
    source: `${wiki}Bopobo#Appearance`,
    common: {
      build: 'broad', height: 1.2, shoulders: 1.42, face: 'round', expression: 'hostile',
      faceFeatures: { eyes: 'heavy', cheek: 0.201, jaw: 0.157, neck: 0.109, mouth: 0.132 },
      hairStyle: 'shaved', hair: 0x251d1b, skin: 0xbe8d73, clothing: 'combat',
      jacket: 0xe3dcd1, shirt: 0xe3dcd1, trousers: 0x3c3942, accent: 0x251f29,
      proportions: { torso: 1.09, hips: 1.32, shoulderSlope: 0.12 },
    },
  },
  nickes: {
    source: `${wiki}Nickes#Appearance`,
    iris: [0x433e3c, 0x74757b, 0x6d503c],
    common: {
      build: 'average', height: 1.07, shoulders: 1.04, face: 'square',
      faceFeatures: { cheek: 0.153, jaw: 0.127, chin: 0.231 },
      hairStyle: 'wild', hair: 0x64534f, skin: 0xcda58a,
      clothing: 'civilian', jacket: 0x55474a, shirt: 0x746966, trousers: 0x4a4741,
    },
    ova: { hair: 0x727176 },
    anime: { hair: 0x633440 },
    notes: [
      'Chevelure indisciplinée, mâchoire marquée et veste sur un col zippé.',
      'Cheveux et yeux gris.',
      'Cheveux bordeaux et yeux bruns.',
    ],
  },
  puhat: {
    source: `${wiki}Puhat#Appearance`,
    iris: [0x4c4940, 0x628060, 0x6b8560],
    common: {
      build: 'average', height: 0.91, shoulders: 0.96, face: 'square', expression: 'tired',
      faceFeatures: { eyes: 'heavy', cheek: 0.175, jaw: 0.126, chin: 0.268, mouth: 0.124 },
      hairStyle: 'slicked-back', hair: 0x9a704a, skin: 0xd7ae8d, clothing: 'suit',
      jacket: 0x503b51, trousers: 0x503b51, shirt: 0xd7ae8d, accent: 0xdbd1ce,
      proportions: { posture: 'stooped', limbs: 0.95 },
    },
    ova: { hair: 0xb87e4c, jacket: 0x292831, trousers: 0x292831, accent: 0xd4859c },
    anime: { hair: 0xb49763, jacket: 0x775785, trousers: 0x775785, accent: 0xe8e5e3 },
    notes: [
      'Tête large, menton saillant et posture voûtée dans un complet porté à même la peau.',
      'Complet sombre à revers roses.',
      'Complet violet à revers blancs.',
    ],
  },
  asta: {
    source: `${wiki}Asta#Appearance`,
    iris: [0x45413d, 0x5d7c96, 0x5d8868],
    common: {
      build: 'average', height: 1, shoulders: 1, face: 'round', expression: 'severe',
      faceFeatures: { eyes: 'narrow', cheek: 0.158, jaw: 0.083 },
      hairStyle: 'short', hair: 0xb47c55, skin: 0xcf9d7e, clothing: 'combat',
      jacket: 0x554b61, shirt: 0x554b61, trousers: 0xa39e9a, accent: 0x47372d,
      proportions: { hips: 1.07, torso: 1.025 },
    },
    manga: { hair: 0xc3b2a1, jacket: 0x413b44, shirt: 0x413b44, trousers: 0xadaba3 },
    ova: { hair: 0x7d5240, jacket: 0xa34245, shirt: 0xa34245 },
    anime: { hair: 0xd4824e, jacket: 0x315c87, shirt: 0x315c87 },
    notes: [
      'Cheveux courts et clairs, haut sombre, pantalon clair et petites ouvertures des yeux.',
      'Cheveux bruns, yeux bleus et haut rouge. Le flashback emploie une autre teinte de cheveux.',
      'Cheveux orange, yeux verts et haut bleu.',
    ],
  },
  kazsule: {
    source: `${wiki}Kazsule#Appearance`,
    common: {
      build: 'broad', height: 1.12, shoulders: 1.22, face: 'square',
      faceFeatures: { eyes: 'narrow', jaw: 0.138, chin: 0.248, brow: 1.42 },
      hairStyle: 'short', hair: 0x252120, skin: 0xbc8e6e, clothing: 'combat',
      jacket: 0x9c6e43, shirt: 0xa57a4e, trousers: 0x63544c, accent: 0x79614b,
      signatures: ['fur-collar'], proportions: { hips: 1.02, posture: 'upright' },
    },
  },
  amana: {
    source: `${wiki}Amana#Appearance`,
    common: {
      build: 'slim', height: 0.98, shoulders: 0.89, face: 'narrow',
      faceFeatures: { eyes: 'almond', jaw: 0.065, chin: 0.212 },
      hairStyle: 'long', hair: 0x3b3339, skin: 0xd8af92, clothing: 'gown',
      jacket: 0x9e879a, shirt: 0x9e879a, trousers: 0x827588, accent: 0xb19ca5,
      proportions: { shoulderSlope: 0.04, hips: 0.93 },
    },
    ova: { hair: 0x674f43, jacket: 0xbc7e91, shirt: 0xbc7e91, trousers: 0xa76b83 },
    anime: { hair: 0x333e65, jacket: 0x83aabd, shirt: 0x83aabd, trousers: 0x7297aa },
    notes: [
      'Robe longue sans manches et mèche oblique devant l’œil gauche.',
      'Cheveux bruns et robe rose, mauve dans un flashback.',
      'Cheveux bleu sombre et robe bleu ciel.',
    ],
  },
  assam: {
    source: `${wiki}Assam#Appearance`,
    common: {
      face: 'square', faceFeatures: { eyes: 'narrow', jaw: 0.112, nose: 0.82, brow: 0.8 },
      hairStyle: 'pompadour', hair: 0x816746, skin: 0xc7a183, clothing: 'civilian',
      jacket: 0x8c8390, shirt: 0x8c8390,
    },
    ova: { jacket: 0x838388, shirt: 0x838388 },
    anime: { jacket: 0x9c87af, shirt: 0x9c87af },
    notes: [
      'Yeux plissés, nez légèrement retroussé et cheveux en relief sur le dessus.',
      'Chemise gris cendré.',
      'Chemise lavande.',
    ],
  },
  nomdieu: {
    source: `${wiki}Nomdieu#Appearance`,
    common: {
      build: 'broad', height: 0.98, shoulders: 1.13, face: 'round',
      faceFeatures: { cheek: 0.184, jaw: 0.115, nose: 1.18, neck: 0.082 },
      hairStyle: 'wild', hair: 0x53463f, skin: 0xc39b78, clothing: 'civilian',
      proportions: { torso: 1.075, hips: 1.21 },
    },
    ova: { hair: 0x725742 },
    anime: { hair: 0x5c4c73 },
    notes: [
      'Visage plein, nez camus, cheveux courts et épais, chemise à fines rayures.',
      'Chevelure brune.',
      'Chevelure violette.',
    ],
  },
  latarza: {
    source: `${wiki}Latarza#Appearance`,
    common: {
      build: 'broad', shoulders: 1.15, face: 'square',
      faceFeatures: { eyes: 'narrow', cheek: 0.158, jaw: 0.123 },
      hairStyle: 'drills', hair: 0x553b43, skin: 0xa97859, clothing: 'combat',
      jacket: 0xaa8c40, shirt: 0xaa8c40, trousers: 0x484749,
      signatures: ['tattooed-arms'], proportions: { hips: 1.02, torso: 1.025 },
    },
    ova: { hair: 0x664a37 },
    anime: { hair: 0x625080, jacket: 0xd0a33c, shirt: 0xd0a33c },
    notes: [
      'Mèches épaisses relevées, casque audio et tatouages aux bras.',
      'Mèches brunes.',
      'Mèches violettes et débardeur jaune.',
    ],
  },
  doster: {
    source: `${wiki}Doster#Appearance`,
    common: {
      build: 'broad', height: 1.12, shoulders: 1.2, face: 'square', expression: 'severe',
      hairStyle: 'short', hair: 0x2b292a, skin: 0xb58561, clothing: 'combat',
      jacket: 0x793635, shirt: 0x793635, trousers: 0x6c5043, accent: 0xbb9949,
      proportions: { hips: 0.95, limbs: 1.03 },
    },
    anime: { hair: 0x3d5945 },
    notes: [
      'Grand joueur musclé au bandeau large, marques sous les yeux et au front.',
      'Cheveux noirs et gilet sombre à accents dorés.',
      'Cheveux vert forêt, bandeau or et gilet rouge et jaune.',
    ],
  },
  'gashta-bellam': {
    source: `${wiki}Gashta_Bellam#Appearance`,
    common: {
      build: 'slim', height: 1.14, shoulders: 1.06, face: 'narrow',
      hairStyle: 'afro', hair: 0x342c28, skin: 0x9c684e, clothing: 'civilian',
      proportions: { limbs: 1.1, hips: 0.91, shoulderSlope: 0.04 },
    },
  },
  'zetsk-bellam': {
    source: `${wiki}Zetsk_Bellam#Appearance`,
    common: {
      build: 'broad', height: 1.16, shoulders: 1.34, face: 'square', expression: 'hostile',
      faceFeatures: { eyes: 'heavy', brow: 1.65, cheek: 0.181, jaw: 0.145, neck: 0.099 },
      hairStyle: 'wild', hair: 0x3a2f2c, clothing: 'combat',
      signatures: ['frills'], proportions: { torso: 1.08, hips: 1.12 },
    },
  },
  jispa: {
    source: `${wiki}Jispa#Appearance`,
    common: {
      face: 'square', faceFeatures: { brow: 0.79, jaw: 0.123, cheek: 0.152 },
      hairStyle: 'spiked', hair: 0xd4c19b, skin: 0xcb9d81, clothing: 'combat',
      jacket: 0x313136, shirt: 0x313136, trousers: 0x747579,
    },
  },
  'isaac-de-l-alliance-de-nickes': {
    source: `${wiki}Isaac#Appearance`,
    common: {
      build: 'slim', face: 'narrow', faceFeatures: { jaw: 0.078, nose: 1.25, brow: 0.73 },
      hairStyle: 'swept', hair: 0x4a3730, clothing: 'civilian', signatures: ['moustache'],
    },
  },
  contarch: {
    source: `${wiki}Contarch#Appearance`,
    common: {
      face: 'narrow', faceFeatures: { cheek: 0.172, jaw: 0.076 },
      hairStyle: 'afro', hair: 0x302722, skin: 0x9d694d, clothing: 'civilian',
      jacket: 0xc6b18c, shirt: 0x494650, signatures: ['moustache'],
    },
  },
  cuzco: {
    source: `${wiki}Cuzco#Appearance`,
    common: {
      build: 'slim', shoulders: 0.93, face: 'narrow', expression: 'tired',
      faceFeatures: { eyes: 'heavy', cheek: 0.143, jaw: 0.058, chin: 0.246 },
      hairStyle: 'long', hair: 0x4e3e38, clothing: 'civilian',
      proportions: { hips: 0.87, posture: 'stooped' },
    },
  },
  arka: {
    source: `${wiki}Arka#Appearance`,
    common: {
      build: 'slim', shoulders: 0.93, face: 'narrow', expression: 'anxious',
      faceFeatures: { cheek: 0.163, jaw: 0.062, chin: 0.251, mouth: 0.095 },
      clothing: 'civilian', jacket: 0x81a075, shirt: 0xe4ddca,
    },
  },
  degiro: {
    source: `${wiki}Degiro#Appearance`,
    common: {
      build: 'broad', shoulders: 1.16, face: 'round',
      faceFeatures: { cheek: 0.185, jaw: 0.121, neck: 0.092 },
      hairStyle: 'slicked-back', hair: 0x6a4e3e, clothing: 'civilian',
      proportions: { hips: 1.16, torso: 1.04 },
    },
  },
  manheim: {
    source: `${wiki}Manheim#Appearance`,
    common: {
      build: 'broad', shoulders: 1.13, face: 'round',
      faceFeatures: { eyes: 'narrow', cheek: 0.178, jaw: 0.114, brow: 1.35 },
      hairStyle: 'short', clothing: 'civilian', signatures: ['goatee'],
      proportions: { torso: 1.055, hips: 1.17 },
    },
  },
  montreux: {
    source: `${wiki}Montreux#Appearance`,
    iris: [0x443b32, 0x374b69, 0x76513b],
    common: {
      build: 'broad', shoulders: 1.12, face: 'square',
      faceFeatures: { jaw: 0.137, nose: 0.76, brow: 1.22 },
      hairStyle: 'spiked', hair: 0xcaa569, skin: 0xaa7657, clothing: 'combat',
      proportions: { hips: 0.98 },
    },
    notes: [
      'Crête blonde en V, côtés rasés et mâchoire carrée.',
      'Yeux bleu foncé.',
      'Yeux bruns.',
    ],
  },
  motaricke: {
    source: `${wiki}Motaricke#Appearance`,
    common: {
      build: 'slim', shoulders: 0.94, face: 'narrow', expression: 'anxious',
      faceFeatures: { eyes: 'round', cheek: 0.146, jaw: 0.076 },
      hairStyle: 'short', hair: 0x262525, skin: 0xca9e86, clothing: 'civilian',
      jacket: 0x783c50, shirt: 0xdcdbca, trousers: 0xa29775,
      proportions: { posture: 'stooped', hips: 0.93 },
    },
  },
  yabibi: {
    source: `${wiki}Yabibi#Appearance`,
    common: {
      build: 'slim', height: 0.98, shoulders: 0.93, face: 'narrow', expression: 'tired',
      faceFeatures: { eyes: 'heavy', cheek: 0.169, jaw: 0.068, neck: 0.046 },
      hairStyle: 'bald-crown', hair: 0x6a6058, clothing: 'civilian',
      jacket: 0x79736b, trousers: 0x79736b, proportions: { posture: 'stooped' },
    },
  },
  hanse: {
    source: `${wiki}Hanse#Appearance`,
    common: {
      face: 'square', faceFeatures: { nose: 1.55, brow: 1.5, cheek: 0.162 },
      hairStyle: 'short', hair: 0x2c2524, skin: 0x926048, clothing: 'combat',
    },
  },
  'wong-li': {
    source: `${wiki}Wong_Li#Appearance`,
    common: {
      build: 'slim', face: 'narrow', hairStyle: 'wild', clothing: 'combat',
      faceFeatures: { eyes: 'narrow', nose: 0.85, brow: 0.71, jaw: 0.067 },
      proportions: { hips: 0.92 },
    },
  },
  zeho: {
    source: `${wiki}Zeho#Appearance`,
    common: {
      build: 'broad', height: 1.1, shoulders: 1.26, face: 'square',
      faceFeatures: { eyes: 'narrow', cheek: 0.177, jaw: 0.137, mouth: 0.115, neck: 0.085 },
      hairStyle: 'shaved', clothing: 'combat', jacket: 0xe2ddd1, shirt: 0xe2ddd1,
      trousers: 0x45454a, signatures: ['lips-full'],
    },
  },
  'nick-cue': {
    source: `${wiki}Nick_Cue#Appearance`,
    iris: [0x473e35, 0x5a7898, 0x777d81],
    common: {
      build: 'average', height: 1.08, face: 'narrow',
      faceFeatures: { nose: 1.43, brow: 1.45, cheek: 0.156 },
      hairStyle: 'swept', clothing: 'combat',
    },
  },
  souheil: {
    source: `${wiki}Souheil#Appearance`,
    common: {
      build: 'slim', height: 1.04, shoulders: 0.94, face: 'narrow',
      hairStyle: 'ponytail', clothing: 'combat', proportions: { torso: 1.04, hips: 0.92 },
    },
  },
  kosofftro: {
    source: `${wiki}Kosofftro#Appearance`,
    common: {
      face: 'narrow', faceFeatures: { mouth: 0.119, chin: 0.241 },
      clothing: 'civilian', signatures: ['katana'],
    },
  },
  'sakisuke-njiji': {
    source: `${wiki}Sakisuke_Njiji#Appearance`,
    iris: [0x463c33, 0x5c7897, 0x765840],
    common: {
      face: 'round', faceFeatures: { eyes: 'narrow', nose: 0.76, cheek: 0.161 },
      hairStyle: 'long', clothing: 'combat', signatures: ['fur-collar'],
    },
  },
  mikli: {
    source: `${wiki}Mikli#Appearance`,
    common: {
      build: 'broad', face: 'round',
      faceFeatures: { eyes: 'heavy', cheek: 0.19, jaw: 0.105, nose: 0.8, brow: 0.74 },
      clothing: 'civilian', proportions: { hips: 1.23, torso: 1.085 },
    },
  },
  pongo: {
    source: `${wiki}Pongo#Appearance`,
    common: {
      build: 'broad', shoulders: 1.14, face: 'round', hairStyle: 'short',
      clothing: 'civilian', proportions: { hips: 1.19, torso: 1.05 },
    },
  },
  soffman: {
    source: `${wiki}Soffman#Appearance`,
    common: {
      face: 'narrow', hairStyle: 'slicked-back', hair: 0xbbaa8f, clothing: 'civilian',
      proportions: { hips: 1.075 },
    },
  },
  vice: {
    source: `${wiki}Vice#Appearance`,
    common: {
      face: 'narrow', hairStyle: 'curly', hair: 0xc7af88, clothing: 'civilian',
    },
  },
  'wong-ho': {
    source: `${wiki}Wong_Ho#Appearance`,
    common: {
      build: 'broad', height: 0.92, shoulders: 1.09, face: 'round',
      faceFeatures: { brow: 1.52, cheek: 0.175, jaw: 0.12 },
      hairStyle: 'short', hair: 0x2b2726, clothing: 'civilian',
      jacket: 0x79573f, shirt: 0xdcd6c8, trousers: 0x302c30,
      proportions: { hips: 1.12 },
    },
  },
  'richard-hackett': {
    source: `${wiki}Richard_Hackett#Appearance`,
    common: {
      face: 'narrow', expression: 'anxious', faceFeatures: { nose: 1.31, brow: 0.74 },
      hairStyle: 'short', clothing: 'civilian', shirt: 0xe1ddcf,
    },
  },
  zenju: {
    source: `${wiki}Zenju#Appearance`,
    common: {
      face: 'round', hairStyle: 'shaved', clothing: 'ritual',
      proportions: { posture: 'upright' },
    },
  },
  jeet: {
    source: `${wiki}Jeet#Appearance`,
    common: {
      build: 'broad', height: 1.11, shoulders: 1.2, face: 'square',
      hairStyle: 'spiked', hair: 0x2b2726, clothing: 'combat',
    },
  },
} satisfies Record<string, EditionLook>
