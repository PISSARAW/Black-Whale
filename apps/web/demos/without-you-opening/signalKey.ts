import { ease } from './cast'

type Cue = { start: number; end: number; code: string }

export function compileSignalPulses(signals: Cue[]) {
  return signals.flatMap(({ start, end, code }) => {
    const symbols = Array.from(code, (symbol) => ({ symbol, units: symbol === '-' ? 3 : 1 }))
    const unit = (end - start) / symbols.reduce((total, { units }) => total + units, 0)
    let at = start
    return symbols.flatMap(({ symbol, units }) => {
      const from = at
      at += units * unit
      return symbol === ' ' ? [] : [{ from, to: at }]
    })
  })
}

export function keyPressure(t: number, signalPulses: ReturnType<typeof compileSignalPulses>) {
  const pulse = signalPulses.find(({ from, to }) => t >= from - 0.014 && t < to + 0.017)
  if (!pulse) return 0
  return ease(pulse.from - 0.014, pulse.from + 0.008, t) * (1 - ease(pulse.to, pulse.to + 0.017, t))
}
