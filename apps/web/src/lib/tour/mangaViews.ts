import { MANGA_OBSERVATION_DECK_VIEWS } from './mangaObservationDeckViews'
import { MANGA_GENERAL_VIEWS } from './mangaGeneralViews'
import { MANGA_APARTMENT_VIEWS } from './mangaApartmentViews'
import { MANGA_CHA_R_VIEWS } from './mangaChaRViews'
import { MANGA_BANQUET_VIEWS } from './mangaBanquetViews'
import { MANGA_CASINO_VIEWS } from './mangaCasinoViews'
import { MANGA_PRISON_VIEWS } from './mangaPrisonViews'
import { MANGA_ROYAL_SALON_VIEWS } from './mangaRoyalSalonViews'
import { MANGA_DINING_HALL_VIEWS } from './mangaDiningHallViews'
import { MANGA_BURIAL_CHAMBER_VIEWS } from './mangaBurialChamberViews'
import { MANGA_QUEEN_UNMA_VIEWS } from './mangaQueenUnmaViews'
import { MANGA_BENJAMIN_ROOM_VIEWS } from './mangaBenjaminRoomViews'
import { MANGA_CAMILLA_VIEWS } from './mangaCamillaViews'
import { MANGA_ZHANG_LEI_VIEWS } from './mangaZhangLeiViews'
import { MANGA_WOBLE_VIEWS } from './mangaWobleViews'
import { MANGA_MARAYAM_VIEWS } from './mangaMarayamViews'
import { MANGA_MOMOZE_VIEWS } from './mangaMomozeViews'
import { MANGA_FUGETSU_VIEWS } from './mangaFugetsuViews'
import { MANGA_KACHO_VIEWS } from './mangaKachoViews'
import { MANGA_HALKENBURG_VIEWS } from './mangaHalkenburgViews'
import { MANGA_SALESALE_VIEWS } from './mangaSalesaleViews'
import { MANGA_LUZURUS_VIEWS } from './mangaLuzurusViews'
import { MANGA_TYSON_VIEWS } from './mangaTysonViews'
import { MANGA_TUBEPPA_VIEWS } from './mangaTubeppaViews'
import { MANGA_TSERRIEDNICH_VIEWS } from './mangaTserriednichViews'
import { MANGA_TSERRIEDNICH_ROUTE_VIEWS } from './mangaTserriednichRouteViews'
import { MANGA_VVIP_RECREATION_VIEWS } from './mangaVvipRecreationViews'
import { MANGA_JUSTICE_BUREAU_VIEWS } from './mangaJusticeBureauViews'
import { MANGA_CINEPLEX_VIEWS } from './mangaCineplexViews'
import { CINEPLEX_HALL_SPACES } from './cineplexHallLayout'
import { MANGA_HEILLY_VIEWS } from './mangaHeillyViews'
import { MANGA_WITHOUT_YOU_VIEWS } from './mangaWithoutYouViews'
import { MANGA_POLICE_VIEWS } from './mangaPoliceViews'
import { MANGA_HOSPITAL_VIEWS } from './mangaHospitalViews'
import { MANGA_ROYAL_ARMY_CONFERENCE_VIEWS } from './mangaRoyalArmyConferenceViews'
import { MANGA_ROYAL_ARMY_ROOMS_VIEWS } from './mangaRoyalArmyRoomsViews'
import { MANGA_SCREENING_ROOM_VIEWS } from './mangaScreeningRoomViews'
import { MANGA_TIER_FOUR_VIEWS } from './mangaTierFourViews'
import { mangaView as view, type MangaView } from './mangaViewModel'

export type { MangaCastStaging, MangaView } from './mangaViewModel'

/**
 * A catalogue of specific camera angles that reproduce panels from the manga.
 * The walk can jump the visitor here so they see exactly what the drawing shows.
 */
export const MANGA_VIEWS: MangaView[] = [
  ...MANGA_GENERAL_VIEWS,
  ...MANGA_WITHOUT_YOU_VIEWS,
  ...MANGA_BANQUET_VIEWS,
  ...MANGA_CASINO_VIEWS,
  ...MANGA_PRISON_VIEWS,
  ...MANGA_DINING_HALL_VIEWS,
  ...MANGA_BURIAL_CHAMBER_VIEWS,
  ...MANGA_JUSTICE_BUREAU_VIEWS,
  ...MANGA_CINEPLEX_VIEWS,
  ...MANGA_SCREENING_ROOM_VIEWS,
  ...MANGA_ROYAL_SALON_VIEWS,
  ...MANGA_BENJAMIN_ROOM_VIEWS,
  view({
    id: 'lifeboat-round-hatch',
    spaceId: 'tier-1-lifeboats-port-pod-cabin',
    at: [1.75, 1.25],
    target: [0, -1.7],
    pitch: 0.03,
    chapter: 383,
    volume: 37,
    pages: '60–65',
    label: 'The ribbed lifeboat cabin facing its round hatch and console',
    labelFr: 'La cabine nervurée de la capsule face à son écoutille ronde et sa console',
  }),
  view({
    id: 'xi-yu-office-aerial-plan',
    spaceId: 'tier-4-xi-yu-family-office-meeting-room',
    at: [0, 1],
    target: [0, 0],
    pitch: -1.5,
    eyeHeight: 16,
    staging: [],
    chapter: 380,
    volume: 36,
    label: 'Aerial plan of the published Xi-Yu office and guarded entrance',
    labelFr: 'Plan aérien du bureau Xi-Yu publié et de son entrée gardée',
    triggerSpaceIds: ['tier-4-xi-yu-family-office-entrance'],
  }),
  view({
    id: 'cineplex-establishing-shot',
    spaceId: 'tier-3-cineplex-entrance-concourse',
    triggerSpaceIds: [
      'tier-3-cineplex-concession',
      'tier-3-cineplex-screen-corridor',
      'tier-3-cineplex-ticket-desk',
    ],
    visibleSpaceIds: [...CINEPLEX_HALL_SPACES],
    at: [0, -12.2],
    target: [0, 9.8],
    cameraDistance: 3,
    pitch: 0.02,
    chapter: 393,
    volume: 38,
    label: 'The cineplex hall between the concession stand, ticket desks and screens',
    labelFr: 'Le hall du cinéma entre la confiserie, les guichets et les salles',
  }),
  view({
    id: 'room-3101-bunks-storage',
    spaceId: 'tier-3-residential-room-3101-living',
    at: [1, 0],
    target: [-6.25, 0.45],
    pitch: -0.02,
    chapter: 393,
    volume: 38,
    pages: '64–67',
    staging: [
      {
        characterId: 'gateaume',
        at: [-4.82, -2.44],
        heading: Math.PI / 2,
        pose: 'seated',
        floorOffset: 0.12,
        projection: true,
      },
    ],
    label: 'Room 3101 facing the stacked bunk and open wall storage',
    labelFr: 'La chambre 3101 face au lit superposé et au rangement mural ouvert',
  }),
  view({
    id: 'room-3101-entrance-trap',
    spaceId: 'tier-3-residential-room-3101-living',
    at: [-1.5, 0],
    target: [-6.9, 3.5],
    pitch: -0.03,
    chapter: 394,
    volume: 38,
    label: 'Room 3101 facing the ordinary-looking entrance transfer trap',
    labelFr: "La chambre 3101 face au piège de transfert de l'entrée d'apparence ordinaire",
  }),
  view({
    id: 'first-class-cabins-aerial-plan',
    spaceId: 'tier-3-residential-first-class-companionway',
    at: [0, 2],
    target: [0, 1],
    pitch: -1.5,
    eyeHeight: 34,
    staging: [],
    chapter: 393,
    volume: 38,
    label: 'Aerial plan of the published first-class cabins',
    labelFr: 'Plan aérien des cabines de première classe publiées',
    triggerSpaceIds: [
      'tier-3-residential-first-class-hallway',
      'tier-3-residential-first-class-upper-corridor',
    ],
    visibleSpaceIds: [
      'tier-3-residential-first-class-suite-1',
      'tier-3-residential-first-class-suite-1-wc',
      'tier-3-residential-first-class-suite-2',
      'tier-3-residential-first-class-suite-2-wc',
      'tier-3-residential-first-class-suite-3',
      'tier-3-residential-first-class-suite-3-wc',
      'tier-3-residential-first-class-upper-cabin-1',
      'tier-3-residential-first-class-upper-cabin-1-wc',
      'tier-3-residential-first-class-upper-cabin-2',
      'tier-3-residential-first-class-upper-cabin-2-wc',
      'tier-3-residential-first-class-upper-cabin-3',
      'tier-3-residential-first-class-upper-cabin-3-wc',
    ],
  }),
  ...MANGA_QUEEN_UNMA_VIEWS,
  ...MANGA_CAMILLA_VIEWS,
  ...MANGA_ZHANG_LEI_VIEWS,
  ...MANGA_TSERRIEDNICH_VIEWS,
  ...MANGA_TSERRIEDNICH_ROUTE_VIEWS,
  ...MANGA_TUBEPPA_VIEWS,
  ...MANGA_TYSON_VIEWS,
  ...MANGA_LUZURUS_VIEWS,
  ...MANGA_SALESALE_VIEWS,
  ...MANGA_HALKENBURG_VIEWS,
  ...MANGA_KACHO_VIEWS,
  ...MANGA_FUGETSU_VIEWS,
  ...MANGA_MOMOZE_VIEWS,
  ...MANGA_MARAYAM_VIEWS,
  ...MANGA_WOBLE_VIEWS,
  ...MANGA_VVIP_RECREATION_VIEWS,
  ...MANGA_CHA_R_VIEWS,
  ...MANGA_HEILLY_VIEWS,
  ...MANGA_POLICE_VIEWS,
  ...MANGA_HOSPITAL_VIEWS,
  ...MANGA_ROYAL_ARMY_CONFERENCE_VIEWS,
  ...MANGA_ROYAL_ARMY_ROOMS_VIEWS,
  view({
    id: 'heilly-hideout-aerial-plan',
    spaceId: 'tier-2-heilly-secret-hideout-corridor',
    at: [-1.6, -3.5],
    target: [-1.6, -4.5],
    pitch: -1.48,
    eyeHeight: 28,
    staging: [],
    chapter: 399,
    volume: 38,
    label: 'Aerial plan of the published Heil-Ly hideout rooms',
    labelFr: 'Plan aérien des pièces publiées de la planque Heil-Ly',
    triggerSpaceIds: [
      'tier-2-heilly-secret-hideout-processing',
      'tier-2-heilly-secret-hideout-laundry',
      'tier-2-heilly-secret-hideout-communal',
    ],
    visibleSpaceIds: [
      'tier-2-heilly-secret-hideout-processing',
      'tier-2-heilly-secret-hideout-laundry',
      'tier-2-heilly-secret-hideout-communal',
      'tier-2-heilly-secret-hideout-office',
    ],
  }),
  ...MANGA_OBSERVATION_DECK_VIEWS,
  ...MANGA_TIER_FOUR_VIEWS,
  ...MANGA_APARTMENT_VIEWS,
]

export function viewsForSpace(spaceId: string | null): MangaView[] {
  if (!spaceId) return []
  return MANGA_VIEWS.filter(
    (view) => view.spaceId === spaceId || view.triggerSpaceIds?.includes(spaceId),
  )
}

export function mangaViewById(id: string | null): MangaView | null {
  if (!id) return null
  return MANGA_VIEWS.find((view) => view.id === id) ?? null
}
