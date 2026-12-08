import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import path from 'node:path'
import { promisify } from 'node:util'

const run = promisify(execFile)
const intercom =
  'highpass=f=250,lowpass=f=2900,acompressor=threshold=0.08:ratio=4,aecho=0.9:0.8:92:0.15'

async function record(cue, index, work) {
  if (!cue.line) return undefined
  const isAnnouncement = cue.voice === 'intercom'
  const file = path.join(work, `line-${index}.aiff`)
  const start = isAnnouncement ? 0.42 : 0.58
  await run('say', ['-v', isAnnouncement ? 'Thomas' : 'Jacques', '-r', '164', '-o', file, cue.line])
  const { stdout } = await run('ffprobe', [
    '-v',
    'error',
    '-show_entries',
    'format=duration',
    '-of',
    'csv=p=0',
    file,
  ])
  const end = start + Number(stdout.trim())
  assert.ok(end + 0.12 <= cue.duration, `Line ${index + 1} exceeds its shot (${end.toFixed(2)}s)`)
  return { file, start, end, isAnnouncement }
}

function voiceFilter(take, input, at) {
  const processing = take.isAnnouncement ? `${intercom},` : 'highpass=f=95,'
  const delay = Math.round((at + take.start) * 1000)
  return `[${input}:a]${processing}loudnorm=I=-16:TP=-2:LRA=5,aresample=48000,adelay=${delay}:all=1[v${input}]`
}

export async function createSoundtrack(cues, work) {
  const takes = await Promise.all(cues.map((cue, index) => record(cue, index, work)))
  const duration = cues.reduce((total, cue) => total + cue.duration, 0)
  const drone =
    '0.055*sin(2*PI*41*t)*(0.7+0.3*sin(2*PI*0.38*t))+0.026*sin(2*PI*61.5*t)+0.015*sin(2*PI*118*t)*sin(2*PI*0.73*t)'
  const inputs = [
    '-f',
    'lavfi',
    '-i',
    `aevalsrc=${drone}:s=48000:d=${duration}`,
    '-f',
    'lavfi',
    '-i',
    'anoisesrc=color=pink:a=0.026:s=48000',
    '-f',
    'lavfi',
    '-i',
    'sine=frequency=690:sample_rate=48000:duration=0.32',
    '-f',
    'lavfi',
    '-i',
    'sine=frequency=920:sample_rate=48000:duration=0.36',
  ]
  const filters = [
    `[0:a]afade=d=1.5,afade=t=out:st=${duration - 4}:d=4[drone]`,
    '[1:a]lowpass=f=260,volume=0.9[air]',
    '[2:a]volume=0.42,afade=d=0.025,afade=t=out:st=0.10:d=0.22,adelay=3220:all=1[chime1]',
    '[3:a]volume=0.34,afade=d=0.025,afade=t=out:st=0.08:d=0.28,adelay=3540:all=1[chime2]',
  ]
  const tracks = ['[drone]', '[air]', '[chime1]', '[chime2]']
  let at = 0
  let input = 4
  cues.forEach((cue, index) => {
    const take = takes[index]
    if (take) {
      inputs.push('-i', take.file)
      filters.push(voiceFilter(take, input, at))
      tracks.push(`[v${input}]`)
      input++
    }
    at += cue.duration
  })
  filters.push(
    `${tracks.join('')}amix=inputs=${tracks.length}:normalize=0,alimiter=limit=0.93,afade=t=out:st=${duration - 1.8}:d=1.8[mix]`,
  )
  const audio = path.join(work, 'mix.wav')
  await run('ffmpeg', [
    '-hide_banner',
    '-v',
    'error',
    '-y',
    '-filter_complex_threads',
    '2',
    ...inputs,
    '-filter_complex',
    filters.join(';'),
    '-map',
    '[mix]',
    '-t',
    String(duration),
    '-ar',
    '48000',
    '-ac',
    '2',
    audio,
  ])
  return { audio, takes, duration }
}
