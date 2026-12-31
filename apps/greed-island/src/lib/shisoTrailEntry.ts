import { shisoMarketGate } from '@black-whale/island-kit/geography'
import { offset } from '@black-whale/island-kit/placeLayout'

export const shisoMarketPosts = [-1.12, 1.12].map((side) => offset(shisoMarketGate, side, 0))

export const shisoMarketPier = { width: 0.41, depth: 0.49, height: 2.92 }
