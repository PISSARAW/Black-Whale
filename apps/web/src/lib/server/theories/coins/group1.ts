import type { Coin } from './model'
export const group1: Coin[] = [
  {
    id: 'bw-159',
    key: 'growth',
    chapter: 404,
    actors: ['prince-zhanglei', 'bill', 'kurapika'],
    title: {
      fr: 'Bill pourrait accélérer la maturation des monnaies',
      en: 'Bill could speed up coin maturation',
    },
    premise: {
      fr: 'Erigeron stimule la croissance du vivant. La pièce vient d’une Bête de Nen.',
      en: 'Erigeron promotes biological growth. A Nen beast produces the coin.',
    },
    condition: {
      fr: 'Erigeron agit sur une pièce matérialisée',
      en: 'Erigeron affects a conjured coin',
    },
    summary: {
      fr: 'Si la pièce prolonge la Bête, Bill pourrait raccourcir l’attente sans changer de porteur.',
      en: 'If the coin extends the beast, Bill could shorten the wait without changing holders.',
    },
    check: {
      fr: 'Vérifier que la pièce réagit directement à Erigeron.',
      en: 'Check whether the coin itself responds to Erigeron.',
    },
    test: {
      fr: 'Comparer le délai avec une pièce témoin du même âge.',
      en: 'Compare the delay with an untreated coin of the same age.',
    },
    objection: {
      fr: 'Accélérer une croissance ne fait pas passer le temps.',
      en: 'Accelerating growth does not make time pass.',
    },
    limit: {
      fr: 'La pièce pourrait être inerte même si la Bête est vivante.',
      en: 'The coin could be inert even if the beast is alive.',
    },
  },
  {
    id: 'bw-160',
    key: 'judas',
    chapter: 403,
    actors: ['prince-zhanglei', 'prince-halkenburg'],
    startSeconds: 389,
    title: {
      fr: 'Un proche de Halkenburg le trahirait pour des pièces',
      en: 'A follower could betray Halkenburg for coins',
    },
    premise: {
      fr: 'Le groupe de douze autour de Halkenburg rappelle à manganimist les disciples du Christ.',
      en: 'The twelve around Halkenburg remind manganimist of Christ’s disciples.',
    },
    condition: {
      fr: 'Un partisan de Halkenburg négocie avec Zhang Lei',
      en: 'A follower of Halkenburg bargains with Zhang Lei',
    },
    summary: {
      fr: 'Comme Judas pour trente pièces d’argent, un fidèle livrerait son prince en échange de monnaies de Nen.',
      en: 'Like Judas taking thirty pieces of silver, a follower would betray his prince for Nen coins.',
    },
    check: {
      fr: 'Identifier un émissaire du neuvième prince auprès du troisième.',
      en: 'Identify a go-between from the ninth prince’s camp.',
    },
    test: {
      fr: 'Rechercher un paiement lié à la trahison.',
      en: 'Look for a payment tied to the betrayal.',
    },
    objection: {
      fr: 'Le parallèle biblique ne désigne aucun traître.',
      en: 'The biblical parallel identifies no traitor.',
    },
    limit: {
      fr: 'Une prise de contact peut relever de la diplomatie ordinaire.',
      en: 'Contact could be routine diplomacy.',
    },
  },
  {
    id: 'bw-161',
    key: 'random',
    chapter: 403,
    actors: ['prince-zhanglei', 'coventoba'],
    startSeconds: 282,
    title: {
      fr: 'La Bête tirerait un effet au hasard',
      en: 'The beast could draw a random effect',
    },
    premise: {
      fr: 'Zhang Lei plaisante sur Parupunte, un sort de Dragon Quest aux résultats imprévisibles.',
      en: 'Zhang Lei jokes about Hocus Pocus, a Dragon Quest spell with unpredictable results.',
    },
    condition: {
      fr: 'Rendre la pièce déclenche un tirage',
      en: 'Returning a coin triggers a draw',
    },
    summary: {
      fr: 'À conditions égales, un porteur pourrait obtenir une récompense et un autre provoquer une catastrophe.',
      en: 'Under identical conditions one holder might win a reward and another cause a disaster.',
    },
    check: {
      fr: 'Repérer un tirage au moment du dépôt.',
      en: 'Look for a draw when the coin is deposited.',
    },
    test: {
      fr: 'Comparer des activations identiques dont les résultats divergent.',
      en: 'Compare identical activations with different outcomes.',
    },
    objection: {
      fr: 'Une condition cachée donnerait la même impression de hasard.',
      en: 'A hidden condition could produce the same appearance of chance.',
    },
    limit: {
      fr: 'La plaisanterie ne donne aucune règle d’activation.',
      en: 'The joke specifies no activation rule.',
    },
  },
  {
    id: 'bw-162',
    key: 'bank',
    chapter: 403,
    actors: ['prince-zhanglei', 'kurapika'],
    title: {
      fr: 'Zhang Lei ouvrirait une banque de Nen',
      en: 'Zhang Lei could operate a Nen bank',
    },
    premise: {
      fr: 'Le nombre gravé augmente comme le solde d’un placement.',
      en: 'The number rises like the balance of an investment.',
    },
    condition: {
      fr: 'Le porteur dépose volontairement son aura',
      en: 'The holder voluntarily deposits aura',
    },
    summary: {
      fr: 'Une fois la monnaie rendue, Zhang Lei pourrait employer l’aura investie ou la prêter à un tiers.',
      en: 'Once the coin returns, Zhang Lei could use the invested aura or lend it to someone else.',
    },
    check: {
      fr: 'Mesurer la valeur juste après un apport volontaire.',
      en: 'Measure the value immediately after a voluntary deposit.',
    },
    test: {
      fr: 'Suivre l’aura du déposant jusqu’à un emprunteur.',
      en: 'Trace the depositor’s aura to a borrower.',
    },
    objection: {
      fr: 'Une hausse automatique ne démontre aucun dépôt volontaire.',
      en: 'Automatic growth does not demonstrate a voluntary deposit.',
    },
    limit: {
      fr: 'L’aura stockée pourrait venir de la Bête elle-même.',
      en: 'The stored aura might come from the beast itself.',
    },
  },
  {
    id: 'bw-163',
    key: 'market',
    chapter: 400,
    actors: ['prince-zhanglei', 'kurapika'],
    title: {
      fr: 'Une monnaie permettrait d’acheter le Hatsu d’un autre porteur',
      en: 'A coin could buy another holder’s Hatsu',
    },
    premise: {
      fr: 'Le système de dettes de Leol inspire l’idée d’un échange entre détenteurs.',
      en: 'Leol’s system of debts inspires the idea of trade between holders.',
    },
    condition: {
      fr: 'La Bête fixe un prix pour chaque capacité',
      en: 'The beast sets a price for each ability',
    },
    summary: {
      fr: 'Une pièce assez chère permettrait d’acquérir de force le pouvoir d’un autre membre du réseau.',
      en: 'A valuable enough coin could force another participant to give up an ability.',
    },
    check: {
      fr: 'Identifier le seuil demandé pour un Hatsu précis.',
      en: 'Identify the price quoted for a specific Hatsu.',
    },
    test: {
      fr: 'Vérifier l’origine du pouvoir et le consentement du cédant.',
      en: 'Check the ability’s origin and the seller’s consent.',
    },
    objection: {
      fr: 'Créer une capacité nouvelle ne requiert aucun vendeur.',
      en: 'Granting a new ability would require no seller.',
    },
    limit: {
      fr: 'Leol impose ses propres conditions, qui ne s’appliquent pas forcément ici.',
      en: 'Leol’s terms need not apply here.',
    },
  },
]
