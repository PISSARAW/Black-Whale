import * as THREE from 'three'
import { aspect, rubicutaRampFoot, rubicutaRampTop } from '@black-whale/island-kit/geography'
import { offset } from '@black-whale/island-kit/placeLayout'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'
import { groundPaving } from './pavedApproach'
import { guideSign } from '@black-whale/island-kit/three/props'
import { groundHeight, worldPoint } from './terrainSurface'

type Kit = ReturnType<typeof atlasKit>

const stone = ['#b2ad93', '#c4bca1', '#a7a78e', '#aba58f'].map((color) => new THREE.Color(color))
const direction = new THREE.Vector2(
  rubicutaRampTop.x - rubicutaRampFoot.x,
  (rubicutaRampTop.y - rubicutaRampFoot.y) / aspect,
)
const road = new THREE.LineCurve(new THREE.Vector2(), direction)

function rampEdges(kit: Kit, base: number) {
  const side = new THREE.Vector2(direction.y, -direction.x).normalize()
  const yaw = -Math.atan2(direction.y, direction.x)
  for (const sign of [-1, 1]) {
    const rows = sign > 0 ? 8 : 5
    for (let row = 0; row < rows; row++) {
      const t = 0.32 + row * 0.085
      const part = road.getPoint(t).addScaledVector(side, 0.86 * sign)
      const floor = groundHeight(offset(rubicutaRampFoot, part.x, part.y))
      const height = 0.25 + 0.15 * t
      const color = ['#a49e8a', '#b3aa95', '#bbb49d'][row % 3]
      kit.box(
        color,
        [0.43, height, 0.18],
        [part.x, floor - base + height * 0.28, part.y],
      ).rotation.y = yaw
    }
  }
}

function terraceGuide(kit: Kit, base: number) {
  const point = offset(rubicutaRampFoot, 0.39, 1.04)
  const sign = guideSign({
    label: 'Terrasses de Rubicuta',
    arrow: '↑',
    width: 1.55,
    color: '#624c36',
  })
  sign.position.set(0.39, groundHeight(point) - base, 1.04)
  sign.rotation.y = Math.atan2(-direction.x, -direction.y)
  kit.root.add(sign)
}

export function buildRubicutaAscent() {
  const kit = atlasKit()
  const base = groundHeight(rubicutaRampFoot)
  kit.root.position.copy(worldPoint(rubicutaRampFoot, base))
  kit.root.name = 'Rampe pavée vers les terrasses de Rubicuta'
  kit.root.add(groundPaving({ center: rubicutaRampFoot, base }, road, stone))
  rampEdges(kit, base)
  terraceGuide(kit, base)
  return kit.root
}
