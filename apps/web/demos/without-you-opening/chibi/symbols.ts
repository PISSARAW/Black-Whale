import { chibi } from './portraits'
import { oval, path, smooth, spark, type Pen, type Point } from './ink'

type Symbol = { body: string; line?: string; tint?: string }
const symbols: Record<string, Symbol> = {
  door: {
    body: 'M-26 34V-9a26 26 0 0 1 52 0v43Z',
    line: 'M-17 29V-8Q0-43 17-8v37M9 8h5M-11-8L0 2l11-10',
    tint: '#c69173',
  },
  trap: {
    body: 'M-27 34V-9a27 27 0 0 1 54 0v43Z',
    line: 'M0-21V10M0 20v1M-22 28h44',
    tint: '#c98c9c',
  },
  harp: {
    body: 'M-26-26Q11-25 28-13Q24 14-3 32H-27Z',
    line: 'M-19-20v44M-9-19v42M1-16v31M11-11v16',
    tint: '#f0ca78',
  },
  heart: { body: 'M0 29Q-51-3-30-24Q-16-38 0-18Q16-38 30-24Q51-3 0 29Z', tint: '#eb9eac' },
  map: {
    body: 'M-34-25l25-7 19 8 26-9v58l-26 7-19-8-25 7Z',
    line: 'M-10-30v53M10-22v52M-26 17Q4 4 26-21',
    tint: '#e2c18d',
  },
  ear: {
    body: 'M-20 10Q-37-17-13-30Q12-45 28-22Q41-4 19 9Q4 17 5 29Q1 44-13 33Q-22 24-20 10Z',
    line: 'M-13 4Q-26-12-13-20Q3-28 12-16Q17-7 8-1Q-6 5-5 18',
    tint: '#eec0ad',
  },
  pulse: { body: 'M-38-7h16l9-13 12 38 10-52 9 36 10-9h11', tint: '#ed9aa5' },
  alert: { body: 'M0-35L39 33H-39Z', line: 'M0-16v25M0 19v1', tint: '#e9bd80' },
  flute: {
    body: 'M-35 16L25-22l11 13-61 40Z',
    line: 'M-18 15h1M-9 9h1M0 3h1M9-3h1M18-9h1',
    tint: '#aebeda',
  },
  tap: { body: 'M-32-3h3m9 0h14m13 0h3m10 0h15M-30 15h19m10 0h3m10 0h3m12 0h4' },
  shelf: {
    body: 'M-31-31h62v63h-62Z',
    line: 'M-31-8h62m-62 21h62M-23 27h14m-17-52v48',
    tint: '#d8ad90',
  },
  pin: {
    body: 'M0 36Q-48-9-27-24Q0-51 28-24Q48-9 0 36Z',
    line: 'M10-12a10 10 0 1 1-20 0a10 10 0 1 1 20 0Z',
    tint: '#e5a4b8',
  },
  clock: {
    body: 'M34 0a34 34 0 1 1-68 0a34 34 0 1 1 68 0Z',
    line: 'M0-24v26l18 9M-24 0h4M0 25v-4M24 0h-4',
    tint: '#f0d193',
  },
  score: {
    body: 'M-27-35h41l13 13v57h-54Z',
    line: 'M-14-16h25M-14-6h28M-14 4h28M-14 14h27',
    tint: '#fff5df',
  },
  speaker: {
    body: 'M-32-12h16l24-21v66L-16 12h-16Z',
    line: 'M18-14Q39 0 18 14M27-24Q60 0 27 24',
    tint: '#aabed2',
  },
  radar: {
    body: 'M33 0a33 33 0 1 1-66 0a33 33 0 1 1 66 0Z',
    line: 'M-21 0a21 21 0 1 0 42 0a21 21 0 1 0-42 0ZM-9 0a9 9 0 1 0 18 0a9 9 0 1 0-18 0ZM0 0l20-25',
    tint: '#a7ccbc',
  },
  bed: {
    body: 'M-33-6h66v30h-66Z',
    line: 'M-34-20v48m68-22v22M-27-6v-8h17v8M-7-6h39M-23 2h48',
    tint: '#c7b4dc',
  },
  ship: {
    body: 'M-42 9h82l-10 17h-53Z',
    line: 'M-25 9v-20h49V9m-32-20v-13h15v13M-36 33q12 5 24 0t24 0t23 0',
    tint: '#9ebbc6',
  },
  eye: {
    body: 'M-37 0Q0-38 37 0Q0 38-37 0Z',
    line: 'M10 0a10 10 0 1 1-20 0a10 10 0 1 1 20 0Z',
    tint: '#ead3e8',
  },
  deck: {
    body: 'M-32-26h64v13h-64Zm0 20h64v13h-64Zm0 20h64v13h-64Z',
    line: 'M-22-19H14M-22 1H14M-22 21H14',
    tint: '#abc5bf',
  },
  guard: {
    body: 'M-30-17q4-15 30-15t30 15l-7 13h-47Z',
    line: 'M-22-4v18q9 15 22 16q14-1 22-16V-4M-23 4h12m22 0h12',
    tint: '#a3a9c1',
  },
  phone: {
    body: 'M-30-24q7-12 17-2l9 10q2 4-3 9l-5 5q6 12 16 16l5-7q5-4 11-1l12 9q7 7-3 15Q9 41-12 17Q-36-5-30-24Z',
    tint: '#a9c6c1',
  },
  shield: {
    body: 'M0-34l30 12v18Q30 20 0 35Q-30 20-30-4v-18Z',
    line: 'M-14 0l10 11 20-22',
    tint: '#a9cbbb',
  },
  file: {
    body: 'M-34-22h26l7 8h35v40h-68Z',
    line: 'M-23-5h45M-23 6h45M-23 16h25',
    tint: '#e8c899',
  },
  aura: {
    body: 'M0-36Q45-19 31 17Q15 42 0 29Q-21 46-33 14Q-38-9-16-26Q-19-8-7-10Z',
    line: 'M0-3q20 12 5 30q-18-2-5-30Z',
    tint: '#bdaedb',
  },
  pod: {
    body: 'M-39 5q0-23 39-28Q36-19 41 5Q32 29 0 29Q-36 27-39 5Z',
    line: 'M3 5a11 11 0 1 1-22 0a11 11 0 1 1 22 0ZM16-16v38',
    tint: '#bac9d9',
  },
  lock: {
    body: 'M-25-6h50v36h-50Z',
    line: 'M-17-7v-10a17 17 0 0 1 34 0v10M0 9v9',
    tint: '#ddbd83',
  },
  letter: {
    body: 'M-34-24h68v48h-68Z',
    line: 'M-32-22L0 3l32-25M-32 22l22-18m42 18L10 4',
    tint: '#efcba5',
  },
  scales: {
    body: 'M-29 32h58M0 32V-30M-31-20h62M-19-20l-13 26h26ZM19-20L6 6h26Z',
    tint: '#f3d498',
  },
  crown: { body: 'M-33-21l16 18L0-29L17-3l16-18-7 44h-52Z', line: 'M-25 12h50', tint: '#ecc77b' },
  wall: {
    body: 'M-39-28h78v58h-78Z',
    line: 'M-39-9h78M-39 10h78M-11-28v19M16-9v19M-18 10v20',
    tint: '#afabc7',
  },
  switch: {
    body: 'M-25-34h50v68h-50Z',
    line: 'M-10 15h20m-16 8h12M9-11a9 9 0 1 1-18 0a9 9 0 1 1 18 0Z',
    tint: '#e3b0a9',
  },
  record: {
    body: 'M-31-25h62v50h-62Z',
    line: 'M0-13a13 13 0 1 1 0 26a13 13 0 1 1 0-26Z',
    tint: '#e6a4b1',
  },
  mark: {
    body: 'M0-33L10-12L31-17L21 2L34 18L10 17L0 35L-10 17L-34 18L-21 2l-10-19l21 5Z',
    line: 'M-7-7L9 12M8-9L-8 11',
    tint: '#cd93b7',
  },
  charm: {
    body: 'M-20-28h40l6 54Q0 40-26 26Z',
    line: 'M0-28q-20-25 0-25q19 0 0 25m-9 16h18M-9 0h18M-7 12h14',
    tint: '#e7a489',
  },
  bell: {
    body: 'M-32 20q13-10 13-29a19 19 0 0 1 38 0q0 19 13 29Z',
    line: 'M-8 25q8 14 16 0M0-31v-7',
    tint: '#deb976',
  },
}

function token(pen: Pen, item: { at: Point; code: string; time: number; beat: number }) {
  const { at, code, time, beat } = item
  if (code.startsWith('@')) {
    chibi(pen, { actor: code.slice(1), at, time, scale: 0.97, gesture: beat * 0.62 })
    return
  }
  if (code === 'spark') {
    spark(pen, at, { size: 31 + 4 * beat, fill: '#bd799e' })
    return
  }
  const icon = symbols[code]
  if (!icon) {
    pen.font = code.startsWith('#') ? 'bold 36px Arial' : 'bold 43px Arial'
    pen.textBaseline = 'middle'
    pen.textAlign = 'center'
    pen.fillStyle = code === '×' || code === '?' ? '#a25771' : '#795d84'
    pen.fillText(code.replace(/^#/, ''), ...at)
    return
  }
  pen.save()
  pen.translate(...at)
  const snap = 1 + beat * 0.1
  pen.scale(snap, snap)
  pen.rotate(0.04 * beat * Math.sin(time * 7))
  const strokeOnly = ['pulse', 'tap', 'scales'].includes(code)
  path(pen, icon.body, { fill: strokeOnly ? undefined : icon.tint, width: strokeOnly ? 4.5 : 2.3 })
  if (icon.line) path(pen, icon.line, { width: 2.1 })
  pen.restore()
}

export function diagram(
  pen: Pen,
  { track, at, time, still }: { track: string[]; at: Point; time: number; still: boolean },
) {
  const spread = track.length > 3 ? 80 : 93
  const movement = still ? 1 : 0.75
  for (const [i, code] of track.entries()) {
    const comes = smooth(i * 0.18, i * 0.18 + 0.62, time)
    const active = Math.sin(Math.PI * comes) * movement
    const x = at[0] + (i - (track.length - 1) * 0.5) * spread
    pen.save()
    pen.globalAlpha *= 0.28 + 0.72 * comes
    token(pen, { at: [x - 9 * (1 - comes), at[1] - 3 * active], code, time, beat: active })
    if (i === track.length - 1 && active > 0.2 && !still) {
      oval(pen, [x + 39, at[1] - 30], { rx: 3 * active, ry: 3 * active, fill: '#a0689b' })
      spark(pen, [x + 36, at[1] - 28], { size: 10 * active, fill: '#82578d' })
    }
    pen.restore()
  }
}
