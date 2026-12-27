// Frame the procession around the outer saddles. Keep vertical gait out of the camera.
export function convoy(...[aim, v, birds, side, height, depth, fov, advance = 0]) {
  if (birds.length !== 3 || new Set(birds).size !== 3) throw Error('Convoi incomplet')
  const [lead, first, last] = birds.map((b) => b.position)
  const target = lead.clone().lerp(last, 0.5).lerp(first, 0.17)
  target.y = 1.48
  target.z += advance
  aim(target.clone().add(v(side, height, depth)), target, fov)
}

// Both sides of the shopping trip use the same stalls, facing the gate.
export const stalls = [
  [-0.86, -9, 0],
  [1.18, -11.6, 0],
  [-2.25, -12.16, 0.16],
]
