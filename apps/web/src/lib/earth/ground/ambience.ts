// Filtered noise, started only from a user gesture. No external audio.
export function ambience() {
  const ctx = new AudioContext()
  const source = ctx.createBufferSource(),
    filter = ctx.createBiquadFilter(),
    gain = ctx.createGain()
  const buffer = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  source.buffer = buffer
  source.loop = true
  filter.type = 'lowpass'
  source.connect(filter).connect(gain).connect(ctx.destination)
  gain.gain.value = 0.045
  source.start()
  return {
    set(rain: boolean, inside: boolean) {
      filter.frequency.setTargetAtTime(inside ? 230 : rain ? 2400 : 620, ctx.currentTime, 0.25)
      gain.gain.setTargetAtTime(inside ? 0.012 : rain ? 0.055 : 0.035, ctx.currentTime, 0.3)
    },
    stop() {
      source.stop()
      void ctx.close()
    },
  }
}
