import {
  aiai,
  antokiba,
  biscuitCamp,
  bunzen,
  chaseFork,
  duelPit,
  doriasWoodsCrossing,
  firstHalt,
  hisokaBank,
  killuaHamlet,
  lakeOverlook,
  limeiroLowerTownArrival,
  mapPoint,
  masadora,
  masadoraCheckeredSquare,
  port,
  rockyArea,
  rubicuta,
  secondHalt,
  shiso,
  soufrabi,
  wolfForestCrossing,
  type Point,
} from './geography'
import { castleGoal, offset } from './placeLayout'

type Feature =
  | 'stone'
  | 'camp'
  | 'grove'
  | 'arch'
  | 'terrace'
  | 'field'
  | 'shore'
  | 'village'
  | 'shelter'
  | 'bivouac'
  | 'pit'
  | 'hamlet'
  | 'bank'
export type LocalLandmark = { entry: string; label: string; point: Point; feature: Feature }

function landmark(
  info: [entry: string, label: string, feature: Feature],
  point: Point,
): LocalLandmark {
  const [entry, label, feature] = info
  return { entry, label, point, feature }
}

// These positions place documented local relations at game scale, within their existing districts.
export const localLandmarks = [
  landmark(['33', 'Tableau des concours', 'field'], offset(antokiba, 1.65, -3.2)),
  landmark(['38', 'Terrasse et balustrade de Rubicuta', 'terrace'], offset(rubicuta, -1.6, 5.38)),
  landmark(['41', 'Cuvette de Binolt', 'stone'], offset(rockyArea, 5.0, 5.4)),
  landmark(['42', 'Abris coniques', 'camp'], offset(rockyArea, 4.4, -3.1)),
  landmark(['43', 'Bourg abandonné', 'village'], offset(rockyArea, -7.5, 0.3)),
  landmark(['44', 'Deuxième halte vers Masadora', 'shelter'], secondHalt),
  landmark(['44', 'Première halte vers Masadora', 'shelter'], firstHalt),
  landmark(['45', 'Galeries percées', 'arch'], offset(rockyArea, -2.05, -5.9)),
  landmark(['46', 'Paroi d’exercice', 'stone'], offset(rockyArea, -6.8, -8.7)),
  landmark(['47', 'Campement de Biscuit', 'bivouac'], biscuitCamp),
  landmark(['48', 'Berge d’approche', 'shore'], offset(lakeOverlook, -0.75, -2.65)),
  landmark(['49', 'Lisière de Masadora', 'grove'], offset(masadora, -7.1, 5.95)),
  landmark(['51', 'Parvis à damier', 'field'], masadoraCheckeredSquare),
  landmark(['53', 'Forêt des loups', 'grove'], wolfForestCrossing),
  // Chapter 154 gives a position northeast of Masadora. The district is compressed for play.
  landmark(['63', 'Cuvette de la réunion contre Genthru', 'stone'], offset(masadora, 2.4, -1.65)),
  landmark(['55', 'Piliers de Bunzen', 'arch'], offset(bunzen, 0, -1.2)),
  landmark(['56', 'Clairière du rituel', 'grove'], offset(bunzen, -7.3, 5.65)),
  landmark(['66', 'Place à fontaine', 'field'], offset(soufrabi, 0.1, -0.75)),
  landmark(['69', 'Berge de la rencontre avec Hisoka', 'bank'], hisokaBank),
  landmark(['71', 'Rive du rendez-vous', 'shore'], offset(soufrabi, -2.2, 8.15)),
  landmark(['72', 'Rue des rencontres', 'field'], offset(aiai, 0.15, -3.65)),
  landmark(['76', 'Abords de la tour sur pilotis', 'field'], offset(shiso, 6, 6.7)),
  landmark(['77', 'Poste d’observation de Goreinu', 'stone'], offset(shiso, 10.1, -5.5)),
  landmark(['78', 'Canyon près de Soufrabi', 'stone'], offset(soufrabi, -13.1, 6.5)),
  landmark(['79', 'Bifurcation dans les bois', 'grove'], chaseFork),
  landmark(['80', 'Fosse du duel de Gon', 'pit'], duelPit),
  landmark(['81', 'Lisière d’Aiai', 'grove'], offset(aiai, -8.5, 6.75)),
  landmark(['82', 'Plage de Biscuit et Bara', 'shore'], offset(soufrabi, 3.6, 7.1)),
  landmark(['83', 'Hameau sur pilotis de Killua et Sub', 'hamlet'], killuaHamlet),
  landmark(['84', 'Terrain du quiz', 'field'], offset(shiso, 0.8, 9.5)),
  landmark(['86', 'Promontoire de Ging', 'stone'], offset(shiso, 10, 7.35)),
  landmark(['87', 'Aile des trois cartes', 'field'], offset(castleGoal, 0.65, -3.4)),
  landmark(['repere-s', 'Étapes anonymes vers le lac', 'field'], mapPoint([353, 595])),
  landmark(['repere-e', 'Repère oriental anonyme', 'field'], mapPoint([540, 633])),
  landmark(['58', 'Chemin boisé des tourelles', 'grove'], doriasWoodsCrossing),
  landmark(['19', 'Quai de sortie', 'shore'], offset(port, -2.4, 1.85)),
  landmark(['24', 'Place de Limeiro', 'field'], limeiroLowerTownArrival),
]
