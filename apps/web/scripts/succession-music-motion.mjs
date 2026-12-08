import { execFile } from 'node:child_process'
import { promisify } from 'node:util'

const run = promisify(execFile)
const sampleRate = 12000
const fps = 24
const samplesPerFrame = sampleRate / fps

async function decode(audio, frames) {
  const { stdout } = await run(
    'ffmpeg',
    [
      '-v',
      'error',
      '-i',
      audio,
      '-map',
      '0:a:0',
      '-t',
      String(frames / fps),
      '-ac',
      '1',
      '-ar',
      String(sampleRate),
      '-f',
      'f32le',
      'pipe:1',
    ],
    { encoding: 'buffer', maxBuffer: frames * samplesPerFrame * 4 + 128 * 1024 },
  )
  return stdout
}

function bandLevels(samples, frameCount) {
  let low = 0
  let bass = 0
  let mid = 0
  return Array.from({ length: frameCount }, (_, frame) => {
    let power = 0
    const start = frame * samplesPerFrame * 4
    const end = Math.min(samples.length, start + samplesPerFrame * 4)
    for (let offset = start; offset + 4 <= end; offset += 4) {
      const sample = samples.readFloatLE(offset)
      low += 0.023 * (sample - low)
      bass += 0.114 * (sample - bass)
      mid += 0.381 * (sample - mid)
      power += (bass - low) ** 2 + 0.32 * (sample - mid) ** 2
    }
    return Math.sqrt(power / samplesPerFrame)
  })
}

function percentile(values, position) {
  const sorted = [...values].sort((a, b) => a - b)
  return Math.max(0.001, sorted[Math.floor((sorted.length - 1) * position)] ?? 0)
}

export async function soundtrackMotion(audio, frameCount) {
  const pcm = await decode(audio, frameCount)
  const levels = bandLevels(pcm, frameCount)
  let average = 0
  let previous = 0
  const onsets = levels.map((level) => {
    const accent = Math.max(0, level - previous) * 0.55 + Math.max(0, level - average) * 0.45
    average += (level - average) * 0.28
    previous = level
    return accent
  })
  const floor = percentile(levels, 0.18)
  const peak = percentile(levels, 0.94)
  const accentPeak = percentile(onsets, 0.94)
  let ringing = 0
  return levels.map((level, frame) => {
    const accent = Math.min(1, onsets[frame] / accentPeak)
    ringing = Math.max(accent, ringing * 0.59)
    const pressure = Math.min(1, Math.max(0, (level - floor) / Math.max(0.001, peak - floor)))
    return { pressure, ringing }
  })
}
