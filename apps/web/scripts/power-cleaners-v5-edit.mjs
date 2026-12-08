const shot = (name, start, { end, from, to }) => ({
  name,
  start,
  end,
  source: [
    [start, from],
    [end, to],
  ],
})
const retime = (name, source) => ({ name, start: source[0][0], end: source.at(-1)[0], source })
const plot = (start, end, { from, to }) => shot('plot', start, { end, from, to })

export const revision5 = {
  duration: 250,
  ranges: [
    shot('opening', 0, { end: 5, from: 0, to: 2.4 }),
    retime('plot', [
      [5, 8],
      [19.8, 12.0],
      [24.9, 20.25],
      [30, 27],
    ]),
    retime('trap', [
      [30, 4.32],
      [40.3, 10.71],
      [42.15, 13.42],
      [45.45, 16.54],
      [51, 19.95],
    ]),
    shot('chase', 51, { end: 62.8, from: 7.7, to: 19.95 }),
    retime('cliff', [
      [62.8, 5.04],
      [68, 7.91],
      [72.05, 10.19],
      [75, 15.92],
    ]),
    plot(75, 85.65, { from: 85.41, to: 94.24 }),
    plot(85.65, 90.28, { from: 94.25, to: 96.99 }),
    shot('reveal', 90.28, { end: 96.05, from: 1.59, to: 8.22 }),
    plot(96.05, 100.9, { from: 116.9, to: 120.85 }),
    shot('return', 100.9, { end: 108, from: 6.8, to: 13.95 }),
    retime('plot', [
      [108, 112],
      [113.1, 115.1],
      [117, 118.45],
      [123.8, 123.1],
      [136, 133.24],
    ]),
    shot('action', 136, { end: 139.06, from: 131.82, to: 134.05 }),
    shot('action', 139.06, { end: 141.08, from: 134.69, to: 135.32 }),
    shot('return', 141.08, { end: 144.2, from: 17.75, to: 19.2 }),
    shot('action', 144.2, { end: 154, from: 134.69, to: 136.965 }),
    retime('action', [
      [154, 137],
      [171.9, 157],
      [175.35, 162],
      [178, 163.95],
      [180, 166],
    ]),
    retime('action', [
      [180, 166],
      [185.2, 169.6],
      [188.75, 175.8],
      [193.6, 179.56],
      [198.8, 184.3],
    ]),
    plot(198.8, 205, { from: 198.5, to: 202.01 }),
    plot(205, 208.7, { from: 202.03, to: 206.99 }),
    plot(208.7, 214, { from: 208.7, to: 214 }),
    shot('action', 214, { end: 216, from: 190.1, to: 191.99 }),
    retime('fusion', [
      [216, 0],
      [219.12, 3.58],
      [232.22, 7.72],
      [235.7, 12.51],
    ]),
    plot(235.7, 238, { from: 198.51, to: 201.99 }),
    plot(238, 240, { from: 235.7, to: 238.03 }),
    plot(240, 250, { from: 240, to: 250 }),
  ],
  previewTimes: [
    0, 7.5, 13, 17.2, 19.98, 25.3, 28.9, 33, 41.2, 45.9, 48.8, 58.2, 65.3, 72.8, 79.6, 84.9, 87.6,
    95.1, 98.6, 105.3, 111.4, 113.32, 117.9, 124.6, 129, 131.4, 134.2, 136.4, 138.9, 142.5, 147.4,
    152.5, 155.7, 158.04, 160.28, 163.61, 165.84, 168.04, 170.32, 174.8, 177.75, 178.32, 180.5,
    188.9, 196.2, 201.25, 206.3, 209.6, 212.75, 216.89, 222.3, 231.6, 232.55, 233.4, 236.44, 238.71,
    240.8, 245.4, 249.5,
  ],
}

export const polishedV5 = {
  ...revision5,
  ranges: [
    ...revision5.ranges.filter(({ end }) => end <= 139.06),
    { name: 'staging', start: 139.06, end: 198.8 },
    plot(198.8, 201.25, { from: 198.5, to: 199.9 }),
    { name: 'staging', start: 201.25, end: 202.85 },
    plot(202.85, 205, { from: 200.14, to: 202.01 }),
    ...revision5.ranges.filter(({ start, end }) => start >= 205 && end <= 208.7),
    { name: 'staging', start: 208.7, end: 235.7 },
    ...revision5.ranges.filter(({ start }) => start >= 235.7),
  ],
}
