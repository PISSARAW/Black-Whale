import { askMorena, dealTheGame, summariseGame, takeTheDeal } from '../src/contagion/game.js'
import type { Scene, Move } from './preparedScene.js'

const table = ['open-network', 'open-game']
const won = [...table, 'settle']
const recruited = [...won, 'witness-murder', 'infect']
const phases: Record<string, string[]> = {
  'open-network': [],
  'open-game': ['open-network'],
  'end-game': ['open-network'],
  'close-game': won,
  'witness-murder': won,
  infect: [...won, 'witness-murder'],
  'record-kill': recruited,
  'grant-unique-ability': [...recruited, 'record-kill', 'record-kill'],
}
export function gameSteps(action: string) {
  return phases[action] ?? table
}
function offer() {
  let game = dealTheGame({ marked: null, technique: 'melody' })
  while (game.phase === 'asking' && game.hand.length > 2)
    game = askMorena(game, game.questions[0]!, { random: () => 0.99 })
  return game
}
function finalHand() {
  const deal = offer()
  let game = takeTheDeal(deal, deal.graveyard[0]!)
  while (game.phase === 'asking') {
    const i = game.hand.findIndex((card) => card !== 'yes')
    game = askMorena(game, game.questions[0]!, { random: () => (i + 0.5) / game.hand.length })
  }
  return game
}
function prepareTable({ world }: Scene, action: string) {
  const all = Object.values(world.effects)
  const table = all.find((e) => e.attributes.game)
  const network = all.find((e) => e.attributes.memberIds)
  const member = all.find((e) => e.attributes.memberId)
  if (table && ['stake', 'refuse-stake', 'settle'].includes(action))
    Object.assign(table.attributes, summariseGame(action === 'settle' ? finalHand() : offer()))
  const selected = ['infect', 'end-game'].includes(action) ? network : (member ?? table)
  return { selected, table, member }
}
export function tableMove(scene: Scene, action: string): Move {
  const { selected, table, member } = prepareTable(scene, action)
  return {
    action,
    targets: action === 'open-network' ? [] : ['person'],
    parameters: {
      effectId: selected?.id,
      gameEffectId: table?.id,
      technique: 'melody',
      question: 'goal',
      card: offer().graveyard[0],
      victimStatus: 'nen-user',
      victimId: 'guest' + (member?.attributes.kills ?? 0),
      memberId: 'person',
    },
  }
}
