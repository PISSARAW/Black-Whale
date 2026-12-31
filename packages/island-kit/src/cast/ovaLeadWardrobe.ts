import type { EditionLook } from './editionLookTypes'

const wiki = (path: string) => 'https://hunterxhunter.fandom.com/wiki/' + path
const file = (name: string) => wiki('File:' + name)
const chapter = (number: number) => wiki('Chapter_' + number)

const originalFlightSuit = {
  jacket: 0xb9aa9b,
  trousers: 0xab9e91,
  shirt: 0x7f443a,
  accent: 0x554340,
}
const modernFlightSuit = { jacket: 0x535744, trousers: 0x474b3e, shirt: 0x969185, accent: 0x66685a }
const teamOva = file('Bodomu.png')
const teamAnime = file('Tsezguerra%27s_group_%26_the_Bombers.png')

export const ovaLeadWardrobe: Record<string, EditionLook> = {
  'biscuit-krueger-bisky': {
    source:
      'https://archive.org/download/hunter-x-hunter-ova-greed-island-77/Hunter%20x%20Hunter%20-%20Ova%20Greed%20Island%20Final%20-%2092.mp4#t=186',
    common: {},
    ova: {
      hair: 0xb77840,
      jacket: 0x7d263b,
      trousers: 0xa55368,
      shirt: 0xe9cadb,
      accent: 0xe9cadb,
      signatures: [],
    },
    notes: [
      '',
      'Cape courte à col et volant blancs, corsage rose lacé de vert et surjupe rouge sur un jupon rose plissé. Gants et socquettes clairs, souliers à bride et queue haute nouée de vert.',
      '',
    ],
  },
  'tsezguerra-tsezugera': {
    source: wiki('Tsezguerra#Appearance'),
    sources: [
      chapter(160),
      file('Tsezguerra_fullbody_HXH_99_EP83.png'),
      file('Tsezguerra_2011.png'),
    ],
    common: {},
    ova: originalFlightSuit,
    anime: { ...modernFlightSuit, jacket: 0x393d30, shirt: 0x656457 },
    notes: [
      'Combinaison d’aviateur à poches de poitrine et col montant. Barbe suivant la mâchoire.',
      'Combinaison gris taupe, haut col côtelé brique, poches carrées à rabat et épaulettes.',
      'Combinaison vert olive très sombre et col montant gris. Fermeture au milieu du torse.',
    ],
  },
  barry: {
    source: wiki('Barry#Appearance'),
    sources: [chapter(160), teamOva, teamAnime],
    common: {},
    ova: originalFlightSuit,
    anime: modernFlightSuit,
    notes: [
      'Combinaison d’équipe et casquette tournée de côté.',
      'Tenue taupe à col brique hors du ring. Cheveux châtains et gants sombres pendant la boxe.',
      'Combinaison d’équipe olive et col gris. Cheveux clairs.',
    ],
  },
  kess: {
    source: wiki('Kess#Appearance'),
    sources: [chapter(172), file('Kess_EP88_1999.png'), file('HxH2011_EP72_Kess_Ability.png')],
    common: {},
    ova: { ...originalFlightSuit, hair: 0x8c704e },
    anime: { ...modernFlightSuit, hair: 0x89674d },
    notes: [
      'Tenue d’aviateur d’équipe, silhouette longue et pattes visibles.',
      'Combinaison gris taupe à col montant brique, cheveux courts brun clair.',
      'Uniforme olive, col côtelé gris et poches à rabat.',
    ],
  },
  rodriot: {
    source: wiki('Rodriot#Appearance'),
    sources: [chapter(160), file('Rodriot_HXH_99_EP84_002.png'), file('Rodriot_2011.png')],
    common: {},
    ova: { ...originalFlightSuit, hair: 0x252731 },
    anime: modernFlightSuit,
    notes: [
      'Bandana avant le match de Soufrabi, tenue militaire d’équipe.',
      'Cheveux noirs courts et combinaison taupe à col côtelé brique.',
      'Cheveux blonds en brosse, tenue olive et haut col côtelé gris.',
    ],
  },
  abengane: {
    source: wiki('Abengane/Image_Gallery'),
    sources: [chapter(147), file('Abengane_1999_Design.png'), file('Abengane2011.png')],
    common: {},
    ova: { jacket: 0x304732, trousers: 0x293d2d, shirt: 0x2d4435, accent: 0xdcc388 },
    anime: { jacket: 0x253856, trousers: 0x22334d, shirt: 0x253753, accent: 0xa2b4d2 },
    notes: [
      'Tunique longue à col haut avec fermeture et traverses sur la poitrine et le ventre.',
      'Ensemble vert sapin, bandes jaune pâle au milieu et en travers du torse, bordures aux épaules, poignets et chevilles.',
      'Ensemble bleu nuit, avec la même disposition des bandes tracée en bleu gris clair.',
    ],
  },
  razor: {
    source: wiki('Razor/Image_Gallery'),
    sources: [
      chapter(161),
      file('Razor_telling_Gon_about_Ging_HXH_99_EP86.png'),
      file('Razor_Ready_To_Hit_Ball.png'),
    ],
    common: {},
    ova: {
      skin: 0xb9825e,
      hair: 0x26202c,
      hairStyle: 'spiked',
      jacket: 0xeee9e5,
      shirt: 0xeee9e5,
      trousers: 0x29272b,
      accent: 0xb16e52,
      signatures: ['mutton-chops'],
    },
    anime: {
      hair: 0x483347,
      jacket: 0xe9e5dc,
      shirt: 0xe9e5dc,
      trousers: 0xb23839,
      accent: 0x777e47,
    },
    notes: [
      'T-shirt clair et ample aux épaules et short pendant le match.',
      'Maillot blanc à bordures orangées au col et aux manches. Short noir à zigzags clairs et losanges sur le côté.',
      'Maillot blanc, short rouge, baskets vertes et jaunes.',
    ],
  },
  eta: {
    source: wiki('Eta#Appearance'),
    sources: [chapter(127), file('Eeta.png'), wiki('Episode_60_(2011)')],
    common: {},
    ova: {
      hair: 0x764944,
      jacket: 0x81334f,
      shirt: 0x81334f,
      trousers: 0x612439,
      accent: 0x67263f,
    },
    anime: {
      hair: 0xd6d9e2,
      jacket: 0x191c25,
      shirt: 0x21222b,
      trousers: 0x272735,
      accent: 0xa3b7c8,
    },
    notes: [
      'Heaume à motifs d’yeux, haut sans manches à haut col.',
      'Cheveux châtains, casque ivoire à bord large et robe lie-de-vin sans manches ornée d’yeux jaunes et bleus.',
      'Cheveux argentés, yeux bleus et robe presque noire. Heaume gris à motifs sombres.',
    ],
  },
  elena: {
    source: wiki('Elena#Appearance'),
    sources: [
      chapter(146),
      'https://images.wikia.com/hunterxhunter/images/b/bc/Erena.png',
      file('Elena_EP65.png'),
    ],
    common: {},
    ova: {
      hair: 0x464d77,
      hairStyle: 'shaved',
      skin: 0xf2d0bd,
      jacket: 0x56377d,
      shirt: 0x56377d,
      trousers: 0x3f285e,
      accent: 0x3e254d,
    },
    anime: { hair: 0xe0dce3, jacket: 0x22232c, shirt: 0x22232c, accent: 0x8f9dad },
    iris: [0x424141, 0x7373a7, 0x9b6375],
    notes: [
      'Heaume à motifs, deux longues tresses, robe à encolure carrée.',
      'Épisode 92, validation des cartes. Robe violette à bretelles et manches détachées, ras-du-cou prune, couettes bleu ardoise et casque ivoire à motifs jaunes, bleus et rouges.',
      'Heaume gris et bleu sombre, couettes et tresses blanches, iris rose brun et robe noire.',
    ],
  },
  dwun: {
    source: wiki('Dwun/Image_Gallery'),
    sources: [chapter(184), file('Dwun.png'), file('Dwun_2011.png')],
    common: {},
    ova: {
      hair: 0x555147,
      jacket: 0xc3c3b6,
      shirt: 0xd7d8cd,
      trousers: 0x515244,
      accent: 0x89887b,
    },
    anime: {
      hair: 0x463c2a,
      hairStyle: 'short',
      jacket: 0x862d33,
      shirt: 0x862d33,
      trousers: 0x596044,
      accent: 0x68302e,
    },
    notes: [
      'Cheveux ébouriffés, débardeur et air négligé dans la chambre.',
      'Débardeur gris très clair, pantalon olive sombre et épaisse chevelure brune en bataille.',
      'Gilet rouge sombre ouvert, épaules nues et pantalon olive. Cheveux plus courts, pointes dressées.',
    ],
  },
  list: {
    source: wiki('List/Image_Gallery'),
    sources: [chapter(183), wiki('Episode_92_(1999)'), file('List%2C_Dwun%2C_and_Gon.png')],
    common: {},
    ova: { shirt: 0xe0dfe0, jacket: 0xe0dfe0, trousers: 0x626e84, accent: 0x8b3e42 },
    anime: { shirt: 0xba90c3, jacket: 0xbe95c9, trousers: 0x26252e, accent: 0x5377ab },
    notes: [
      'Bretelles et petite cravate, cheveux en mèches éparses et nez couvert de taches de rousseur.',
      'Chemise claire, cravate rouge sourd, bretelles foncées et pantalon bleu grisé.',
      'Chemise lavande, cravate bleu clair, bretelles noires et pantalon noir.',
    ],
  },
  'ging-freecss': {
    source: wiki('Ging_Freecss/Image_Gallery'),
    sources: [
      chapter(169),
      file('Ging_Freecs_HXH_1999_EP_86.png'),
      file('Ging_%26_Razor_In_The_Past.png'),
    ],
    common: {},
    ova: {
      hair: 0x272b35,
      jacket: 0x6d6c92,
      shirt: 0x77799c,
      trousers: 0x424b59,
      accent: 0x7776a0,
    },
    anime: { hair: 0x29252c, jacket: 0x49453b, shirt: 0x605445, accent: 0x9b7751 },
    notes: [
      'Vêtements de voyage superposés et bandeau dans le souvenir de Razor.',
      'Dans le souvenir de Razor, foulard ample bleu lavande sur le cou et la poitrine, bandeau de même couleur.',
      'Dans le souvenir de Razor, bandeau ocre brun et vêtements de voyage sombres.',
    ],
  },
  binolt: {
    source: wiki('Binolt/Image_Gallery'),
    sources: [chapter(137), file('Binolt_HXH_99_EP78_004.png'), file('Binolt_2011.png')],
    common: {},
    ova: {
      hair: 0xbfb46f,
      skin: 0xcdbc99,
      jacket: 0xd4d0b4,
      shirt: 0xcac6a9,
      trousers: 0x565e4d,
      accent: 0x807d6a,
    },
    anime: {
      hair: 0x79335d,
      jacket: 0x61518f,
      shirt: 0x61518f,
      trousers: 0x565a54,
      accent: 0x4c4a34,
    },
    notes: [
      'Visage osseux et coiffure courte hérissée. Ciseaux de combat.',
      'Cheveux blonds ocre, haut crème ample et pantalon gris olive.',
      'Cheveux prune et tunique violette cintrée par une ceinture brune.',
    ],
  },
  'kaito-kite-apres-la-sortie-du-jeu': {
    source: wiki('Kite/Image_Gallery'),
    sources: [
      chapter(185),
      file('Kite_1999_Full_Body_Design.png'),
      file('Kite_reunites_with_Ging.png'),
    ],
    common: {},
    ova: {
      hair: 0x9d6136,
      jacket: 0x7e7793,
      shirt: 0x8d80a0,
      trousers: 0x25262c,
      accent: 0x63344a,
    },
    anime: {
      hair: 0xd5d9d7,
      jacket: 0x9ca7a9,
      shirt: 0x9ca7a9,
      trousers: 0x536273,
      accent: 0x3e5874,
    },
    notes: [
      'La rencontre à la sortie du jeu donne d’abord sa silhouette.',
      'Tenue de série d’origine : casquette bordeaux, cheveux châtains, haut lavande, large ceinture et pantalon noir.',
      'Après le plan en silhouette, la série révèle les cheveux blancs et la casquette bleue.',
    ],
  },
  bopobo: {
    source: wiki('Bopobo#Appearance'),
    sources: [
      chapter(156),
      file('Greed_Island_Convicts_Epis_83_1999.png'),
      file('Bopobo_2011.png'),
    ],
    common: {},
    ova: { jacket: 0x777963, shirt: 0x777963, trousers: 0x555749, accent: 0x293e63 },
    anime: { jacket: 0xe6e1d4, shirt: 0xe6e1d4, accent: 0x33262b },
    notes: [
      'Corpulent et vêtu d’un haut sans manches. Bonnet à pointes.',
      'Haut de couleur olive grisée et bonnet bleu sombre à pointes.',
      'Maillot blanc et bonnet de bouffon très sombre.',
    ],
  },
  'pirate-boxeur': {
    source: wiki('Pirate_boxer#Appearance'),
    sources: [chapter(157), file('Pirate_boxer_hxh_99_ep83.png'), file('Pirate_Boxer.png')],
    common: {},
    ova: { jacket: 0x3d4149, shirt: 0x3d4149, accent: 0xb43639 },
    anime: { jacket: 0xe0e1e2, shirt: 0xe0e1e2, accent: 0xb7383d },
    notes: [
      'Débardeur, bonnet et gants de boxe.',
      'Débardeur gris anthracite, bonnet gris bleuté et gants rouges.',
      'Débardeur très clair, bonnet noir à pompon et gants rouges.',
    ],
  },
  'pirate-footballeur': {
    source: wiki('Pirate_footballer#Appearance'),
    sources: [chapter(157), file('Pirate_footballer_HXH_99_EP83.png'), wiki('Episode_68_(2011)')],
    common: {},
    ova: { jacket: 0xe4e6e5, shirt: 0xe0e3e3, accent: 0x304461 },
    notes: [
      'Maillot de sport à col et ballon noir et blanc.',
      'Maillot clair à col et ourlet de manches bleu foncé, bonnet bleu foncé.',
      'Tenue d’épreuve de foot. La palette du maillot reste à confirmer.',
    ],
  },
}
