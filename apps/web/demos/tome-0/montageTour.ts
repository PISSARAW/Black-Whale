import continuity from './reperes.tsv?raw'
import timing from './montage.tsv?raw'

// Anchor, frames at 24 fps, shot, Tour blocking, focus movement.
type Addition = [string, number, string, string, string?]
const inserts: Addition[] = [
  ['P03.01', 42, 'La conversation reprend', 'UVd -23 3 1.78 uneasy basket V:smile:turn', 'V'],
  ['P04.03', 32, 'Pairo reconnaît sa voix', 'Pc 36 -4 1.78 grin turn', 'P'],
  ['P08.05', 35, 'Le geste enfin compris', 'KPu -18 13 1.78 alert lean P:surprise:turn', 'K'],
  ['P09.02', 42, 'Meteor City · Dino Hunter', 'book'],
  ['P09.02', 84, 'Meteor City · Le rêve de Sheila', 'street'],
  ['P10.04', 52, 'Deux rôles, une lectrice', 'Sc -19 6 1.78 talk', 'S'],
  ['P10.04', 58, 'Meteor City · Au micro', 'mic'],
  ['P10.04', 48, 'La réponse de Sheila', 'Sc 28 1 1.78 grin', 'S'],
  ['P10.04', 46, 'Pairo donne le départ', 'V 0 0 1.78 S:smile K:delighted P:focused', 'page'],
  ['P16.07', 40, 'La répartie de sa mère', 'FMd 23 2 1.78 skeptical M:grin', 'F'],
  ['P22.03', 36, 'Tous les regards vers le fond', 'NBCDu -13 3 1.95 surprise D:alarm', 'turn'],
  ['P24.05', 30, 'Kurapika retire sa main', 'Kc -23 12 1.78 soft reach', 'withdraw'],
  ['P26.04', 42, 'Du doigt sur la carte', 'V 0 0 1.78 K:reading P:talk', 'map'],
  ['P26.07', 60, 'Le poids de Pairo', 'V 0 0 1.78 K:soft P:sleep', 'ride'],
  ['P27.05', 28, 'La prise au bord du vide', 'grip'],
  ['P30.01', 54, 'À hauteur des étals', 'V -15 -3 1.78', 'market'],
  ['P30.04', 39, 'Le temps de repartir', 'PKd 27 2 1.78 focused K:delighted', 'K'],
  ['P37.06', 44, 'La dernière pièce', 'V 0 0 1.78 W:soft', 'coin'],
  ['P37.07', 37, 'Derrière les lunettes', 'Wf 14 2 1.78 uneasy', 'W'],
  ['P38.03', 43, 'Le chemin du retour', 'V -15 5 1.78 P:talk K:smile', 'P'],
  ['P48.01', 26, 'La même main', 'grip'],
  ['P51.04', 36, 'L’embarras retombe', 'KPu 19 2 1.78 uneasy P:soft', 'K'],
  ['P53.04', 42, 'Faire bloc', 'PKd 31 2 1.78 serious K:stunned', 'P'],
  ['P55.07', 38, 'Pairo attend sa réaction', 'Pc -28 6 1.78 sly turn', 'P'],
  ['P57.04', 46, 'Le dossier déjà prêt', 'Kc 34 8 1.78 touched', 'K'],
  ['P58.02', 51, 'Les derniers conseils', 'FMd -21 0 1.78 talk M:smile', 'M'],
  ['P59.03', 40, 'Le roman entre eux', 'PKd -34 4 1.78 smile K:curious', 'K'],
  ['P61.03', 45, 'La main dans le lointain', 'Pc 18 -5 1.78 delighted wave', 'wave'],
  ['P25.02', 36, 'Pairo écoute la dernière consigne', 'Pc -28 6 1.78 focused', 'P'],
  ['P32.05', 28, 'Kurapika repère Pairo à terre', 'Kf 26 6 1.78 alarm', 'lookDown'],
  ['P35.03', 33, 'Les yeux de Kurapika suivent les pièces', 'Ke -8 3 1.78 tense', 'lookDown'],
  ['P55.08', 36, 'Pairo observe la fiole tombée', 'Pc 23 7 1.78 thoughtful', 'lookDown'],
  ['P56.03', 76, 'Le clan réuni autour des enfants', 'V 0 0 1.78', 'assembly'],
  ['P63.03', 144, 'Le corps du doyen · le message', 'epilogue'],
]
const parse = (s: string) =>
  s
    .trim()
    .split(/\r?\n/)
    .slice(1)
    .map((l) => l.split('\t'))
const source = parse(continuity)
const times = parse(timing)
export const additionsByRef = new Map<string, Addition>()
export const frames: number[] = []
export const rows = source.flatMap((row, i) => {
  const t = times[i]
  if (t[0] !== row[0]) throw Error(row[0])
  frames.push(+t[4] - +t[3])
  return [
    row,
    ...inserts
      .filter((a) => a[0] === row[0])
      .map((a, j) => {
        const ref = a[0] + '-' + String.fromCharCode(65 + j)
        additionsByRef.set(ref, a)
        frames.push(a[1])
        return [
          ref,
          a[3] === 'epilogue' ? 'doyen' : a[4] === 'assembly' ? 'reussite' : row[1],
          'Interplan',
          a[2],
        ]
      }),
  ]
})
if (additionsByRef.size !== inserts.length || source.length !== 379)
  throw Error('Montage incomplet')
const starts = [0]
for (const length of frames) starts.push(starts[starts.length - 1] + length)
export const seconds = (i: number) => starts[i] / 24
export const total = seconds(rows.length)
const locate = (ref: string) => {
  const i = rows.findIndex((r) => r[0] === ref)
  if (i < 0) throw Error(ref)
  return seconds(i)
}
const music: [string, string, string, number][] = [
  ['P02.06', 'P04.01', '01', 0],
  ['P04.02', 'P05.02', '04', 0],
  ['P07.01', 'P08.01', '03', 0],
  ['P09.02', 'P09.05', '05', 0],
  ['P09.05', 'P10.04-A', '06', 0],
  ['P10.04-A', 'P11.01', '05', 18],
  ['P12.05', 'P14.01', '03', 9],
  ['P16.02', 'P16.08', '02', 12],
  ['P22.01', 'P22.03', '02', 0],
  ['P23.01', 'P23.06', '04', 7],
  ['P25.04', 'P27.01', '09', 0],
  ['P28.04', 'P30.01', '09', 56],
  ['P30.01', 'P32.01', '11', 0],
  ['P33.01', 'P35.02', '12', 0],
  ['P38.01', 'P38.05', '11', 49],
  ['P39.01', 'P40.01', '12', 19],
  ['P43.02', 'P48.01', '13', 0],
  ['P54.01', 'P55.01', '09', 94],
  ['P55.06', 'P56.03', '04', 21],
  ['P56.03', 'P57.02', '02', 34],
  ['P57.03', 'P57.04', '18', 0],
  ['P58.01', 'P59.01', '01', 23],
  ['P59.03', 'P59.08', '05', 9],
  ['P61.02', 'P62.03', '17', 0],
]
const cues = music.map(([a, b, id, offset]) => ({ start: locate(a), end: locate(b), id, offset }))
const audio = new Audio()
let active: (typeof cues)[number] | undefined
export function score(t: number, playing: boolean, muted: boolean) {
  const cue = cues.find((c) => t >= c.start && t < c.end)
  if (!playing || !cue) {
    audio.pause()
    active = undefined
    return
  }
  audio.muted = muted
  audio.volume = 0.65 * Math.min(1, (t - cue.start) / 0.45, (cue.end - t) / 0.8)
  const position = t - cue.start + cue.offset
  if (active !== cue) {
    active = cue
    audio.src = new URL(`./score/${cue.id}.mp3`, import.meta.url).href
    audio.currentTime = position
    audio.play().catch((e) => {
      if (e.name !== 'AbortError')
        document.querySelector('#sound')!.textContent = 'Audio indisponible'
    })
  } else if (audio.readyState >= 2 && Math.abs(audio.currentTime - position) > 0.38)
    audio.currentTime = position
}
