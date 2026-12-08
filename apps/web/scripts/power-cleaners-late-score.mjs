import { spawn } from 'node:child_process'
import { once } from 'node:events'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const stereo = 'aformat=sample_rates=48000:channel_layouts=stereo'
const delay = (time) => `adelay=${Math.round(time * 1000)}:all=1`
const roles = ['lead', 'names', 'kuroro', 'shalnark']

export async function lateTrackInputs(scratch, output) {
  const script = fileURLToPath(new URL('./power-cleaners-kokoro-voices.py', import.meta.url))
  const python = process.env.KOKORO_PYTHON || '/tmp/black-whale-level-zero-tts/env/bin/python'
  const voice = spawn(python, [script, scratch], { stdio: 'inherit' })
  if ((await once(voice, 'close'))[0] !== 0) throw new Error('Kokoro voice rendering failed')
  const files = roles.map((role) => path.join(scratch, role + '.wav'))
  const tracks = ['On joue dimanche.wav', 'Kuroro après la forêt.wav'].map((name) =>
    path.join(output, 'music', name),
  )
  return [...files, ...tracks].flatMap((file) => ['-i', file])
}

function news(input, time, { length, label }) {
  return `[${input}:a]atrim=end=${length},asetpts=N/SR/TB,highpass=f=180,lowpass=f=3800,acompressor=threshold=0.075:ratio=2.7:attack=7:release=100,volume=1.44,aecho=0.88:0.87:44:0.11,${stereo},${delay(time)}[${label}]`
}

function laughs(input, { time, length, pan, label }) {
  const fade = 'afade=t=out:st=' + (length - 0.095) + ':d=0.095'
  return `[${input}:a]highpass=f=210,lowpass=f=6600,atrim=end=${length},asetpts=N/SR/TB,${fade},volume=0.63,pan=stereo|c0=${pan[0]}*c0|c1=${pan[1]}*c0,aecho=0.84:0.9:48:0.15,${delay(time)}[${label}]`
}

export const lateTrackMix = [
  news(4, 57.125, { length: 3.18, label: 'headlines' }),
  news(5, 60.833, { length: 2.4, label: 'names' }),
  laughs(6, { time: 55.35, length: 1.63, pan: [0.78, 0.97], label: 'kuroro' }),
  laughs(7, { time: 54.96, length: 1.73, pan: [0.97, 0.74], label: 'shalnark' }),
  `[8:a]atrim=start=11:end=14.45,asetpts=N/SR/TB,afade=t=in:d=0.41,afade=t=out:st=3.35:d=0.10,volume=0.36,${stereo},${delay(53.55)}[joy]`,
  `[9:a]atrim=end=8.5,asetpts=N/SR/TB,volume='0.25+0.29*clip((t-5.8)/1.35,0,1)':eval=frame,afade=t=in:d=0.29,afade=t=out:st=7.15:d=1.35,${stereo},${delay(57)}[grief]`,
]

export const lateTrackLabels = '[headlines][names][kuroro][shalnark][joy][grief]'
