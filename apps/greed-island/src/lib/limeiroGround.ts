export function limeiroGround(x: number, z: number) {
  const hill = 10.1 * Math.exp(-(((x - 1) / 17) ** 2 + ((z + 15) / 10.2) ** 2))
  const terrace = 1.4 * Math.exp(-((z / 13) ** 2)) * (1 - 0.26 * Math.cos(x * 0.24))
  return hill + terrace + 0.15 * Math.sin(x * 0.39 + z * 0.43)
}
