import coastline from './assets/contour.svg?raw'
import { cityTrails } from './cityTrails'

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

export const routes: Point[][] = [
  [{ x: 138.6, y: 391 }, firstHalt],
  [{ x: 140.6, y: 350 }, secondHalt],
  [masadora, { x: 140, y: 316 }, chaseFork, duelPit],
  [chaseFork, { x: 147, y: 306 }, killuaHamlet],
  [masadora, biscuitCamp],
  [aiai, { x: 89, y: 502 }, hisokaBank],
  [soufrabi, { x: 278, y: 329 }, caveShore],
  [rubicuta, shiso, antokiba, rockyArea, mapPoint([349, 560]), masadora],
  [rubicuta, dorias],
  [masadora, mapPoint([318, 560]), mapPoint([303, 590]), port],
  [dorias, mapPoint([276, 785]), aiai],
  ...Object.values(cityTrails),
]

export const cityTrailMapPoints = Object.values(cityTrails).map((points) =>
  points.map(({ x, y }) => `${x / groundScale},${y / (groundScale * aspect)}`).join(' '),
)
