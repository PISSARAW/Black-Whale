import type { Messages } from '../types'

export const messagesInvestigation = {
  investigation: {
    replay: {
      dollAppears: {
        title: 'La poupée apparaît',
        description: 'Loberry seule voit la figure masquée derrière Furykov.',
      },
      allEyesDiverge: {
        title: 'Tous les regards dévient',
        description: 'Loberry crie et désigne une présence que personne d’autre ne peut trouver.',
      },
      fourCreaturesStrike: {
        title: 'Quatre créatures frappent',
        description: 'Les tsuchibokko matérialisés se fixent au cou de Barrigen.',
      },
      simultaneousDrain: {
        title: 'Drainage simultané',
        description: 'Les gardes voient les créatures et tentent de les arracher; le temps manque.',
      },
      barrigenIsDead: {
        title: 'Barrigen est mort',
        description: 'Les quatre créatures ont réduit quarante-quatre secondes à environ onze.',
      },
    },
    hatsu: {
      noGrip: 'Aucune prise',
      cannotEstablishInfo: (name: string) =>
        `${name} ne peut établir aucune information sur cette cible.`,
      usageDenied: 'Usage refusé',
      impossibleCost: 'Coût impossible',
      countered: 'Contre-mesure active',
      corroboratedSignal: 'Signal corroboré',
      conclusiveAnalysis: 'Analyse concluante',
      limitedResult: 'Résultat limité',
      requiresLifeHours: (hours: number) =>
        `Cette analyse exige ${hours} heures de vie disponibles.`,
      requiresAura: (aura: number) => `Cette analyse exige ${aura} points d’aura disponibles.`,
      countermeasureActive:
        'Un élément déjà établi neutralise cette méthode dans les conditions présentes.',
      ethicalOrProceduralConditions:
        'Les conditions éthiques ou procédurales interdisent cet usage.',
      confirmsLimits: 'La capacité confirme ses propres limites sans produire de nouvelle preuve.',
      reinforcesInfo:
        'La capacité renforce une information existante sans la transformer en vérité absolue.',
      revealsCompatibleElements:
        'La capacité révèle les éléments compatibles avec ses conditions et son coût.',
      cannotEstablishNewInfo: (name: string) =>
        `${name} ne peut rien établir de nouveau sur cette cible dans les conditions présentes.`,
    },
  },
} satisfies Partial<Messages>
