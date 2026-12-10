export function envelope(
  context: AudioContext,
  at: number,
  shape: { hit: number; attack: number; release: number },
) {
  const gain = context.createGain()
  gain.gain.setValueAtTime(0.0001, at)
  gain.gain.exponentialRampToValueAtTime(shape.hit, at + shape.attack)
  gain.gain.exponentialRampToValueAtTime(0.0001, at + shape.attack + shape.release)
  return gain
}
