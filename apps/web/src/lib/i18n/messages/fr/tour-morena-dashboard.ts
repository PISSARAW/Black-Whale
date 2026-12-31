import type { Messages } from '../types'

export const messagesTourMorenaDashboard = {
  dashboard: {
    title: 'Heil-Ly — recrutement',
    unrevealed:
      'Procédure de recrutement inconnue. Personne hors de la planque n’a vu comment un candidat est retourné, et l’archive ne devine pas devant un lecteur qui n’y est pas encore.',
    network: 'Le réseau',
    empty: 'Place libre',
    noMembers: 'Personne d’infecté pour l’instant. Vingt-deux est le plafond, et il est dur.',
    level: (level) => `Niveau ${level}`,
    game: 'La négociation',
    noGame: 'Aucune partie en cours.',
    round: 'Tour',
    questions: 'Ses questions',
    answers: 'Vos réponses',
    watch: 'Surveillance',
    verdict: 'Réponse',
    narrowed: 'Retour, Joker et X ont quitté la table.',
    frieze: 'La frise des fraudes',
    noFrauds: 'Rien d’autre que des cartes n’a été joué à cette table.',
    caught: 'Vue',
    unseen: 'Ratée',
    at: (round) => `T${round}`,
    steps: {
      'game-won-yes': 'Un oui, gagné à la table',
      kiss: 'Le baiser',
      'witnessed-murder': 'Un meurtre, vu de ses yeux',
    },
  },

  conditions: {
    title: 'Les trois conditions de Contagion',
    said: 'Un oui, gagné à la table',
    kissed: 'Le baiser',
    witnessed: 'Un meurtre, vu de ses yeux',
    met: 'remplie',
    unmet: 'non remplie',
    level: (level) => `Niveau ${level}`,
    none: 'Non infectée',
    kissedAnyway:
      'Vous avez pris le baiser et vous êtes tout de même sortie. Une des trois conditions est remplie et les deux autres ne le seront jamais — c’est exactement ce que le marché vous a coûté.',
  },

  log: {
    title: 'Ce qui s’est passé',
    marked: (card) => `Morena marque le ${card} avant de distribuer.`,
    asked: (round, question) => `Tour ${round} — vous demandez : ${question}`,
    taken: (round, card) => `Tour ${round} — elle prend le ${card}.`,
    offered: 'Elle propose le baiser.',
    kissed: (card) => `Vous acceptez le marché, et le ${card} avec.`,
    declined: 'Vous refusez le marché.',
    recovered: (card) => `Le ${card} ressort du cimetière.`,
    settled: (card) => `La dernière carte est le ${card}.`,
    played: (round, technique, seen) =>
      `Tour ${round} — ${technique}. ${seen ? 'Elle a vu.' : 'Personne n’a rien vu.'}`,
    narrowed: (because) =>
      because === 'cheating'
        ? 'Prise sur le fait. Retour, Joker et X quittent la table.'
        : 'Vous vous êtes levé, ce qui est tricher. Retour, Joker et X quittent la table.',
    exposed: (card) => `Le baiser trouve le faux ${card}.`,
    rewound: (cards: number) =>
      `La pièce recule de dix secondes. Il lui reste ${cards === 1 ? 'une carte' : `${cards} cartes`} à reprendre, et pas le choix de laquelle.`,
  },

  again: 'Redistribuer',

  rules: {
    title: 'Les douze cartes',
    lines: [
      'Douze cartes, réparties entre vous deux. Morena tient sept questions ; vous tenez cinq réponses — Oui, Non, Retour, Joker et X.',
      'À chaque tour vous dépensez une question. Elle y répond sans mentir, parce que le jeu est une restriction sur son propre pouvoir et qu’un mensonge lui coûterait Contagion.',
      'Puis elle prend une carte au hasard dans votre main. Elle part au cimetière, et vous n’avez pas votre mot à dire sur laquelle.',
      'Cela fait quatre tours. Quatre questions posées, quatre réponses perdues, et une carte restante. Cette carte est votre réponse.',
      'Retour n’est pas une réponse : il ressort une carte du cimetière, et ce qui en sort est ce que vous avez dit. Joker est celui de Oui et Non que vous désignez. X met fin à la négociation, un point c’est tout.',
      'Vers le troisième tour, elle propose un baiser contre une carte du cimetière. Le baiser est à lui seul l’une des trois conditions de Contagion : la carte n’est donc pas gratuite, et elle n’en dit pas le prix.',
      'Et elle triche. Une de vos cinq réponses était marquée avant de vous parvenir. Y porter la main à la fin lui donne la composante manipulatrice de Contagion, et la réponse cesse d’être la vôtre.',
    ],
  },
} satisfies Partial<Messages['tour']['morena']>
