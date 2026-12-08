export interface Cue {
  start: number
  stop: number
  id: string
  move: 'push' | 'pull' | 'left' | 'right' | 'fly'
  color?: string
  name?: string
  title?: boolean
}

export const duration = 52
const sections: Array<[number, string, Cue['move'], string?, boolean?]> = [
  [0, 'P2-04', 'fly'],
  [0.88, 'P3-05', 'push'],
  [2.07, 'P1-01', 'right', 'f4ab60'],
  [3.64, 'P2-05', 'left', 'ffd081'],
  [22.46, 'P2-06', 'push', 'f6ad58'],
  [23.17, 'P2-07', 'fly'],
  [24.42, 'P2-03', 'pull', 'f3bb76'],
  [25.54, 'P1-03', 'left', 'f29c49'],
  [26.56, 'P1-07', 'right'],
  [27.46, 'P2-04', 'fly'],
  [28.42, 'P3-07', 'pull', 'ed604a'],
  [29.48, 'P1-05', 'push', 'ee6ba6'],
  [29.86, 'P3-04', 'right', '5baafa'],
  [30.24, 'P1-09', 'pull', 'fbc940'],
  [30.65, 'P3-02', 'left', 'e96045'],
  [31.52, 'P2-08', 'push', 'edb075'],
  [34.56, 'P3-08', 'fly'],
  [36.03, 'P3-06', 'push'],
  [37.25, 'P3-09', 'fly', 'f0bb70'],
  [40.37, 'P2-02', 'right'],
  [41.55, 'P3-07', 'left', '73cec0'],
  [43.16, 'P2-07', 'fly', 'fcce7d'],
  [45.03, 'P2-09', 'push'],
  [46.43, 'P3-09', 'pull', 'ffd982'],
  [48.21, 'P2-09', 'push', 'ffe296', true],
]

export const cleanerProfiles = [
  ['RED', 'e44948', 'P3-01', 'P3-02'],
  ['PINK', 'eb5793', 'P1-04', 'P1-05'],
  ['BLUE', '348ff4', 'P3-03', 'P3-04'],
  ['YELLOW', 'f1b83d', 'P1-08', 'P1-09'],
  ['GREEN', '32b7a3', 'P2-01', 'P2-02'],
  ['PURPLE', '9161df', 'P1-06', 'P1-07'],
  ['ORANGE', 'f48636', 'P1-02', 'P1-03'],
] as const

const points: Omit<Cue, 'stop'>[] = sections.map(([start, id, move, color, title]) => ({
  start,
  id,
  move,
  color,
  title,
}))
cleanerProfiles.forEach(([name, color, civil, suit], i) => {
  const start = 4.55 + (i * (22.46 - 4.55)) / cleanerProfiles.length
  points.push(
    { start, id: civil, move: i % 2 ? 'right' : 'push', color, name },
    { start: start + 1.43, id: suit, move: i % 2 ? 'left' : 'pull', color, name },
  )
})
points.sort((a, b) => a.start - b.start)
export const cues: Cue[] = points.map((cue, i) => ({
  ...cue,
  stop: points[i + 1]?.start ?? duration,
}))
