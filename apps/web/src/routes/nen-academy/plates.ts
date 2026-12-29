export const number = (index: number) => String(index + 1).padStart(2, '0')

export function hint(index: number, fr: boolean) {
  const hints = fr
    ? [
        'Passe de Ten à Ren. C’est le débit qui change, même avec la même réserve de départ.',
        'Regarde ce qu’il reste de l’enveloppe d’aura quand tu passes en Zetsu.',
        'Shu couvre un objet. Quelle technique permet de sentir un pas à distance ?',
        'La divination indique le type naturel de Kastro. Le Double montre ce qu’il a appris.',
        'La position de Killua indique ce qu’il apprend facilement. Le rendement se mesure autrement.',
        'Relis le nom de la chaîne sur laquelle porte le serment.',
        'La cible est trop loin pour un coup de poing. Quelle variante quitte la main ?',
        'Observe le moment précis où l’effet cesse. Qui vient de partir ?',
        'Tu as perdu la cible de vue. As-tu observé la façon dont l’aura se déplace ?',
        'Gon choisit un seul coup. Que doit faire Kastro une fois le corps créé ?',
      ]
    : [
        'Switch from Ten to Ren. Output changes even with the same starting reserve.',
        'Look at the protective layer when you switch to Zetsu.',
        'Shu coats an object. Which technique senses footsteps from a distance?',
        'Divination reveals Kastro’s natural type. The Double shows what he learned.',
        'Killua’s position indicates what he learns readily. Efficiency is measured separately.',
        'Check the name of the chain covered by the vow.',
        'The target is beyond punching range. Which attack leaves the hand?',
        'Think about the instant the effect stops. Who has just left?',
        'You lost sight of the target. Did you actually see how the aura moved?',
        'Gon chooses one attack. What must Kastro do once the body exists?',
      ]
  return hints[index]
}
