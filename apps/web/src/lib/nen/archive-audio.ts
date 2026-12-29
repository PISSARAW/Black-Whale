import type { NenArchiveEntry } from './archive'
export function tone(
  ctx: AudioContext,
  frequency: number,
  {
    at,
    duration,
    type = 'sine',
    volume = 0.07,
    endFrequency,
  }: {
    at: number
    duration: number
    type?: OscillatorType
    volume?: number
    endFrequency?: number
  },
) {
  const oscillator = ctx.createOscillator()
  const gain = ctx.createGain()
  oscillator.type = type
  oscillator.frequency.setValueAtTime(frequency, at)
  if (endFrequency) oscillator.frequency.exponentialRampToValueAtTime(endFrequency, at + duration)
  gain.gain.setValueAtTime(0.0001, at)
  gain.gain.exponentialRampToValueAtTime(volume, at + Math.min(0.035, duration / 4))
  gain.gain.exponentialRampToValueAtTime(0.0001, at + duration)
  oscillator.connect(gain).connect(ctx.destination)
  oscillator.start(at)
  oscillator.stop(at + duration + 0.02)
}

export function playCall(ctx: AudioContext, selected: NenArchiveEntry) {
  const now = ctx.currentTime + 0.015
  if (selected.sound === 'growl') {
    tone(ctx, 92, { at: now, duration: 0.68, type: 'sawtooth', volume: 0.045, endFrequency: 46 })
    tone(ctx, 136, {
      at: now + 0.08,
      duration: 0.52,
      type: 'triangle',
      volume: 0.055,
      endFrequency: 71,
    })
    tone(ctx, 210, {
      at: now + 0.32,
      duration: 0.22,
      type: 'square',
      volume: 0.018,
      endFrequency: 120,
    })
  } else if (selected.sound === 'paper') {
    for (let index = 0; index < 7; index += 1)
      tone(ctx, 900 - index * 78, {
        at: now + index * 0.045,
        duration: 0.08,
        type: 'triangle',
        volume: 0.018,
      })
    tone(ctx, 118, {
      at: now + 0.28,
      duration: 0.38,
      type: 'sine',
      volume: 0.055,
      endFrequency: 82,
    })
  } else if (selected.sound === 'signal') {
    tone(ctx, 880, { at: now, duration: 0.1, type: 'square', volume: 0.035 })
    tone(ctx, 1174, { at: now + 0.14, duration: 0.1, type: 'square', volume: 0.035 })
    tone(ctx, 1568, { at: now + 0.28, duration: 0.24, type: 'square', volume: 0.03 })
  } else if (selected.sound === 'whisper') {
    tone(ctx, 310, { at: now, duration: 0.8, type: 'sine', volume: 0.025, endFrequency: 178 })
    tone(ctx, 467, {
      at: now + 0.08,
      duration: 0.68,
      type: 'triangle',
      volume: 0.025,
      endFrequency: 233,
    })
    tone(ctx, 620, {
      at: now + 0.18,
      duration: 0.5,
      type: 'sine',
      volume: 0.018,
      endFrequency: 350,
    })
  } else {
    tone(ctx, 523, { at: now, duration: 0.24, type: 'sine', volume: 0.055 })
    tone(ctx, 659, { at: now + 0.16, duration: 0.24, type: 'sine', volume: 0.05 })
    tone(ctx, 784, { at: now + 0.32, duration: 0.5, type: 'sine', volume: 0.045 })
  }
}
export function playTechnique(ctx: AudioContext) {
  const now = ctx.currentTime + 0.015
  tone(ctx, 86, { at: now, duration: 0.85, type: 'sine', volume: 0.055, endFrequency: 210 })
  tone(ctx, 172, {
    at: now + 0.14,
    duration: 0.7,
    type: 'triangle',
    volume: 0.035,
    endFrequency: 420,
  })
}
