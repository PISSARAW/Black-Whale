import assert from 'node:assert/strict'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { execFileSync, spawn } from 'node:child_process'
import { once } from 'node:events'
import path from 'node:path'

const folder = path.resolve('output/fighting-basho-fatality')
const audioDir = path.resolve('apps/web/static/clash-victories')
const film = JSON.parse(
  await readFile(
    new URL('../src/lib/fighting/victory/bashoFilmTiming.json', import.meta.url),
    'utf8',
  ),
)
const { duration, timing, line } = film
await mkdir(folder, { recursive: true })

async function run(command, args) {
  const job = spawn(command, args, { stdio: ['ignore', 'inherit', 'inherit'] })
  assert.equal((await once(job, 'exit'))[0], 0, command)
}

const delay = (frame) => `adelay=${Math.round((frame / 60) * 1000)}:all=1`
const noise = ({ tone, volume, seconds, seed, filters, frame }) =>
  `anoisesrc=c=${tone}:a=${volume}:d=${seconds}:r=48000:seed=${seed},${filters},${delay(frame)}`

function soundtrack() {
  const brush = Array.from({ length: 19 }, (_, i) =>
    noise({
      tone: 'pink',
      volume: 0.058,
      seconds: 0.23,
      seed: 39 + i,
      filters: 'highpass=f=1800,lowpass=f=5000,afade=t=out:d=0.23',
      frame: timing.writing + 9 + i * 18,
    }),
  )
  return [
    'anoisesrc=c=brown:a=0.065:d=3:r=48000:seed=89,lowpass=f=900,afade=t=out:st=0.6:d=2.4',
    ...brush,
    `aevalsrc=0.055*(sin(2*PI*45*t)+0.25*sin(2*PI*69*t))*sin(PI*t/10)^2:s=48000:d=10,${delay(timing.writing)}`,
    noise({
      tone: 'pink',
      volume: 0.21,
      seconds: 0.42,
      seed: 71,
      filters: 'highpass=f=410,lowpass=f=3400,afade=t=out:d=0.42',
      frame: timing.dodge + 5,
    }),
    `aevalsrc=0.52*sin(2*PI*(65*t-21*t*t))*exp(-13*t):s=48000:d=0.61,${delay(timing.impact)}`,
    noise({
      tone: 'brown',
      volume: 0.34,
      seconds: 0.22,
      seed: 112,
      filters: 'highpass=f=66,lowpass=f=3100,afade=t=out:d=0.22',
      frame: timing.impact,
    }),
    noise({
      tone: 'brown',
      volume: 0.34,
      seconds: 4.65,
      seed: 95,
      filters: 'highpass=f=57,lowpass=f=1920,afade=t=in:d=0.26,afade=t=out:st=3.1:d=1.55',
      frame: timing.fire,
    }),
    noise({
      tone: 'pink',
      volume: 0.15,
      seconds: 4.6,
      seed: 75,
      filters: 'highpass=f=600,lowpass=f=5400,afade=t=in:d=0.58,afade=t=out:st=3.3:d=1.3',
      frame: timing.fire,
    }),
    noise({
      tone: 'pink',
      volume: 0.105,
      seconds: 0.46,
      seed: 33,
      filters: 'highpass=f=1450,afade=t=out:d=0.46',
      frame: timing.release,
    }),
    noise({
      tone: 'pink',
      volume: 0.08,
      seconds: 1.8,
      seed: 52,
      filters: 'highpass=f=1800,lowpass=f=5300,afade=t=out:st=0.3:d=1.5',
      frame: timing.paperFire,
    }),
    `[0:a]atempo=1.32,highpass=f=100,lowpass=f=6300,volume=1.08,${delay(timing.quote)}`,
    `[1:a]highpass=f=80,lowpass=f=4000,aecho=0.8:0.6:74:0.2,volume=0.79,${delay(timing.verdict)}`,
  ]
}

const announcer = path.join(folder, 'basho-haiku-announcer.aiff')
await run('say', ['-v', 'Daniel', '-r', '135', '-o', announcer, 'Fatality.'])
for (const [locale, voice] of [
  ['fr', 'Thomas'],
  ['en', 'Daniel'],
]) {
  const quote = path.join(folder, `basho-haiku-quote-${locale}.aiff`)
  await run('say', ['-v', voice, '-r', '180', '-o', quote, line[locale]])
  const layers = soundtrack()
  const labels = layers.map((_, i) => `[s${i}]`)
  const filter = [
    ...layers.map((layer, i) => layer + labels[i]),
    `${labels.join('')}amix=inputs=${layers.length}:normalize=0,apad,atrim=duration=${duration},loudnorm=I=-19:TP=-1.5:LRA=14,aresample=48000,alimiter=limit=0.94:latency=1,afade=t=out:st=24.6:d=0.4[audio]`,
  ].join(';')
  const track = path.join(folder, `Basho-Le-Dernier-Haiku-${locale}.m4a`)
  await run('ffmpeg', [
    '-hide_banner',
    '-loglevel',
    'error',
    '-y',
    '-i',
    quote,
    '-i',
    announcer,
    '-filter_complex',
    filter,
    '-map',
    '[audio]',
    '-c:a',
    'aac',
    '-b:a',
    '128k',
    '-ac',
    '2',
    '-t',
    String(duration),
    track,
  ])
  assert.equal(
    Number(
      execFileSync(
        'ffprobe',
        ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', track],
        { encoding: 'utf8' },
      ),
    ),
    duration,
  )
  await writeFile(
    path.join(audioDir, locale === 'fr' ? 'basho.m4a' : 'basho-en.m4a'),
    await readFile(track),
  )
}

const picture = path.join(folder, 'Basho-Le-Dernier-Haiku-picture.mp4')
if (existsSync(picture) && !process.argv.includes('--audio-only')) {
  await run('ffmpeg', [
    '-hide_banner',
    '-loglevel',
    'error',
    '-y',
    '-i',
    picture,
    '-i',
    path.join(audioDir, 'basho.m4a'),
    '-map',
    '0:v',
    '-map',
    '1:a',
    '-c',
    'copy',
    '-movflags',
    '+faststart',
    path.join(folder, 'Basho-Le-Dernier-Haiku-25s.mp4'),
  ])
}
