import raw from './cues.json'
import { cream, ink, mint, rose, smooth, spark, type Pen, type Point } from './ink'
import { chibi } from './portraits'
import { diagram } from './symbols'

type Row = { actor: string; title: string; note: string; track: string[] }
type Plate = { title: string; rows: Row[] }
type Cue = Plate & {
  id: string
  start: number
  end: number
  tone?: 'still'
  status?: string
  changes?: (Plate & { at: number })[]
}
type Beat = { time: number; still: boolean; checked: boolean }
type Text = { at: Point; text: string; font: string; width?: number; colour?: string }
const width = 1440
const height = 646
const canvas = document.createElement('canvas')
canvas.width = width
canvas.height = height
document.body.append(canvas)
const pen = canvas.getContext('2d', { alpha: false })!
const cues = new Map((raw as Cue[]).map((cue) => [cue.id, cue]))

function text(pen: Pen, { at, text: value, font, colour = ink, width }: Text) {
  pen.font = font
  pen.fillStyle = colour
  pen.textAlign = 'left'
  pen.textBaseline = 'middle'
  if (width === undefined) pen.fillText(value, ...at)
  else pen.fillText(value, ...at, width)
}

function backdrop(still: boolean) {
  const surface = document.createElement('canvas')
  surface.width = width
  surface.height = height
  const ink = surface.getContext('2d')!
  const sky = ink.createRadialGradient(700, 293, 38, 713, 324, 770)
  sky.addColorStop(0, still ? '#383e56' : '#514660')
  sky.addColorStop(1, still ? '#161a27' : '#191a30')
  ink.fillStyle = sky
  ink.fillRect(0, 0, width, height)
  for (let i = 0; i < (still ? 155 : 405); i++) {
    ink.fillStyle = i % 4 ? '#fff0df1e' : '#ecc3e22f'
    ink.fillRect((i * 139 + (i % 19)) % width, (i * 73) % height, 1 + (i % 7 === 0 ? 1 : 0), 1)
  }
  return surface
}
const sky = { normal: backdrop(false), still: backdrop(true) }

function status(marker: string) {
  const font = 'bold 21px Arial'
  pen.font = font
  const w = Math.ceil(pen.measureText(marker).width + 40)
  const x = 1304 - w
  pen.beginPath()
  pen.roundRect(x, 87, w, 40, 13)
  pen.fillStyle = '#f4d6b724'
  pen.fill()
  pen.strokeStyle = '#e6c19e77'
  pen.lineWidth = 1.4
  pen.stroke()
  text(pen, { at: [x + 20, 108], text: marker, font, colour: '#efd8c1' })
  return x - 200
}

function heading(title: string, beat: Beat, label?: string) {
  pen.drawImage(beat.still ? sky.still : sky.normal, 0, 0)
  spark(pen, [141, 107], { size: 20, fill: beat.still ? '#bfc8df' : '#f3c9dd' })
  if (!beat.still && !label) {
    spark(pen, [1254, 107], { size: 20 + 2 * Math.sin(beat.time * 2.4), fill: '#b9e0d8' })
    spark(pen, [1291, 80], { size: 8, fill: '#f1db9f' })
  }
  const max = label ? status(label) : 1017
  text(pen, { at: [192, 107], text: title, font: 'bold 56px Georgia', colour: cream, width: max })
}

function wrapped(pen: Pen, content: string, y: number) {
  pen.font = '29px Arial'
  const words = content.split(' ')
  const lines = ['']
  for (const word of words) {
    const current = lines.at(-1)!
    const combined = current ? current + ' ' + word : word
    if (current && pen.measureText(combined).width > 630) lines.push(word)
    else lines[lines.length - 1] = combined
  }
  lines.forEach((line, index) =>
    text(pen, {
      at: [316, y + index * 34],
      text: line,
      font: '29px Arial',
      width: 630,
    }),
  )
}

function panel(row: Row, index: number, beat: Beat) {
  const { time, still, checked } = beat
  const start = index * 0.16
  const lifted = time - start
  const gesture = Math.sin(Math.PI * smooth(0.04, 1.21, lifted)) * (still ? 0.12 : 0.82)
  const reveal = smooth(0.03, 0.34, lifted)
  const y = 169 + 190 * index
  pen.save()
  pen.globalAlpha = 0.77 + 0.23 * reveal
  pen.translate(0, (1 - reveal) * 6)
  pen.shadowColor = '#0c091a72'
  pen.shadowOffsetY = 9
  pen.shadowBlur = 18
  pen.beginPath()
  pen.roundRect(124, y, 1192, 166, 26)
  pen.fillStyle = still ? ['#dfdbe6', '#d7e0e4'][index]! : [rose, mint][index]!
  pen.fill()
  pen.shadowColor = 'transparent'
  pen.strokeStyle = '#fff1e5'
  pen.lineWidth = 2
  pen.stroke()
  chibi(pen, {
    actor: row.actor,
    at: [216, y + 75],
    time,
    scale: 1.36,
    gesture,
    worried: checked || still,
  })
  text(pen, { at: [316, y + 51], text: row.title, font: 'bold 35px Arial', width: 655 })
  wrapped(pen, row.note, y + 99)
  diagram(pen, { track: row.track, at: [1137, y + 79], time: lifted, still })
  pen.restore()
}

function choose(cue: Cue, time: number) {
  return (cue.changes ?? []).findLast(({ at }) => time >= at)
}

function draw(id: string, frame: number) {
  const cue = cues.get(id)
  if (!cue) throw Error('Unknown animated explanation ' + id)
  const time = frame / 24
  const current = choose(cue, time)
  const beat = {
    time: time - (current?.at ?? 0),
    still: cue.tone === 'still',
    checked: Boolean(cue.status),
  }
  heading(current?.title ?? cue.title, beat, cue.status)
  ;(current?.rows ?? cue.rows).forEach((row, index) => panel(row, index, beat))
}

Object.assign(window, {
  chibi: {
    jpeg(id: string, frame: number) {
      draw(id, frame)
      return canvas.toDataURL('image/jpeg', 0.94).split(',')[1]
    },
  },
})
