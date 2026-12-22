import { scopeAndEarlyCases } from './limits'
import { voyageCases } from './cases'
import { laterCases } from './encounters'
export const checks = { ...scopeAndEarlyCases, ...voyageCases, ...laterCases }
export type CheckName = keyof typeof checks
