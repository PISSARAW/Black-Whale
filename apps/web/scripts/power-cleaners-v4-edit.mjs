const shot = (name, start, end, from, to) => ({ name, start, end, source: [[start, from], [end, to]] })
const plot = (start, end) => ({ name: 'plot', start, end })

export const revision4 = {
  duration: 250,
  ranges: [
    shot('opening', 0, 8, 0, 6.25),
    plot(8, 27),
    shot('trap', 27, 49, 4.32, 19.95),
    shot('chase', 49, 60, 7.7, 19.95),
    { name: 'cliff', start: 60, end: 79, source: [[60, 2.84], [62.10, 5.18], [67.6, 10.02], [75.4, 17.10], [79, 19.95]] },
    shot('reveal', 79, 85.4, 0, 8.20),
    plot(85.4, 97),
    shot('reveal', 97, 106.8, 1.59, 8.22),
    shot('return', 106.8, 112, 6.8, 13.95),
    plot(112, 137.25),
    shot('return', 137.25, 139.08, 17.75, 19.9),
    shot('assemble', 139.08, 141.58, 1.35, 3.18),
    plot(141.58, 147),
    shot('action', 147, 176, 137, 166),
    { name: 'action', start: 176, end: 198.5, source: [[176, 166], [181.1, 169.6], [186.68, 173.7], [188.3, 176.22], [198.5, 184.3]] },
    plot(198.5, 207),
    shot('action', 207, 212.5, 185.1, 189.4),
    plot(212.5, 214),
    shot('action', 214, 215, 190.1, 191.99),
    { name: 'fusion', start: 215, end: 231, source: [[215, 0], [219.1, 3.58], [226.45, 7.72], [231, 12.51]] },
    plot(231, 250),
  ],
  previewTimes: [
    0, 5, 9.5, 12.15, 15, 19, 23.8, 31, 40, 45, 51, 56, 63, 72, 81, 87.6, 91.9, 94.7, 99.1, 108.5,
    113.1, 115.29, 119.5, 123.7, 127.9, 130.4, 132.4, 134, 135.5, 138.3, 140.2, 143.5, 146,
    148.9, 151.35, 153.7, 157.65, 160, 162.8, 165.15, 168.2, 173.7, 174.35, 177, 182.3, 190, 200,
    205.5, 208, 212.83, 216.45, 221, 227.1, 230.3, 231.6, 234.8, 237.8, 242, 245.85, 248.5,
  ],
}

export const finishedV4 = {
  ...revision4,
  ranges: revision4.ranges.flatMap((range) => {
    if (range.name === 'reveal' && range.start === 97)
      return [shot('reveal', 97, 103.5, 1.59, 8.22), plot(103.5, 106.8)]
    if (range.name === 'return' && range.start === 106.8)
      return [shot('return', 106.8, 112, 7.08, 13.95)]
    if (range.name === 'plot' && range.start === 112)
      return [plot(112, 133.25), shot('action', 133.25, 137.25, 131.82, 134.07)]
    if (range.name === 'return' && range.start === 137.25)
      return [shot('return', 137.25, 139.08, 17.75, 19.19)]
    if (range.name === 'plot' && range.start === 141.58)
      return [shot('action', 141.58, 147, 134.70, 136.965)]
    if (range.name === 'fusion')
      return [{ ...range, end: 233.5, source: [[215, 0], [218.45, 3.58], [226.45, 7.72], [233.5, 12.51]] }]
    if (range.start === 231) return [plot(233.5, 250)]
    return [range]
  }),
}
