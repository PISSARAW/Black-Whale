import coastline from './assets/contour.svg?raw'
import { bunzenLimeiroWaypoints, cityTrails } from './cityTrails'

export type Storey = { entry: string; floor: number; stair?: true }
export type Point = { x: number; y: number; storey?: Storey }
export type MapPoint = readonly [number, number]
export const atlasWidth = 760
export const atlasHeight = 1060
export const groundScale = 0.4
export const aspect = 1.5
export const islandWidth = atlasWidth * groundScale
export const islandLength = atlasHeight * groundScale
export const islandDepth = islandLength * aspect

export const coastPath = coastline.match(/ d="([^"]+)"/)![1]
export const coastlines = coastPath
  .split('Z')
  .filter(Boolean)
  .map((ring) =>
    Array.from(ring.matchAll(/[ML](\d+) (\d+)/g), ([, x, y]): MapPoint => [Number(x), Number(y)]),
  )

// Chapter 134, p. 117. The lake is transferred to the general map in the atlas.
export const lakePath = 'M351 524l10-6 13 1 7 7-6 9 5 3 5-6 4 11-2 8-12 9-14-4-10-12-2-10z'
export const lake: MapPoint[] = [
  [351, 524],
  [361, 518],
  [374, 519],
  [381, 526],
  [375, 535],
  [380, 538],
  [385, 532],
  [389, 543],
  [387, 551],
  [375, 560],
  [361, 556],
  [351, 544],
  [349, 534],
]

export function mapPoint([x, y]: MapPoint): Point {
  return { x: x * groundScale, y: y * groundScale * aspect }
}

export function mapPercent(point: Point) {
  return { left: `${(point.x / islandWidth) * 100}%`, top: `${(point.y / islandDepth) * 100}%` }
}

export function groundPoint(x: number, z: number): Point {
  return { x: x + islandWidth / 2, y: (z + islandLength / 2) * aspect }
}

export const shiso = mapPoint([340, 697])
export const antokiba = mapPoint([338, 680])
export const rubicuta = mapPoint([330, 718])
export const masadora = mapPoint([329, 534])
export const dorias = mapPoint([321, 766])
export const rockyArea = mapPoint([355, 615])
export const port = mapPoint([304, 610])
export const soufrabi = mapPoint([665, 571])
export const aiai = mapPoint([215, 823])
export const limeiro = mapPoint([465, 280])
export const bunzen = mapPoint([240, 396])
export const portWater = mapPoint([288, 610])
export const lakeOverlook = mapPoint([345, 525])
export const eastMarker = mapPoint([540, 634])
export const northernCape = mapPoint([316, 168])
export const easternIslet = mapPoint([570, 922])

export const firstHalt = { x: 134, y: 391 }
export const secondHalt = { x: 143, y: 350 }
export const biscuitCamp = { x: 125, y: 302 }
export const chaseFork = { x: 144, y: 310 }
export const killuaHamlet = { x: 158, y: 304 }
export const hisokaBank = { x: 93, y: 508 }
export const duelPit = { x: 151, y: 296 }
export const caveShore = { x: 284.2, y: 328 }

export const rubicutaRampFoot = { x: 146.25, y: 427.5 }
export const rubicutaRampTop = { x: 141.7, y: 433.4 }
export const rubicutaTerraceArrival = { x: 132, y: 432.45 }
export const rubicutaParapetArrival = { x: 130.4, y: 433.05 }

export const shisoRubicutaTrail: Point[] = [
  shiso,
  { x: 142, y: 420 },
  { x: 147.8, y: 420 },
  { x: 149.5, y: 424 },
  { x: 148, y: 423 },
  rubicutaRampFoot,
  { x: 144.15, y: 430.4 },
  rubicutaRampTop,
  { x: 138.9, y: 433.4 },
  { x: 134, y: 433 },
  rubicutaTerraceArrival,
]

export const shisoMarketGate = { x: 126.85, y: 410.75 }

// Skirt the open side of the prairie before entering the market streets from the west.
export const shisoAntokibaTrail: Point[] = [
  shiso,
  { x: 135, y: 421 },
  { x: 132, y: 422 },
  { x: 129, y: 422 },
  { x: 126.5, y: 420.5 },
  { x: 125.8, y: 416 },
  { x: 125.85, y: 413 },
  shisoMarketGate,
  { x: 128, y: 405 },
  { x: 128, y: 402 },
  { x: 133.5, y: 400.95 },
  { x: 134.4, y: 395.475 },
]

// The footpath follows the western woods, crosses the ridge, then descends towards the lake.
export const antokibaMasadoraTrail: Point[] = [
  { x: 134.4, y: 395.475 },
  { x: 134.55, y: 391 },
  { x: 134, y: 390 },
  { x: 124, y: 390 },
  { x: 122, y: 372 },
  { x: 122, y: 369 },
  { x: 126, y: 369 },
  { x: 126, y: 372 },
  { x: 130, y: 369 },
  { x: 136, y: 369 },
  { x: 136, y: 364.5 },
  { x: 139.95, y: 365.775 },
  { x: 140, y: 369 },
  { x: 149, y: 369 },
  { x: 152, y: 363 },
  { x: 150, y: 360 },
  { x: 150, y: 353 },
  { x: 146, y: 348 },
  secondHalt,
  { x: 143, y: 349.5 },
  { x: 141, y: 349.5 },
  { x: 141, y: 346.5 },
  { x: 137, y: 343 },
  { x: 133, y: 334.5 },
  { x: 132, y: 327 },
  { x: 134, y: 320 },
  { x: 129.7, y: 328.35 },
]

export const wolfForestCrossing = mapPoint([315, 577])

// The descent to the quay keeps the bends well away from the straight coast road.
export const masadoraPortTrail: Point[] = [
  antokibaMasadoraTrail[antokibaMasadoraTrail.length - 1],
  { x: 132, y: 330 },
  { x: 134, y: 339 },
  { x: 134, y: 343.5 },
  { x: 133, y: 345 },
  { x: 133, y: 349.5 },
  { x: 131, y: 349.5 },
  { x: 128, y: 348 },
  { x: 129, y: 345 },
  { x: 127, y: 343.5 },
  wolfForestCrossing,
  { x: 124, y: 345 },
  { x: 121, y: 345 },
  { x: 117, y: 344 },
  { x: 112, y: 348 },
  { x: 114, y: 354 },
  { x: 115, y: 356 },
  { x: 118, y: 358 },
  { x: 121, y: 360 },
  { x: port.x - 2.4, y: port.y + 1.85 * aspect },
]

export const doriasWoodsCrossing = mapPoint([325, 784])
export const doriasTrailArrival = { x: dorias.x - 0.2, y: dorias.y + 4.5 * aspect }

// Leave the terraces by their western end, then enter Dorias through the opening in the woods.
export const rubicutaDoriasTrail: Point[] = [
  rubicutaTerraceArrival,
  { x: 124, y: 432 },
  { x: 120, y: 432 },
  { x: 116, y: 438 },
  { x: 114, y: 438 },
  { x: 112, y: 443 },
  { x: 112, y: 450 },
  { x: 116, y: 452 },
  { x: 122, y: 456 },
  { x: 122, y: 465 },
  { x: 126, y: 471 },
  { x: 127, y: 474 },
  { x: 127.8, y: 476.95 },
  { x: 129.45, y: 479.3 },
  { x: 130.35, y: 476.5 },
  { x: 130.55, y: 473.7 },
  doriasWoodsCrossing,
  { x: 128.1, y: 469 },
  { x: 127.9, y: 466.65 },
  doriasTrailArrival,
]

export const aiaiPromenadeGate = mapPoint([212, 831])
export const aiaiPromenadeArrival = { x: 84.8, y: 496.1 }
export const soufrabiCoastalArrival = { x: soufrabi.x - 1.65, y: soufrabi.y + 4 * aspect }
export const razorPromontory = { x: soufrabi.x + 10.1, y: soufrabi.y - 12.7 * aspect }
export const razorLighthouseApproach = { x: razorPromontory.x, y: razorPromontory.y + 6.5 * aspect }
const aiaiSouthTrailFork = { x: 122, y: 480 }

export const doriasAiaiTrail: Point[] = [
  doriasTrailArrival,
  { x: 128, y: 471 },
  { x: 126, y: 471 },
  { x: 124, y: 474.2 },
  { x: 121, y: 478 },
  aiaiSouthTrailFork,
  { x: 122, y: 486 },
  { x: 124, y: 492 },
  { x: 126, y: 495 },
  { x: 128, y: 501 },
  { x: 128, y: 507 },
  { x: 124, y: 513 },
  { x: 119, y: 516.3 },
  { x: 112, y: 516 },
  { x: 105, y: 515 },
  { x: 97, y: 515 },
  { x: 92, y: 515 },
  { x: 90, y: 516 },
  { x: 86.8, y: 513.3 },
  { x: 84.8, y: 509.6 },
  { x: 84.8, y: 505.65 },
  aiaiPromenadeGate,
  aiaiPromenadeArrival,
]

export const soufrabiShoreTrail: Point[] = [
  { x: 269, y: 380 },
  { x: 274, y: 375 },
  { x: 275, y: 371.5 },
  { x: 273, y: 370 },
  { x: 271, y: 367 },
  { x: 271, y: 362 },
  { x: 270, y: 361 },
  { x: 269.4, y: 357 },
  { x: 269.3, y: 353.6 },
  { x: 268, y: 352.5 },
  { x: 266, y: 351 },
  { x: 266, y: 349.5 },
  soufrabiCoastalArrival,
]

const trailToSoufrabi: Point[] = [
  aiaiSouthTrailFork,
  { x: 126, y: 478 },
  { x: 132, y: 480 },
  { x: 136, y: 477 },
  { x: 136, y: 469 },
  { x: 138, y: 465 },
  { x: 136, y: 460 },
  { x: 142, y: 447 },
  { x: 142, y: 439 },
  { x: 146, y: 423 },
  { x: 152, y: 415 },
  { x: 157, y: 412.5 },
  { x: 162, y: 409.5 },
  { x: 168, y: 396 },
  { x: 172, y: 387 },
  { x: 174, y: 382 },
  { x: 174, y: 368 },
  { x: 185, y: 351 },
  { x: 197, y: 344 },
  { x: 209, y: 347 },
  { x: 220, y: 355 },
  { x: 227, y: 368 },
  { x: 236, y: 381 },
  { x: 240, y: 394 },
  { x: 248, y: 404 },
  { x: 254, y: 401 },
  { x: 257, y: 392 },
  { x: 261, y: 385 },
  ...soufrabiShoreTrail,
]

export const aiaiSoufrabiTrail = [
  ...doriasAiaiTrail.slice(doriasAiaiTrail.indexOf(aiaiSouthTrailFork)).reverse(),
  ...trailToSoufrabi.slice(1),
]

export const aiaiHisokaTrail: Point[] = [
  aiaiPromenadeArrival,
  aiaiPromenadeGate,
  { x: 84, y: 504 },
  { x: 86, y: 510 },
  { x: 89, y: 509.15 },
  hisokaBank,
]

export const soufrabiRazorTrail: Point[] = [
  soufrabiCoastalArrival,
  { x: 265, y: 346.5 },
  { x: 270.3, y: 346.5 },
  { x: 276.8, y: 346.5 },
  { x: 278, y: 345 },
  { x: 278, y: 341.4 },
  { x: 278, y: 334.5 },
  razorLighthouseApproach,
]

export const limeiroLowerTownArrival = { x: limeiro.x + 1.9, y: limeiro.y + 6.6 * aspect }
export const masadoraCheckeredSquare = { x: masadora.x - 0.8, y: masadora.y + 2.45 * aspect }
export const bunzenGateCenter = { x: bunzen.x, y: bunzen.y - 1.5 * aspect }
export const bunzenGateArrival = { x: bunzen.x, y: bunzenGateCenter.y - 1.5 * aspect }

export const bunzenLimeiroTrail = [
  bunzenGateArrival,
  ...bunzenLimeiroWaypoints,
  limeiroLowerTownArrival,
]

export const masadoraBunzenTrail: Point[] = [
  masadoraCheckeredSquare,
  { x: 132, y: 321 },
  { x: 130, y: 318 },
  { x: 124, y: 318 },
  { x: 124, y: 321 },
  { x: 121, y: 323 },
  { x: 116, y: 318 },
  { x: 112, y: 318 },
  { x: 110, y: 315 },
  { x: 111, y: 312 },
  { x: 108, y: 305 },
  { x: 103, y: 302 },
  { x: 102, y: 294 },
  { x: 108, y: 287 },
  { x: 110, y: 277 },
  { x: 105, y: 271 },
  { x: 96, y: 270 },
  { x: 91, y: 264 },
  { x: 91, y: 254 },
  { x: 90, y: 249 },
  { x: 92, y: 249 },
  { x: 94.8, y: 244 },
  { x: 96, y: 241 },
  { x: 96, y: 238 },
  bunzenGateCenter,
  bunzenGateArrival,
]

export const limeiroMasadoraTrail: Point[] = [
  limeiroLowerTownArrival,
  { x: 184, y: 179.6 },
  { x: 179, y: 185 },
  { x: 172, y: 186 },
  { x: 170, y: 190 },
  { x: 168, y: 198 },
  { x: 162, y: 199 },
  { x: 161, y: 212 },
  { x: 165, y: 227 },
  { x: 158, y: 237 },
  { x: 143, y: 239 },
  { x: 134, y: 248 },
  { x: 128, y: 261 },
  { x: 134, y: 273 },
  { x: 134, y: 282 },
  { x: 138, y: 282 },
  { x: 132, y: 288 },
  { x: 131, y: 294 },
  { x: 124, y: 302 },
  { x: 122, y: 309 },
  { x: 120, y: 315 },
  { x: 121, y: 322 },
  { x: 123.35, y: 327 },
  { x: 125.5, y: 325.7 },
  { x: 126.8, y: 325 },
  { x: 128.5, y: 325 },
  masadoraCheckeredSquare,
]

export const soufrabiLimeiroTrail: Point[] = [
  soufrabiCoastalArrival,
  { x: 265, y: 343.5 },
  { x: 264, y: 342 },
  { x: 260, y: 342 },
  { x: 258, y: 343.5 },
  { x: 250, y: 333 },
  { x: 252, y: 321 },
  { x: 257, y: 321 },
  { x: 264, y: 312 },
  { x: 267, y: 299 },
  { x: 260, y: 287 },
  { x: 250, y: 284 },
  { x: 243, y: 276 },
  { x: 237, y: 263 },
  { x: 226, y: 256 },
  { x: 213, y: 249 },
  { x: 215, y: 234 },
  { x: 207, y: 223 },
  { x: 199, y: 220 },
  { x: 192, y: 213 },
  { x: 188, y: 206 },
  { x: 189, y: 198 },
  { x: 184.5, y: 191.75 },
  { x: 183.4, y: 188 },
  { x: 183.65, y: 183.5 },
  { x: 184.7, y: 179.3 },
  { x: 186, y: 178.4 },
  limeiroLowerTownArrival,
]

export const razorCaveShoreTrail: Point[] = [
  razorLighthouseApproach,
  { x: 279, y: 333.4 },
  { x: 282, y: 333.1 },
  { x: 283.5, y: 330.25 },
  caveShore,
]

export const trailMapPoints = [
  bunzenLimeiroTrail,
  masadoraBunzenTrail,
  limeiroMasadoraTrail,
  soufrabiLimeiroTrail,
  razorCaveShoreTrail,
  soufrabiRazorTrail,
  aiaiHisokaTrail,
  trailToSoufrabi,
  doriasAiaiTrail,
  rubicutaDoriasTrail,
  shisoRubicutaTrail,
  shisoAntokibaTrail,
  antokibaMasadoraTrail,
  masadoraPortTrail,
].map((trail) =>
  trail.map(({ x, y }) => `${x / groundScale},${y / (groundScale * aspect)}`).join(' '),
)

const oldAntokibaAxis = [rubicuta, shiso, antokiba, rockyArea, mapPoint([349, 560]), masadora]
const oldDoriasAxis = [rubicuta, dorias]
const oldAiaiAxis = [dorias, mapPoint([276, 785]), aiai]
const oldHisokaAxis = [aiai, { x: 89, y: 502 }, hisokaBank]
const oldCaveAxis = [soufrabi, { x: 278, y: 329 }, caveShore]
const oldPortAxis = [masadora, mapPoint([318, 560]), mapPoint([303, 590]), port]

export const routes: Point[][] = [
  [{ x: 138.6, y: 391 }, firstHalt],
  [{ x: 140.6, y: 350 }, secondHalt],
  [masadora, { x: 140, y: 316 }, chaseFork, duelPit],
  [chaseFork, { x: 147, y: 306 }, killuaHamlet],
  [masadora, biscuitCamp],
  oldHisokaAxis,
  oldCaveAxis,
  oldAntokibaAxis,
  oldDoriasAxis,
  oldPortAxis,
  oldAiaiAxis,
  ...Object.values(cityTrails).map(({ points }) => points),
]

export const cityTrailMapPoints = Object.values(cityTrails)
  .filter(
    (trail) =>
      ![
        cityTrails.soufrabiLimeiro,
        cityTrails.limeiroMasadora,
        cityTrails.bunzenMasadora,
        cityTrails.bunzenLimeiro,
      ].includes(trail),
  )
  .map(({ points }) =>
    points.map(({ x, y }) => `${x / groundScale},${y / (groundScale * aspect)}`).join(' '),
  )

export const terrainRoutes = [
  trailToSoufrabi,
  soufrabiRazorTrail,
  ...routes.flatMap((route) => {
    if (route === oldAntokibaAxis)
      return [shisoRubicutaTrail, shisoAntokibaTrail, antokibaMasadoraTrail]
    if (route === oldDoriasAxis) return [rubicutaDoriasTrail]
    if (route === oldAiaiAxis) return [doriasAiaiTrail]
    if (route === oldHisokaAxis) return [aiaiHisokaTrail]
    if (route === oldCaveAxis) return [razorCaveShoreTrail]
    if (route === oldPortAxis) return [[masadora, masadoraPortTrail[0]], masadoraPortTrail]
    const cityConnections = () => {
      if (route === cityTrails.soufrabiLimeiro.points) return [soufrabiLimeiroTrail]
      if (route === cityTrails.limeiroMasadora.points) return [limeiroMasadoraTrail]
      if (route === cityTrails.bunzenMasadora.points) return [masadoraBunzenTrail]
      if (route === cityTrails.bunzenLimeiro.points) return [bunzenLimeiroTrail]
      return [route]
    }
    return cityConnections()
  }),
]
