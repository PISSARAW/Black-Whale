import type { HuntOutcome } from './outcome'

export function huntTime(value: number): string {
  const whole = Math.max(0, Math.ceil(value))
  return Math.floor(whole / 60) + ':' + String(whole % 60).padStart(2, '0')
}

export function huntVerdict(outcome: HuntOutcome, fr: boolean): string {
  if (outcome === 'reached') return fr ? 'Contrat réussi' : 'Contract completed'
  if (outcome === 'caught') return fr ? 'Le chasseur vous a capturé' : 'The hunter caught you'
  if (outcome === 'eliminated') return fr ? 'Chasseur neutralisé' : 'Hunter neutralized'
  return fr ? 'Temps écoulé' : 'Time expired'
}
