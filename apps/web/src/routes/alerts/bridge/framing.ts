import { MathUtils } from 'three'

export function isPortrait(aspect: number) {
  return aspect < 0.86
}

export function bridgeFraming(aspect: number) {
  const portrait = isPortrait(aspect)
  return {
    portrait,
    pitch: portrait ? -0.218 : -0.136,
    fov: portrait ? MathUtils.clamp(35 / aspect, 54, 78) : MathUtils.clamp(66 / aspect, 45, 56),
  }
}
