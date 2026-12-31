const shot = (name, start, { end, from, to }) => ({
  name,
  start,
  end,
  source: [
    [start, from],
    [end, to],
  ],
})
const plot = (start, end) => ({ name: 'plot', start, end })

export const revision4 = {
  duration: 250,
  ranges: [
    shot('opening', 0, { end: 8, from: 0, to: 6.25 }),
    plot(8, 27),
    shot('trap', 27, { end: 49, from: 4.32, to: 19.95 }),
    shot('chase', 49, { end: 60, from: 7.7, to: 19.95 }),
    {
      name: 'cliff',
      start: 60,
      end: 79,
      source: [
        [60, 2.84],
        [62.1, 5.18],
        [67.6, 10.02],
        [75.4, 17.1],
        [79, 19.95],
      ],
    },
    shot('reveal', 79, { end: 85.4, from: 0, to: 8.2 }),
    plot(85.4, 97),
    shot('reveal', 97, { end: 106.8, from: 1.59, to: 8.22 }),
    shot('return', 106.8, { end: 112, from: 6.8, to: 13.95 }),
    plot(112, 137.25),
    shot('return', 137.25, { end: 139.08, from: 17.75, to: 19.9 }),
    shot('assemble', 139.08, { end: 141.58, from: 1.35, to: 3.18 }),
    plot(141.58, 147),
    shot('action', 147, { end: 176, from: 137, to: 166 }),
    {
      name: 'action',
      start: 176,
      end: 198.5,
      source: [
        [176, 166],
        [181.1, 169.6],
        [186.68, 173.7],
        [188.3, 176.22],
        [198.5, 184.3],
      ],
    },
    plot(198.5, 207),
    shot('action', 207, { end: 212.5, from: 185.1, to: 189.4 }),
    plot(212.5, 214),
    shot('action', 214, { end: 215, from: 190.1, to: 191.99 }),
    {
      name: 'fusion',
      start: 215,
      end: 231,
      source: [
        [215, 0],
        [219.1, 3.58],
        [226.45, 7.72],
        [231, 12.51],
      ],
    },
    plot(231, 250),
  ],
  previewTimes: [
    0, 5, 9.5, 12.15, 15, 19, 23.8, 31, 40, 45, 51, 56, 63, 72, 81, 87.6, 91.9, 94.7, 99.1, 108.5,
    113.1, 115.29, 119.5, 123.7, 127.9, 130.4, 132.4, 134, 135.5, 138.3, 140.2, 143.5, 146, 148.9,
    151.35, 153.7, 157.65, 160, 162.8, 165.15, 168.2, 173.7, 174.35, 177, 182.3, 190, 200, 205.5,
    208, 212.83, 216.45, 221, 227.1, 230.3, 231.6, 234.8, 237.8, 242, 245.85, 248.5,
  ],
}

function matchesShot(range, name, start) {
  return range.name === name && range.start === start
}

export const finishedV4 = {
  ...revision4,
  ranges: revision4.ranges.flatMap((range) => {
    if (matchesShot(range, 'reveal', 97))
      return [shot('reveal', 97, { end: 103.5, from: 1.59, to: 8.22 }), plot(103.5, 106.8)]
    if (matchesShot(range, 'return', 106.8))
      return [shot('return', 106.8, { end: 112, from: 7.08, to: 13.95 })]
    if (matchesShot(range, 'plot', 112))
      return [plot(112, 133.25), shot('action', 133.25, { end: 137.25, from: 131.82, to: 134.07 })]
    if (matchesShot(range, 'return', 137.25))
      return [shot('return', 137.25, { end: 139.08, from: 17.75, to: 19.19 })]
    if (matchesShot(range, 'plot', 141.58))
      return [shot('action', 141.58, { end: 147, from: 134.7, to: 136.965 })]
    if (range.name === 'fusion')
      return [
        {
          ...range,
          end: 233.5,
          source: [
            [215, 0],
            [218.45, 3.58],
            [226.45, 7.72],
            [233.5, 12.51],
          ],
        },
      ]
    if (range.start === 231) return [plot(233.5, 250)]
    return [range]
  }),
}
