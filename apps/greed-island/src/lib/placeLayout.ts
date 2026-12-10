import { antokiba, aspect, firstHalt, limeiro, masadora, shiso, type Point } from './geography'

export function offset(point: Point, x: number, z: number) {
  return { x: point.x + x, y: point.y + z * aspect }
}

export const firstHaltRestArea = offset(firstHalt, 0.94, -0.17)

export const shisoTower = offset(shiso, 6, 3.6)
export const antokibaCard = offset(antokiba, 0, -0.5)
export const masadoraCard = offset(masadora, 0, -1)
export const castleGate = offset(limeiro, 0, -6.5)
export const castleGoal = offset(castleGate, 0, -7)
export const practiceField = offset(shiso, -7, -1)
export const practiceOpponent = offset(practiceField, -2, -1.6)

export const stoneSquares = [antokiba, masadora, limeiro]
