import type { Coin } from './model'
export const group4: Coin[] = [
  {
    id: 'bw-174',
    key: 'flip',
    chapter: 403,
    actors: ['prince-zhanglei', 'coventoba'],
    title: { fr: 'Il faudrait jouer à pile ou face', en: 'A coin toss could activate the power' },
    premise: {
      fr: 'Les deux faces rappellent la dualité que revendique le troisième prince.',
      en: 'The two sides recall the third prince’s dual nature.',
    },
    condition: {
      fr: 'Lancer la pièce déclenche le pouvoir à distance',
      en: 'Tossing the coin activates its power remotely',
    },
    summary: {
      fr: 'Le côté visible à la retombée pourrait déterminer la fonction activée loin de la Bête.',
      en: 'The side facing up could determine which function activates away from the beast.',
    },
    check: {
      fr: 'Observer un lancer loin de la chambre 1003.',
      en: 'Observe a toss far from room 1003.',
    },
    test: {
      fr: 'Comparer les résultats de pile et de face.',
      en: 'Compare heads and tails outcomes.',
    },
    objection: {
      fr: 'Les motifs peuvent être des marques d’identité sans fonction de tirage.',
      en: 'The designs might mark identity without governing a draw.',
    },
    limit: {
      fr: 'Pouvoir emporter une pièce ne garantit pas une activation à distance.',
      en: 'Portability does not establish remote activation.',
    },
  },
  {
    id: 'bw-175',
    key: 'spending',
    chapter: 403,
    actors: ['prince-zhanglei', 'coventoba'],
    title: {
      fr: 'Un achat réel activerait la monnaie',
      en: 'A real purchase could activate the coin',
    },
    premise: {
      fr: 'Une pièce a normalement vocation à circuler en échange d’un bien.',
      en: 'A coin normally changes hands in exchange for goods.',
    },
    condition: {
      fr: 'Un commerçant ou un automate accepte la pièce',
      en: 'A merchant or machine accepts the coin',
    },
    summary: {
      fr: 'Un distributeur payé avec la monnaie pourrait délivrer un objet surnaturel.',
      en: 'A vending machine paid with the coin might dispense a supernatural item.',
    },
    check: {
      fr: 'Vérifier qu’un paiement ordinaire aboutit.',
      en: 'Check that an ordinary payment succeeds.',
    },
    test: {
      fr: 'Isoler l’effet produit par l’achat plutôt que par un simple don.',
      en: 'Isolate the effect of a purchase from that of a gift.',
    },
    objection: {
      fr: 'Une monnaie de Nen ne possède pas forcément de cours légal.',
      en: 'A Nen coin need not be legal tender.',
    },
    limit: {
      fr: 'Un objet de Nen pourrait être rejeté par un automate.',
      en: 'A machine might reject a Nen object.',
    },
  },
  {
    id: 'bw-176',
    key: 'pact',
    chapter: 403,
    actors: ['prince-zhanglei', 'kurapika', 'longhi', 'prince-tserriednich'],
    title: {
      fr: 'Kurapika combinerait la monnaie avec le pouvoir de Longhi',
      en: 'Kurapika could combine a coin with Longhi’s power',
    },
    premise: {
      fr: 'Kurapika négocie avec plusieurs camps dont celui de Longhi.',
      en: 'Kurapika negotiates with several camps including Longhi’s.',
    },
    condition: {
      fr: 'Kurapika peut mobiliser les deux pouvoirs ensemble',
      en: 'Kurapika can use both powers together',
    },
    summary: {
      fr: 'L’association donnerait à Kurapika un avantage décisif contre Tserriednich ou la Brigade.',
      en: 'Combining the two could give Kurapika a decisive advantage against Tserriednich or the Troupe.',
    },
    check: {
      fr: 'Vérifier la compatibilité des conditions des deux pouvoirs.',
      en: 'Check whether the conditions of both powers can coexist.',
    },
    test: {
      fr: 'Identifier ce que la combinaison change dans l’affrontement.',
      en: 'Identify how the combination changes the fight.',
    },
    objection: {
      fr: 'Une alliance politique ne garantit aucune synergie de Nen.',
      en: 'A political alliance guarantees no Nen synergy.',
    },
    limit: {
      fr: 'Les obligations du pacte pourraient empêcher cet usage.',
      en: 'The pact’s terms could preclude such use.',
    },
  },
  {
    id: 'bw-177',
    key: 'count',
    chapter: 403,
    actors: ['prince-zhanglei', 'coventoba'],
    title: {
      fr: 'Le chiffre indiquerait le nombre de capacités',
      en: 'The number could count available abilities',
    },
    premise: {
      fr: 'Le nombre gravé augmente et la Bête possède plusieurs fonctions.',
      en: 'The inscription rises and the beast has multiple functions.',
    },
    condition: {
      fr: 'Une pièce peut donner plusieurs capacités au même porteur',
      en: 'One coin can grant several abilities to one holder',
    },
    summary: {
      fr: 'À la valeur 10, le porteur pourrait débloquer dix capacités distinctes.',
      en: 'At a value of 10 the holder might unlock ten distinct abilities.',
    },
    check: {
      fr: 'Distinguer plusieurs pouvoirs des variantes d’un seul Hatsu.',
      en: 'Distinguish multiple powers from variants of a single Hatsu.',
    },
    test: {
      fr: 'Compter les capacités obtenues avec une pièce de 10.',
      en: 'Count the abilities obtained with a coin marked 10.',
    },
    objection: {
      fr: 'Le nombre peut mesurer une quantité d’aura plutôt qu’un catalogue.',
      en: 'The number might measure aura rather than count abilities.',
    },
    limit: {
      fr: 'Plusieurs fonctions de la Bête peuvent se répartir entre plusieurs personnes.',
      en: 'The beast’s functions might be divided among different people.',
    },
  },
  {
    id: 'bw-178',
    key: 'army',
    chapter: 404,
    actors: ['prince-zhanglei', 'tenftory', 'kurapika'],
    startSeconds: 378,
    title: {
      fr: 'Zhang Lei constituerait une armée nationale de Nen',
      en: 'Zhang Lei could build a national Nen army',
    },
    premise: {
      fr: 'La production quotidienne permet une distribution régulière à ses serviteurs.',
      en: 'Daily production allows regular distribution among retainers.',
    },
    condition: {
      fr: 'Zhang Lei distribue les pièces à grande échelle',
      en: 'Zhang Lei distributes coins on a large scale',
    },
    summary: {
      fr: 'Sur plusieurs années, le prince pourrait former une force militaire de fidèles initiés au Nen.',
      en: 'Over several years the prince could build a loyal military force of Nen users.',
    },
    check: {
      fr: 'Mesurer la diffusion au-delà de la garde personnelle.',
      en: 'Measure distribution beyond the personal guard.',
    },
    test: {
      fr: 'Identifier une unité militaire formée grâce aux monnaies.',
      en: 'Identify a military unit trained through the coins.',
    },
    objection: {
      fr: 'Une pièce par jour limite la vitesse de recrutement.',
      en: 'One coin per day limits recruitment speed.',
    },
    limit: {
      fr: 'Le prince pourrait réserver les pièces à quelques proches.',
      en: 'The prince may reserve coins for a few trusted aides.',
    },
  },
]
