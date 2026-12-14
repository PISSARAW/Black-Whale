import { buildMoveset } from './movesetFactory'

const base = buildMoveset({
  fighterId: 'gon',
  mechanic: [
    'Le Jajanken concentre l’aura avant l’impact. Pierre engage à courte portée, Ciseaux allonge la frappe et Papier passe par la commande de projectile.',
    'Jajanken concentrates aura before impact. Rock commits at close range, Scissors extends the strike, and Paper uses the projectile command.',
  ],
  finisherCondition: [
    'Pierre à pleine puissance, à portée de poing.',
    'Full-power Rock, within punching distance.',
  ],
  labels: [
    'Direct|Jab',
    'Crochet|Hook',
    'Coup au corps|Body Blow',
    'Balayage|Sweep',
    'Poing sauté|Jumping Punch',
    'Talon plongeant|Diving Heel',
    'Direct en avançant|Advancing Jab',
    'Coup d’épaule|Shoulder Strike',
    'Contre du poing|Counterpunch',
    'Jajanken · Pierre|Jajanken · Rock',
    'Jajanken · Ciseaux|Jajanken · Scissors',
    'Jajanken · Pierre|Jajanken · Rock',
    'Jajanken · Pierre|Jajanken · Rock',
    'Projection|Throw',
    'Jajanken · Pierre à pleine puissance|Jajanken · Full-power Rock',
  ],
  speed: 0.96,
  power: 1.04,
  reach: -0.5,
  combos: [
    ['standingLight', 'forwardLight', 'standingHeavy'],
    ['lowLight', 'lowHeavy'],
    ['airLight', 'airHeavy'],
  ],
})

const rockSlots = new Set(['neutralSpecial', 'downSpecial', 'backSpecial'])

export const GON_MOVESET = {
  ...base,
  moves: base.moves.map((move) => {
    if (rockSlots.has(move.slot))
      return {
        ...move,
        auraCost: 36,
        guard: 'mid' as const,
        variant: 'standing' as const,
        tuning: {
          ...move.tuning,
          startup: 40,
          active: 5,
          recovery: 26,
          damage: 30,
          reach: 8.5,
          bottom: 3,
          top: 11,
          knockback: 5,
        },
      }
    if (move.slot === 'forwardSpecial')
      return {
        ...move,
        auraCost: 28,
        tuning: { ...move.tuning, startup: 30, damage: 17, reach: 13 },
      }
    if (move.slot === 'finisher')
      return { ...move, tuning: { ...move.tuning, startup: 52, damage: 42, reach: 8.5 } }
    return move
  }),
}
