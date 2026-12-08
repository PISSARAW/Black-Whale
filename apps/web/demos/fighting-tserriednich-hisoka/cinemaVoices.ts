import cut from './cinemaCues.json'

type SpokenRole = 'hisoka' | 'theta' | 'salkov' | 'prince' | 'pa'
type Speech = [number, number, SpokenRole | 'laugh', string]
const lines = cut.dialogue as Speech[]
let current = -1
let envelopes: Partial<Record<SpokenRole, number[]>> = {}

export function setCinemaVoice(clock: number) {
  current = clock
}

export function useCinemaEnvelopes(profiles: typeof envelopes) {
  envelopes = profiles
}

export function cinemaCaption(t: number) {
  return lines.find(([start, end]) => t >= start && t < end)?.[3] ?? ''
}

export function cinemaMouth(role: string) {
  if (current < 0) return null
  const envelope = envelopes[role as SpokenRole]
  return envelope?.[Math.floor(current * 24)] ?? 0
}
