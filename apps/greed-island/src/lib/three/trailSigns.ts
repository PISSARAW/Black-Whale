import * as THREE from 'three'
import { aspect, type Point } from '@black-whale/island-kit/geography'
import { offset } from '@black-whale/island-kit/placeLayout'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'
import { guideSign } from '@black-whale/island-kit/three/props'
import { addCityWayfinding } from './cityWayfinding'
import { worldPoint } from './terrainSurface'

type Marker = { point: Point; outbound: string; inbound: string; direction: Point }

const markers: Marker[] = [
  {
    point: { x: 142, y: 168 },
    direction: { x: 1, y: 0 },
    outbound: 'Vers Limeiro',
    inbound: 'Vers Bunzen',
  },
  {
    point: { x: 103, y: 302 },
    direction: { x: 0, y: -1 },
    outbound: 'Vers Bunzen',
    inbound: 'Parvis de Masadora',
  },
  {
    point: { x: 91, y: 254 },
    direction: { x: 0, y: -1 },
    outbound: 'Piliers de Bunzen',
    inbound: 'Vers Masadora',
  },
  {
    point: { x: 143, y: 239 },
    direction: { x: -1, y: 1 },
    outbound: 'Vers Masadora',
    inbound: 'Vers Limeiro',
  },
  {
    point: { x: 124, y: 302 },
    direction: { x: -1, y: 1 },
    outbound: 'Parvis de Masadora',
    inbound: 'Sentier de Limeiro',
  },
  {
    point: { x: 237, y: 263 },
    direction: { x: -1, y: -1 },
    outbound: 'Vers Limeiro',
    inbound: 'Vers Soufrabi',
  },
  {
    point: { x: 279.8, y: 333.3 },
    direction: { x: 1, y: 0 },
    outbound: 'Vers la grotte',
    inbound: 'Perron du phare',
  },
  {
    point: { x: 266.1, y: 346.5 },
    direction: { x: 1, y: 0 },
    outbound: 'Phare de Razor',
    inbound: 'Quai de Soufrabi',
  },
  {
    point: { x: 278, y: 341.4 },
    direction: { x: 0, y: -1 },
    outbound: 'Perron du phare',
    inbound: 'Vers Soufrabi',
  },
  {
    point: { x: 84.4, y: 505.2 },
    direction: { x: 0.32, y: 0.94 },
    outbound: 'Rive de Hisoka',
    inbound: 'Promenade d’Aiai',
  },
  {
    point: { x: 185, y: 351 },
    direction: { x: 1, y: 0 },
    outbound: 'Vers Soufrabi',
    inbound: 'Vers Aiai',
  },
  {
    point: { x: 269, y: 380 },
    direction: { x: 1, y: -1 },
    outbound: 'Rivage de Soufrabi',
    inbound: 'Sentier d’Aiai',
  },
  {
    point: { x: 122, y: 485 },
    direction: { x: 0, y: 1 },
    outbound: 'Vers Aiai',
    inbound: 'Allée de Dorias',
  },
  {
    point: { x: 113, y: 516 },
    direction: { x: -1, y: 0 },
    outbound: 'Promenade d’Aiai',
    inbound: 'Vers Dorias',
  },
  {
    point: { x: 119.5, y: 454.35 },
    direction: { x: 1, y: 1 },
    outbound: 'Vers Dorias',
    inbound: 'Terrasses de Rubicuta',
  },
  {
    point: { x: 126.45, y: 472.35 },
    direction: { x: 1, y: 1 },
    outbound: 'Chemin des tourelles',
    inbound: 'Vers Rubicuta',
  },

  {
    point: { x: 145.1, y: 420 },
    direction: { x: 1, y: 0 },
    outbound: 'Vers Rubicuta',
    inbound: 'Arbre de Shiso',
  },

  {
    point: { x: 132.4, y: 421.8 },
    direction: { x: -1, y: 0 },
    outbound: 'Prairie · Antokiba',
    inbound: 'Arbre de Shiso',
  },

  {
    point: { x: 128.1, y: 390 },
    direction: { x: -1, y: 0 },
    outbound: 'Lisière · Masadora',
    inbound: 'Halte · Antokiba',
  },
  {
    point: { x: 133.2, y: 369 },
    direction: { x: 1, y: 0 },
    outbound: 'Vers les galeries',
    inbound: 'Vers la lisière',
  },
  {
    point: { x: 150, y: 356.5 },
    direction: { x: 0, y: -1 },
    outbound: 'Halte · Masadora',
    inbound: 'Crête · Antokiba',
  },
  {
    point: { x: 134, y: 340.9 },
    direction: { x: 0, y: 1 },
    outbound: 'Forêt des loups',
    inbound: 'Masadora',
  },
  {
    point: { x: 122.6, y: 345 },
    direction: { x: -1, y: 0 },
    outbound: 'Descente vers le port',
    inbound: 'Forêt · Masadora',
  },
  {
    point: { x: 114.2, y: 354.3 },
    direction: { x: 1, y: 1 },
    outbound: 'Port de sortie',
    inbound: 'Forêt des loups',
  },
]

function trailMarker({ point, outbound, inbound, direction }: Marker) {
  const edge = offset(point, direction.y * 1.15, -direction.x * 1.15)
  const kit = atlasKit()
  kit.root.position.copy(worldPoint(edge))
  const bearing = Math.atan2(-direction.x, -direction.y * aspect)
  const forward = guideSign({ label: outbound, arrow: '↑', width: 1.65, color: '#624c36' })
  forward.rotation.y = bearing
  const reverse = guideSign({ label: inbound, arrow: '↑', width: 1.65, color: '#624c36' })
  reverse.rotation.y = bearing + Math.PI
  reverse.position.set(Math.sin(bearing) * -0.024, 0, Math.cos(bearing) * -0.024)
  kit.root.add(forward, reverse)
  kit.ovoid('#746b51', [0.36, 0.21, 0.26], { at: [0.06, 0.15, 0.07], angular: true })
  return kit.root
}

export function addTrailSigns(scene: THREE.Scene) {
  for (const marker of markers) scene.add(trailMarker(marker))
  addCityWayfinding(scene)
}
