import { checks } from './checks'
import { plans } from './plans'

// Exact contact may establish an opportunity, never a private agreement,
// a past action, a killer or an occupant's identity. Rules sharing the same
// actors can therefore have different effects.
type Contact = 'watch' | 'context' | 'partial'
const contacts: Readonly<Record<string, Contact>> = {
  'bw-007-1-claim-duazul': 'watch',
  'bw-013-1-claim-kaiser': 'watch',
  'bw-022-1-claim-fight': 'partial',
  'bw-022-1-claim-pact': 'context',
  'bw-033-1-claim-wang': 'watch',
  'bw-047-1-claim-target': 'context',
  'bw-049-1-claim-delay': 'context',
  'bw-051-1-claim-deal': 'context',
  'bw-051-1-claim-delay': 'context',
  'bw-070-1-claim-team': 'context',
  'bw-070-1-claim-trap': 'watch',
  'bw-080-1-claim-duel': 'context',
  'bw-083-1-claim-cost': 'context',
  'bw-088-1-claim-need': 'context',
  'bw-089-1-claim-access': 'partial',
  'bw-089-1-claim-duel': 'context',
  'bw-092-1-claim-kaiser': 'context',
  'bw-092-1-claim-mizaistom': 'context',
  'bw-093-1-claim-rush': 'context',
  'bw-098-1-claim-guards': 'context',
  'bw-101-1-claim-contact': 'context',
  'bw-102-1-claim-pact': 'context',
  'bw-103-1-claim-kill': 'watch',
  'bw-104-1-claim-death': 'watch',
  'bw-104-1-claim-pact': 'context',
  'bw-105-1-claim-death': 'watch',
  'bw-107-1-claim-pact': 'context',
  'bw-108-1-claim-mizaistom': 'watch',
  'bw-124-1-claim-bridge': 'context',
  'bw-125-1-claim-attempt': 'context',
  'bw-134-1-claim-final': 'context',
}
function contact(id: string) {
  const value = contacts[id]
  if (!value) throw new Error('Unclassified contact test ' + id)
  return value
}
export function policyFor(id: string) {
  const plan = plans[id]
  const rule = checks[plan]
  if (!rule) throw new Error('Missing World Model rule ' + id)
  const kind = rule.kind
  const scope = kind === 'gap' || kind === 'outside' ? kind : 'test'
  const effect = kind === 'scan' ? contact(id) : scope === 'test' ? 'constraint' : 'abstain'
  return { plan, kind, scope, effect } as const
}
