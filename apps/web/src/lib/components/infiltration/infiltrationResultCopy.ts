import type { Locale } from '$lib/i18n'
import type { CausalStep } from '$lib/infiltration/debrief'

const translations = {
  fr: {
    resumeTitle: 'Mission en cours',
    resume: 'Reprendre',
    newMission: 'Nouvelle partie',
    remainingTime: 'Temps restant',
    currentObjective: 'Objectif en cours',
    reachExtraction: 'Rejoindre le point d’exfiltration',
    unknownRoom: 'Pièce inconnue',
    values: {
      complete: 'Accomplis',
      incomplete: 'Incomplets',
      true: 'Confirmée',
      false: 'Invalidée',
      uncertain: 'À vérifier',
      'not-applicable': 'Sans objet',
      intact: 'Intacte',
      compromised: 'Compromise',
    },
    fightToEscape: 'Combattre pour sortir',
    activeTraces: 'Traces encore présentes',
    peakAlert: 'Pic d’alerte',
    discoveryPenalty: 'Pénalité des traces découvertes',
    activeTracePenalty: 'Pénalité des traces restantes',
    scoreDetails: 'Détail du score',
    baseScore: 'Score de départ',
    timeline: 'Chronologie de la mission',
    witnessReports: 'Observations des témoins',
    player: 'Vous',
    system: 'Sécurité',
    actors: {
      maintenance: 'Maintenance',
      'paper-spy': 'Espion de papier',
      'blood-user': 'Utilisateur de Bloody Mary',
      'unknown-scout': 'Éclaireur non identifié',
    },
    unknownActor: 'Auteur inconnu',
    trace: 'Trace',
    traces: {
      door: 'Porte',
      document: 'Document',
      diversion: 'Diversion',
      aura: 'Aura',
      forgery: 'Falsification',
    },
    claims: { workOrder: 'Ordre de mission présenté', bluff: 'Justification orale' },
    alerts: {
      normal: 'Normal',
      doubt: 'Doute',
      search: 'Recherche',
      lockdown: 'Confinement',
      identified: 'Identification',
    },
    checks: {
      accepted: 'Justification acceptée',
      contradicted: 'Justification contredite',
      rejected: 'Justification rejetée',
      timeout: 'Délai de réponse écoulé',
    },
    suspicion: {
      vision: 'Observation directe',
      aura: 'Aura repérée',
      trespass: 'Présence en zone interdite',
      forgery: 'Falsification décelée',
      'forced-interrogation': 'Interrogation forcée',
      trace: 'Trace découverte',
      'nen-counter': 'Hatsu contré',
      contradiction: 'Justifications contradictoires',
      'cover-rejected': 'Justification rejetée',
      timeout: 'Délai de réponse écoulé',
    },
    actions: {
      COPY: 'Document copié',
      VERIFY: 'Vérification',
      CONVINCE_WITNESS: 'Garantie acceptée par le témoin',
      SUBMIT_INTELLIGENCE: 'Renseignement transmis',
      FOLLOW: 'Filature',
      PLANT: 'Dispositif posé',
      ESCORT: 'Escorte',
      PERFORM_DUTY: 'Tâche effectuée',
      DIVERT: 'Diversion déclenchée',
      ANSWER: 'Réponse au contrôle',
      CAST_HATSU: 'Hatsu utilisé',
      CONFIGURE_HATSU: 'Hatsu réglé',
      SELECT_HATSU: 'Hatsu choisi',
      TARGET_HATSU: 'Cible désignée',
      SCOUT_MOVE: 'Reconnaissance',
      SCOUT_RECALL: 'Éclaireur rappelé',
      EXTRACT: 'Exfiltration',
      ZETSU: 'Changement de posture Nen',
      ARENA_ESCAPE_RESOLVED: 'Retour de l’Arène',
      WITNESS_SUSPICION: 'Soupçon',
      WITNESS_REPORTED: 'Signalement',
      HATSU_EXPOSURE: 'Couverture fragilisée par le Hatsu',
      HATSU_COUNTERED: 'Hatsu contré',
      TRACE_DISCOVERED: 'Trace découverte',
      COVER_CHECK: 'Contrôle de couverture',
      FILAMENT_TRIGGERED: 'Filament déclenché',
    },
    action: 'Action de mission',
    report: 'Signalement',
  },
  en: {
    resumeTitle: 'Mission in progress',
    resume: 'Resume',
    newMission: 'New game',
    remainingTime: 'Time remaining',
    currentObjective: 'Current objective',
    reachExtraction: 'Reach the extraction point',
    unknownRoom: 'Unknown room',
    values: {
      complete: 'Complete',
      incomplete: 'Incomplete',
      true: 'Confirmed',
      false: 'Disproved',
      uncertain: 'Unverified',
      'not-applicable': 'Not applicable',
      intact: 'Intact',
      compromised: 'Compromised',
    },
    fightToEscape: 'Fight your way out',
    activeTraces: 'Traces still present',
    peakAlert: 'Peak alert',
    discoveryPenalty: 'Penalty for discovered traces',
    activeTracePenalty: 'Penalty for remaining traces',
    scoreDetails: 'Score breakdown',
    baseScore: 'Base score',
    timeline: 'Mission timeline',
    witnessReports: 'Witness observations',
    player: 'You',
    system: 'Security',
    actors: {
      maintenance: 'Maintenance aide',
      'paper-spy': 'Paper spy',
      'blood-user': 'Bloody Mary user',
      'unknown-scout': 'Unidentified scout',
    },
    unknownActor: 'Unknown actor',
    trace: 'Trace',
    traces: {
      door: 'Door',
      document: 'Document',
      diversion: 'Diversion',
      aura: 'Aura',
      forgery: 'Forgery',
    },
    claims: { workOrder: 'Work order presented', bluff: 'Verbal explanation' },
    alerts: {
      normal: 'Normal',
      doubt: 'Doubt',
      search: 'Search',
      lockdown: 'Lockdown',
      identified: 'Identification',
    },
    checks: {
      accepted: 'Explanation accepted',
      contradicted: 'Explanation contradicted',
      rejected: 'Explanation rejected',
      timeout: 'Time to answer expired',
    },
    suspicion: {
      vision: 'Direct observation',
      aura: 'Aura detected',
      trespass: 'Restricted area entered',
      forgery: 'Forgery discovered',
      'forced-interrogation': 'Forced interrogation',
      trace: 'Trace discovered',
      'nen-counter': 'Hatsu countered',
      contradiction: 'Conflicting explanations',
      'cover-rejected': 'Explanation rejected',
      timeout: 'Time to answer expired',
    },
    actions: {
      COPY: 'Document copied',
      VERIFY: 'Verification',
      CONVINCE_WITNESS: 'Witness accepted the guarantee',
      SUBMIT_INTELLIGENCE: 'Intelligence submitted',
      FOLLOW: 'Surveillance',
      PLANT: 'Device planted',
      ESCORT: 'Escort',
      PERFORM_DUTY: 'Duty performed',
      DIVERT: 'Diversion started',
      ANSWER: 'Answer given',
      CAST_HATSU: 'Hatsu used',
      CONFIGURE_HATSU: 'Hatsu configured',
      SELECT_HATSU: 'Hatsu selected',
      TARGET_HATSU: 'Target marked',
      SCOUT_MOVE: 'Reconnaissance',
      SCOUT_RECALL: 'Scout recalled',
      EXTRACT: 'Extraction',
      ZETSU: 'Nen stance changed',
      ARENA_ESCAPE_RESOLVED: 'Return from the Arena',
      WITNESS_SUSPICION: 'Suspicion',
      WITNESS_REPORTED: 'Report',
      HATSU_EXPOSURE: 'Cover weakened by Hatsu',
      HATSU_COUNTERED: 'Hatsu countered',
      TRACE_DISCOVERED: 'Trace discovered',
      COVER_CHECK: 'Cover check',
      FILAMENT_TRIGGERED: 'Filament triggered',
    },
    action: 'Mission action',
    report: 'Report',
  },
}

export type InfiltrationResultCopy = (typeof translations)[Locale]

export function infiltrationResultCopy(locale: Locale) {
  return translations[locale]
}

function label(labels: Readonly<Record<string, string>>, value: string): string | undefined {
  return Object.hasOwn(labels, value) ? labels[value] : undefined
}

export function timelineDescription(step: CausalStep, copy: InfiltrationResultCopy): string {
  switch (step.kind) {
    case 'trace':
      return [copy.trace, label(copy.traces, step.detail)].filter(Boolean).join(' · ')
    case 'claim':
      return label(copy.claims, step.detail) ?? copy.actions.ANSWER
    case 'report':
      return `${copy.report} · ${Math.round(Number(step.detail))}%`
    case 'alert':
      return step.detail
        .split('>')
        .map((level) => label(copy.alerts, level))
        .filter(Boolean)
        .join(' → ')
    case 'action':
      return describeAction(step, copy)
  }
}

function describeAction(step: CausalStep, copy: InfiltrationResultCopy): string {
  const title = label(copy.actions, step.eventType ?? step.detail) ?? copy.action
  if (step.eventType === 'COVER_CHECK') return label(copy.checks, step.detail) ?? title
  if (step.eventType === 'TRACE_DISCOVERED') {
    return [title, label(copy.traces, step.detail)].filter(Boolean).join(' · ')
  }
  if (step.eventType === 'WITNESS_SUSPICION' || step.eventType === 'WITNESS_REPORTED') {
    const certainty = step.certainty === undefined ? undefined : `${Math.round(step.certainty)} %`
    return [title, label(copy.suspicion, step.detail), certainty].filter(Boolean).join(' · ')
  }
  return title
}

export function timelineActor(
  actor: string,
  copy: InfiltrationResultCopy,
  witnesses: Readonly<Record<string, string>>,
): string {
  if (actor === 'player') return copy.player
  if (actor === 'system') return copy.system
  return label(witnesses, actor) ?? label(copy.actors, actor) ?? copy.unknownActor
}
