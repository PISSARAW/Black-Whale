export function woodland({ SetBuilder, road, time, bend, cos, grassTuft, end, addTree, w }) {
  const b = new SetBuilder(),
    mid = road(time),
    _river = road(87),
    _tree = road(145)
  const _wood = 0x613e28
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
        i < 7 || Math.abs(i - road(29)) < 9 || i > end - 13 || (i > road(201) && i < road(219))
      if (i % 4 === 0 && !open && i > 5 && i < end - 10) {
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

  b.mount(w, 'Lukso · piste de retour')
}
