import type { FightSide } from '@black-whale/clash/types'

export interface ReplayCoachFinding {
  id: string
  kind: 'recovery-opportunity' | 'recovery-punished' | 'guard-opportunity'
  side: FightSide
  round: number
  frame: number
  packet: number
  leadPacket: number
  stopPacket: number
  alternative?: { guard: 'low' | 'overhead' | 'mid'; damage: number; guardDamage: number }
  responseFrames?: number
}
export interface ReplayCoachReport {
  status: 'running' | 'complete' | 'invalid' | 'unsupported' | 'cancelled' | 'limit'
  packet: number
  packets: number
  frames: number
  probes: number
  findings: ReplayCoachFinding[]
  nonExhaustive: true
}
export const COACH_MAX_PACKETS = 18_000
export const COACH_MAX_FRAMES = 18_000
export const COACH_MAX_PROBES = 80
export const COACH_MAX_FINDINGS = 20
