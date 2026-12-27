export function roadside({
  SetBuilder,
  road,
  time,
  bend,
  cos,
  grassTuft,
  end,
  addTree,
  sin,
  home,
  w,
}) {
  const b = new SetBuilder(),
    mid = road(time),
    river = road(87),
    tree = road(145)
  const wood = 0x613e28
  b.block(0x899354, 0, -0.17, mid, 125, 0.31, 142)
  for (let i = Math.floor(mid) - 44; i <= mid + 49; i++) {
    const x = bend(i),
      seed = Math.abs(i * 11213 + 517)
    b.seed = seed
    b.block(0xb79a73, x, -0.051, i, 5.51, 0.1, 1.28, [
      0,
      Math.atan(0.096 * cos(i * 0.156) + 0.08 * cos(i * 0.31)),
      0,
    ])
    for (let k = 0; k < 12; k++) {
      const d = k % 2 ? 1 : -1,
        r = 2.65 + b.rand() * 3.4
      grassTuft(b, [x + d * r, 0.003, i + b.rand()], seed + k * 51)
      b.stone(
        k % 3 ? 0xa28763 : 0xd9bf93,
        x + (b.rand() - 0.5) * 5,
        0.002,
        i + b.rand(),
        0.022 + b.rand() * 0.066,
        0.013,
        0.043,
      )
    }
    for (const d of [-1, 1]) {
      const open =
        (i > road(62) && i < road(113)) || (i > road(138) && i < road(157)) || i > road(265)
      if (i % 4 === 0 && !open && i > road(38) && i < end - 16) {
        addTree(
          b,
          {
            x: x + d * (4.7 + b.rand() * 2),
            z: i,
            radius: 0.28 + 0.25 * b.rand(),
            height: 9 + b.rand() * 5,
            seed: seed + d,
          },
          () => 0,
        )
      }
      if (i % 5 === 0 && i < end - 15)
        for (let k = 0; k < 2; k++) {
          const X = x + d * (open ? 21 + k * 6 : 9 + b.rand() * 7)
          addTree(
            b,
            {
              x: X,
              z: i + b.rand() * 3,
              radius: 0.33 + b.rand() * 0.33,
              height: 8 + b.rand() * 8,
              seed: seed + k + d,
            },
            () => 0,
          )
        }
      if (i % 3 === 0)
        b.stone(
          i % 2 ? 0x85826b : 0x626950,
          x + d * (3.52 + b.rand() * 1.23),
          0.08,
          i,
          0.26 + b.rand() * 0.42,
          0.23 + b.rand() * 0.45,
          0.45,
        )
    }
  }
  for (const d of [-1, 1])
    for (let i = -4; i <= 4; i++)
      b.stone(
        i % 2 ? 0x708586 : 0x829688,
        d * (35 + 3 * cos(i)),
        0,
        mid + i * 13,
        15,
        12 + 6 * cos(i * 17),
        19,
        1,
      )
  if (Math.abs(mid - river) < 48) {
    b.block(0x599a9d, 7.61, 0.006, river, 6.43, 0.017, 63)
    for (let j = 0; j < 180; j++)
      b.block(
        0xb1d5be,
        4.6 + 6 * b.rand(),
        0.017,
        river + 58 * (b.rand() - 0.5),
        0.016,
        0.005,
        0.14 + 0.72 * b.rand(),
      )
    for (let j = 0; j < 22; j++)
      b.stone(0x736d59, 10.64, 0.15, river + j * 2.7 - 29, 0.66, 0.68, 1.37)
  }
  if (Math.abs(mid - tree) < 58) {
    addTree(b, { x: bend(tree) - 4.5, z: tree, height: 17, radius: 1, seed: 42 }, () => 0)
    for (let i = 0; i < 18; i++)
      b.stone(
        i % 2 ? 0xb45d28 : 0xd59531,
        -4.5 + 3 * cos(i * 8),
        10 + 1.6 * sin(i),
        tree + 3 * sin(i * 8),
        2.6,
        2.4,
        2.96,
        1,
      )
    const z = road(133.2)
    b.beam(wood, [-5, 4.16, z], [1.7, 3.14, z], 0.148)
    for (let j = 0; j < 12; j++)
      b.stone(
        j % 2 ? 0x58723c : 0x72873c,
        -2 + j * 0.35,
        3.7 + 0.23 * sin(j),
        z,
        0.63,
        0.36,
        0.53,
        1,
      )
  }
  if (time < 61)
    for (let j = 0; j < 4; j++)
      b.block(wood, -1.69 - 0.23 * j, 0.34 - 0.085 * j, -0.58, 0.24, 0.68 - 0.17 * j, 1.17)
  if (time < 61)
    for (const d of [-1, 1]) home(w, d * 4.85, -6, 1, -d * 0.6, d === 1 ? 0x407471 : 0x924637)
  if (time > 255) {
    b.block(wood, -0.54, 0.34, end + 2.01, 0.57, 0.68, 0.38)
    b.block(0xb28152, -0.54, 0.69, end + 2.01, 0.61, 0.038, 0.41)
    for (const d of [-1, 1])
      for (let j = 0; j < 9; j++) {
        const x = d * (7 + (j % 3) * 5),
          z = end + 8 + Math.floor(j / 3) * 8,
          h = 3 + (j % 4) * 1.6
        b.block(j % 2 ? 0xd4ad84 : 0xd9c4a0, x, h / 2, z, 4.85, h, 5.24)
        b.block(0x775c44, x, h, z, 5.04, 0.24, 5.51)
        for (let k = 0; k < 3; k++)
          for (let y = 1.6; y < h; y += 2.1)
            b.block(0x3e5360, x + (k - 1) * 1.44, y, z - 2.64, 0.81, 0.94, 0.096)
      }
    for (const d of [-1, 1])
      for (let i = 0; i < 7; i++) {
        if (d === -1 && i >= 4) continue
        const z = end - 10 + 2 * i
        b.post(wood, d * 3.4, 0.74, z, 0.082, 1.49)
        for (const y of [0.48, 1.14]) b.block(0x886141, d * 3.4, y, z + 1, 0.083, 0.12, 2.14)
      }
    for (const k of [-1, 1]) b.post(wood, k * 4.68, 1.72, end + 5, 0.11, 3.44)
    for (const d of [-1, 1])
      b.block(0x884735, 0, 3.65, end + 5 + d * 1.03, 10, 0.12, 2.44, [d * 0.34, 0, 0])
    for (let j = 0; j < 4; j++)
      b.block(wood, 2.08 + 0.23 * j, 0.34 - 0.085 * j, end - 0.2, 0.24, 0.68 - 0.17 * j, 1.82)
  }
  b.mount(w, 'Route · Lukso – Nancha')
}
