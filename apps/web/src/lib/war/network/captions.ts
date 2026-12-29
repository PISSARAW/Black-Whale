import { typeNames, type Edge } from './model'

// Short annotations leave the complete claim and its source in the ledger.
const captions: Record<string, [string, string]> = {
  'ch-349-kurapika-and-mizaistom-trace-beyond-s-escape-plan-to-saiyu': ['Investigation', 'Enquête'],
  'ch-350-kurapika-recruits-guards-for-the-younger-princes': ['Recruitment', 'Recrutement'],
  'ch-365-zhang-lei-and-tubeppa-approach-room-1014': ['Intelligence', 'Renseignements'],
  'ch-388-kurapika-rapidly-awakens-the-nen-students': ['Nen training', 'Éveil au Nen'],
  'ch-401-longhi-offers-kurapika-a-binding-alliance': ['Pact offered', 'Pacte proposé'],
  'ch-407-morena-begins-her-negotiation-game-with-borksen': [
    'Recruitment offer',
    'Offre de recrutement',
  ],
  'ch-412-kurapika-postpones-the-second-nen-class': ['Class postponed', 'Cours reporté'],
  'ch-414-kurapika-seeks-his-friends-help-to-protect-woble': ['Protection', 'Protection'],
  'ch-415-kurapika-and-oito-prepare-a-message-for-the-mainland': [
    'Joint message',
    'Message commun',
  ],
}
export function caption(edge: Edge, fr: boolean) {
  if (edge.chapter === 365 && edge.a === 'prince-tubeppa')
    return fr ? 'Trêve proposée' : 'Truce offered'
  return (captions[edge.event] ?? typeNames[edge.type])[fr ? 1 : 0]
}
export function brief(edge: Edge, fr: boolean) {
  if (edge.label.length > 20 && captions[edge.event]) return caption(edge, fr)
  return edge.label
}
