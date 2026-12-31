import type { CastCharacter } from '@black-whale/island-kit/cast/types'

type Interaction = 'address' | 'test'
type Scene = { direction: string; line?: string }

const scenes: Record<string, Partial<Record<Interaction, Scene>>> = {
  'gon-freecss': {
    address: {
      direction: 'Gon s’intéresse davantage à la manière de gagner la carte qu’à sa valeur.',
      line: 'Si on part maintenant, on peut encore tenter l’épreuve nous-mêmes.',
    },
    test: {
      direction: 'Il accepte le défi et cherche les règles avant de foncer.',
      line: 'D’accord ! Qu’est-ce qu’on doit réussir pour gagner ?',
    },
  },
  'kirua-zoldyck-killua': {
    address: {
      direction: 'Kirua vérifie ce que l’autre joueur sait déjà avant de parler de son classeur.',
      line: 'Dis-moi ce que tu as vu. Après, je déciderai ce que ça vaut.',
    },
    test: {
      direction: 'Il cherche une feinte ou une règle exploitable avant d’engager le combat.',
      line: 'Attends. Je veux d’abord voir comment tu comptes jouer.',
    },
  },
  'biscuit-krueger-bisky': {
    address: {
      direction: 'Biscuit transforme la demande en exercice et observe la posture.',
      line: 'Montre-moi ton Gyo. On parlera de cartes quand tu verras ce qui t’entoure.',
    },
    test: {
      direction: 'Elle propose un entraînement contrôlé, avec correction immédiate.',
      line: 'Recommence en gardant ton aura stable, et cette fois regarde bien mes mains.',
    },
  },
  'hisoka-morow': {
    address: {
      direction: 'Il reste évasif sur sa mission et jauge le potentiel de son interlocuteur.',
      line: 'Ça dépend. Quel intérêt j’aurais à te raconter ça ?',
    },
    test: {
      direction: 'Il accepte seulement si le défi éveille sa curiosité.',
      line: 'Voyons d’abord si tu peux encore me surprendre.',
    },
  },
  goreinu: {
    address: {
      direction: 'Il envisage une alliance si les responsabilités et le partage sont clairs.',
      line: 'On peut s’entraider. Mettons-nous d’accord sur le partage avant de partir.',
    },
    test: {
      direction: 'Il prépare ses deux créatures de Nen pour couvrir les angles.',
      line: 'Choisis bien où tu te places. J’ai deux partenaires avec moi.',
    },
  },
  'genthru-boomer': {
    address: {
      direction:
        'Il joue l’allié serviable et essaie d’obtenir des renseignements sur les cartes rares.',
      line: 'Tu peux me dire combien de cartes il vous reste à trouver ? Je connais du monde.',
    },
    test: {
      direction: 'Il préfère marchander les cartes avant d’en venir à la force.',
      line: 'Donne-moi la carte et je te laisse reprendre ta route.',
    },
  },
  razor: {
    address: {
      direction: 'Il se présente comme l’arbitre de Soufrabi et ramène la discussion aux règles.',
      line: 'Pour jouer, réunis ton équipe. Ensuite je vous expliquerai les règles.',
    },
    test: {
      direction: 'Il impose l’épreuve collective et vérifie que les deux équipes sont prêtes.',
      line: 'En place. Le match commence dès que tout le monde est prêt.',
    },
  },
  abengane: {
    address: {
      direction: 'Il examine le risque et transmet une information qui peut sauver le groupe.',
      line: 'Garde tes distances. Je vais t’expliquer ce qui se passe si tu le laisses approcher.',
    },
  },
  'tsezguerra-tsezugera': {
    address: {
      direction: 'Il évalue l’utilité d’un équipier d’après sa maîtrise du Nen.',
      line: 'Avant de parler d’une alliance, montre-moi sur quoi je peux compter.',
    },
  },
  eta: {
    address: {
      direction: 'Eta assure l’accueil et explique les commandes de base.',
      line: 'Ton anneau est enregistré. Appelle ton classeur pour consulter tes cartes.',
    },
  },
  elena: {
    address: {
      direction: 'Elena prend en charge les sorties et demande la destination.',
      line: 'Si tu souhaites quitter l’île, indique-moi d’abord ton port de destination.',
    },
  },
  bopobo: {
    test: {
      direction: 'Il défend son cercle et provoque quiconque essaie de l’en faire sortir.',
      line: 'Fais-moi franchir le cercle. Sinon tu n’iras pas plus loin.',
    },
  },
}

export function reactTo(character: CastCharacter, interaction: Interaction): Scene {
  return scenes[character.id]?.[interaction] ?? { direction: character.behavior }
}

export function canMeet(character: CastCharacter, version: number) {
  return character.group !== 'outside' && character.appearances[version]?.startsWith('Scène')
}
