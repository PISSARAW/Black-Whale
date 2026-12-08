import { existsSync } from 'node:fs'
import assert from 'node:assert/strict'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { execFileSync, spawn } from 'node:child_process'
import { once } from 'node:events'
import path from 'node:path'

const script = new URL('../src/lib/fighting/victory/', import.meta.url)
const timing = JSON.parse(await readFile(new URL('lynchFilmTiming.json', script), 'utf8'))
const dialogue = JSON.parse(await readFile(new URL('lynchFilmDialogue.json', script), 'utf8'))
const output = path.resolve('output/fighting-lynch-fatality')
const audioDir = path.resolve('apps/web/static/clash-victories')
await mkdir(output, { recursive: true })

async function run(command, args) {
  const process = spawn(command, args, { stdio: ['ignore', 'inherit', 'inherit'] })
  assert.equal((await once(process, 'exit'))[0], 0, command)
}
const delay = (frame) => `adelay=${Math.round((frame / 60) * 1000)}:all=1`
const durationOf = (file) =>
  Number(
    execFileSync('ffprobe', [
      '-v',
      'error',
      '-show_entries',
      'format=duration',
      '-of',
      'csv=p=0',
      file,
    ]),
  )
const mux = ['-hide_banner', '-loglevel', 'error', '-y']
const noise = ({ tone, volume, seconds, seed, filters, frame }) =>
  `anoisesrc=c=${tone}:a=${volume}:d=${seconds}:r=48000:seed=${seed},${filters},${delay(frame)}`

function soundtrack() {
  const musicLength = timing.reversal / 60
  const hits = [...timing.contacts, timing.reversedContact].flatMap((frame, i) => [
    `aevalsrc=0.41*sin(2*PI*(69*t-24*t*t))*exp(-24*t):s=48000:d=0.25,${delay(frame)}`,
    noise({
      tone: 'brown',
      volume: 0.27,
      seconds: 0.19,
      seed: 91 + i,
      filters: 'highpass=f=85,lowpass=f=2900,afade=t=out:d=0.19',
      frame,
    }),
  ])
  const cuts = timing.revealEnds.map((frame, i) =>
    noise({
      tone: 'pink',
      volume: 0.052,
      seconds: 0.17,
      seed: 61 + i,
      filters: 'highpass=f=900,lowpass=f=2700,afade=t=out:d=0.17',
      frame,
    }),
  )
  return [
    `aevalsrc=(0.045*sin(2*PI*52*t)+0.014*sin(2*PI*78*t))*sin(PI*t/1.94)^6:s=48000:d=${musicLength},afade=t=out:st=${musicLength - 0.14}:d=0.14`,
    ...hits,
    ...cuts,
    noise({
      tone: 'brown',
      volume: 0.22,
      seconds: 0.28,
      seed: 77,
      filters: 'lowpass=f=960,afade=t=out:d=0.28',
      frame: timing.reversedContact + 26,
    }),
  ]
}

async function sayClip(key, { voice, line, pace }) {
  const filename = path.join(output, `lynch-betrayal-${key}.aiff`)
  await run('say', ['-v', voice, '-r', String(pace), '-o', filename, line])
  return filename
}

function mixGraph(tracks) {
  const labels = tracks.map((_, i) => `[l${i}]`)
  return [
    ...tracks.map((track, i) => track + labels[i]),
    `${labels.join('')}amix=inputs=${labels.length}:normalize=0,apad,atrim=duration=${timing.duration},loudnorm=I=-19:TP=-1.5:LRA=14,aresample=48000[audio]`,
  ].join(';')
}

function voiceLayer(voice, i) {
  const pace = Math.max(1, durationOf(voice.file) / voice.seconds)
  const filter = voice.inside ? 'lowpass=f=2450,aecho=0.85:0.72:48:0.18' : 'lowpass=f=6400'
  return `[${i}:a]atempo=${pace},highpass=f=138,${filter},volume=0.91,${delay(voice.at)}`
}

async function recordQuestions(locale, female) {
  const durations = [1.84, 2.12, 3.2]
  const records = []
  for (const [i, line] of timing.lines[locale].entries()) {
    const file = await sayClip(`${locale}-question-${i}`, { voice: female, line, pace: 173 })
    records.push({ file, at: timing.questions[i], seconds: durations[i] })
  }
  const laugh = await sayClip(`${locale}-laugh`, {
    voice: female,
    line: 'Ha! Ha ha ha!',
    pace: 202,
  })
  records.push({ file: laugh, at: timing.laugh, seconds: 1.45 })
  return records
}

async function compose({ locale, voice, opponent, questions, announcer }) {
  const answers = []
  const starts = [...timing.contacts.slice(0, 4).map((frame) => frame + 10), timing.answer]
  const ends = [...timing.revealEnds, timing.reversal - 12]
  for (const [i, sentence] of dialogue[opponent][locale].entries()) {
    const file = await sayClip(`${locale}-${opponent}-reply-${i}`, {
      voice,
      line: sentence,
      pace: 202,
    })
    answers.push({ file, at: starts[i], seconds: (ends[i] - starts[i]) / 60 - 0.1, inside: true })
  }
  const inputs = [...questions, ...answers, { file: announcer, at: timing.verdict, seconds: 1.22 }]
  const filter = mixGraph([...soundtrack(), ...inputs.map(voiceLayer)])
  const id =
    'lynch' + (opponent === 'default' ? '' : `-${opponent}`) + (locale === 'en' ? '-en' : '')
  const mix = path.join(output, `${id}-betrayal.m4a`)
  await run('ffmpeg', [
    ...mux,
    ...inputs.flatMap(({ file }) => ['-i', file]),
    '-filter_complex',
    filter,
    '-map',
    '[audio]',
    '-c:a',
    'aac',
    '-b:a',
    '72k',
    '-ac',
    '2',
    '-t',
    String(timing.duration),
    mix,
  ])
  assert.equal(durationOf(mix), timing.duration)
  await writeFile(path.join(audioDir, `${id}.m4a`), await readFile(mix))
  process.stdout.write(`Mixed ${id}\n`)
}

const announcer = await sayClip('announcer', { voice: 'Daniel', line: 'Fatality.', pace: 136 })
for (const [locale, female, male] of [
  ['fr', 'Amélie', 'Thomas'],
  ['en', 'Samantha', 'Daniel'],
]) {
  const questions = await recordQuestions(locale, female)
  for (const opponent of Object.keys(dialogue))
    await compose({ locale, voice: male, opponent, questions, announcer })
}

const picture = path.join(output, 'Lynch-La-Trahison-Parfaite-picture.mp4')
if (existsSync(picture) && !process.argv.includes('--audio-only')) {
  await run('ffmpeg', [
    ...mux,
    '-i',
    picture,
    '-i',
    path.join(audioDir, 'lynch-hisoka.m4a'),
    '-map',
    '0:v',
    '-map',
    '1:a',
    '-c',
    'copy',
    '-movflags',
    '+faststart',
    path.join(output, 'Lynch-La-Trahison-Parfaite-39s.mp4'),
  ])
}
