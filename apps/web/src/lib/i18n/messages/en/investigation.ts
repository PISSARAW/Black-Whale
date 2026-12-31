export const messagesInvestigation = {
  investigation: {
    replay: {
      dollAppears: {
        title: 'Doll appears',
        description: 'Loberry alone sees the masked figure behind Furykov.',
      },
      allEyesDiverge: {
        title: 'All eyes diverge',
        description: 'Loberry screams and points to a presence that nobody else can find.',
      },
      fourCreaturesStrike: {
        title: 'Four creatures strike',
        description: 'The materialized tsuchibokko attach themselves to Barrigen’s neck.',
      },
      simultaneousDrain: {
        title: 'Simultaneous drain',
        description: 'The guards see the creatures and try to pull them off; time is running out.',
      },
      barrigenIsDead: {
        title: 'Barrigen is dead',
        description: 'The four creatures reduced forty-four seconds to about eleven.',
      },
    },
    hatsu: {
      noGrip: 'No grip',
      cannotEstablishInfo: (name: string) =>
        `${name} cannot establish any information on this target.`,
      usageDenied: 'Usage denied',
      impossibleCost: 'Cost unaffordable',
      countered: 'Countermeasure active',
      corroboratedSignal: 'Corroborated signal',
      conclusiveAnalysis: 'Conclusive analysis',
      limitedResult: 'Limited result',
      requiresLifeHours: (hours: number) => `This analysis requires ${hours} life hours available.`,
      requiresAura: (aura: number) => `This analysis requires ${aura} aura points available.`,
      countermeasureActive:
        'Evidence already established neutralizes this method under the present conditions.',
      ethicalOrProceduralConditions: 'Ethical or procedural conditions forbid this usage.',
      confirmsLimits: 'The ability confirms its own limits without producing new evidence.',
      reinforcesInfo:
        'The ability reinforces existing information without turning it into absolute truth.',
      revealsCompatibleElements:
        'The ability reveals the elements compatible with its conditions and cost.',
      cannotEstablishNewInfo: (name: string) =>
        `${name} cannot establish anything new about this target under the present conditions.`,
    },
  },
}
