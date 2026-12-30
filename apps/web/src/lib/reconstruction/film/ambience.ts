/** Single, user-activated ocean/machinery bed. Its filters follow the camera. */
export class Ambience {
  private context?: AudioContext
  private filter?: BiquadFilterNode
  private gain?: GainNode
  private lastStep = -1
  async start() {
    if (!this.context) {
      const ctx = new AudioContext()
      this.context = ctx
      const buffer = ctx.createBuffer(1, ctx.sampleRate * 5, ctx.sampleRate)
      const noise = buffer.getChannelData(0)
      for (let i = 0; i < noise.length; i++) noise[i] = Math.random() * 2 - 1
      const source = ctx.createBufferSource()
      source.buffer = buffer
      source.loop = true
      this.filter = ctx.createBiquadFilter()
      this.filter.type = 'lowpass'
      this.gain = ctx.createGain()
      this.gain.gain.value = 0
      source.connect(this.filter).connect(this.gain).connect(ctx.destination)
      source.start()
    }
    await this.context.resume()
  }
  update(on: boolean, outside: boolean, seconds: number) {
    const ctx = this.context
    if (!ctx || !this.gain || !this.filter) return
    const at = ctx.currentTime
    const swell = 0.5 + 0.5 * Math.sin(seconds * 1.76)
    this.filter.frequency.setTargetAtTime(outside ? 480 + swell * 600 : 110, at, 0.15)
    this.gain.gain.setTargetAtTime(on ? 0.17 + swell * 0.08 : 0, at, 0.09)
    const step = Math.floor(seconds * 2.35)
    if (on && !outside && step !== this.lastStep && seconds % 4 < 1.9) this.step(ctx)
    this.lastStep = step
  }
  private step(ctx: AudioContext) {
    const t = ctx.currentTime,
      foot = ctx.createOscillator(),
      level = ctx.createGain()
    foot.frequency.setValueAtTime(116, t)
    foot.frequency.exponentialRampToValueAtTime(46, t + 0.08)
    level.gain.setValueAtTime(0, t)
    level.gain.linearRampToValueAtTime(0.038, t + 0.008)
    level.gain.exponentialRampToValueAtTime(0.0001, t + 0.13)
    foot.connect(level).connect(ctx.destination)
    foot.start()
    foot.stop(t + 0.14)
  }
  dispose() {
    void this.context?.close()
  }
}
