import { aspect, rockyArea, type Point } from '@black-whale/island-kit/geography'
import { offset } from '@black-whale/island-kit/placeLayout'
import { seededRandom } from './seededRandom'
import { coastDistance } from './terrainField'

export function rockyOutcrops() {
  const random = seededRandom(841)
  const outcrops = []
  for (const side of [-1, 1]) {
    for (let index = 0; index < 17; index++) {
      const point = offset(rockyArea, side * (3.3 + random() * 5), (index - 8) * 1.05)
      if (coastDistance(point) < 1) continue
      const height = 1.6 + random() * 4.3
      outcrops.push({
        point,
        height,
        width: 1 + random() * 1.8,
        depth: 1 + random() * 2.1,
        yaw: random() * Math.PI,
      })
    }
  }
  return outcrops
}

export function besideRock(
  point: Point,
  outcrops: ReturnType<typeof rockyOutcrops>,
  margin: number,
) {
  return outcrops.some((rock) => {
    const x = point.x - rock.point.x
    const z = (point.y - rock.point.y) / aspect
    const c = Math.cos(rock.yaw)
    const s = Math.sin(rock.yaw)
    return (
      ((x * c - z * s) / (rock.width + margin)) ** 2 +
        ((x * s + z * c) / (rock.depth + margin)) ** 2 <
      1
    )
  })
}
