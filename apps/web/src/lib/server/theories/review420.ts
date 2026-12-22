// P16 scores immediately before the editorial review, not new forecasts.
export interface ReviewNote {
  before: number
  fr: string
  en: string
}
export const review420: Readonly<Record<string, ReviewNote>> = {
  'bw-022': {
    before: 42,
    fr: 'La rencontre au casino rapproche deux des quatre protagonistes sans établir d’alliance.',
    en: 'The casino brings two of the four together without establishing an alliance.',
  },
  'bw-022-1-claim-pact': {
    before: 42,
    fr: 'Aucune instruction de Kurapika à Hisoka ne rattache cette rencontre à un pacte.',
    en: 'No instruction from Kurapika to Hisoka ties this meeting to a pact.',
  },
  'bw-022-1-claim-fight': {
    before: 45,
    fr: 'Ni Kurapika ni Chrollo ne rejoignent le duel. La rencontre partielle était déjà comptée.',
    en: 'Neither Kurapika nor Chrollo joins the duel. The partial meeting was already counted.',
  },
  'bw-041': {
    before: 50,
    fr: 'Le délai annoncé expire sans nouveau mensonge établi. La menace de la bête demeure conditionnelle.',
    en: 'The deadline passes without an established new lie. The beast’s threat remains conditional.',
  },
  'bw-041-1-claim-lie': {
    before: 40,
    fr: 'La réaction au cercueil ne livre aucune déclaration mensongère vérifiable avant la fin du 420.',
    en: 'The coffin reaction yields no verifiable false statement by the end of 420.',
  },
  'bw-041-1-claim-change': {
    before: 40,
    fr: 'La marque ne montre aucune transformation. La note suit le plafond du mensonge requis.',
    en: 'The mark shows no transformation. The required lie caps the score.',
  },
  'bw-050': {
    before: 39,
    fr: 'L’attaque immédiate fragilise la piste du contact. La note de la théorie en tient déjà compte.',
    en: 'The immediate attack weakens the contact theory. The parent score already accounts for it.',
  },
  'bw-050-1-claim-source': {
    before: 38,
    fr: 'Croiser Hisoka à l’étage ne révèle aucun échange antérieur de renseignements.',
    en: 'Meeting Hisoka on this tier reveals no earlier exchange of intelligence.',
  },
  'bw-063': {
    before: 67,
    fr: 'Le faux corps corrobore la divergence des perceptions. La durée reste fondée sur le cercueil.',
    en: 'The false body corroborates diverging perceptions. Duration still rests on the coffin scene.',
  },
  'bw-063-1-claim-escape': {
    before: 78,
    fr: 'La sortie vers le pont confirme que le prince a dévié de la mort prévue, déjà étayée face à Benjamin.',
    en: 'Reaching the deck confirms he avoided a predicted death, already supported against Benjamin.',
  },
  'bw-063-1-claim-duration': {
    before: 73,
    fr: 'Aucun chronométrage au casino ne distingue dix secondes d’une relance.',
    en: 'No casino timing distinguishes ten seconds from a restart.',
  },
  'bw-079': {
    before: 53,
    fr: 'L’esquive est observée. Le dispositif censé la neutraliser reste entièrement hypothétique.',
    en: 'The dodge is observed. The proposed countermeasure remains hypothetical.',
  },
  'bw-079-1-claim-vision': {
    before: 75,
    fr: 'La vision précède le déplacement salvateur. La lecture initiale couvre déjà ce coup.',
    en: 'The vision precedes the life-saving move. The original reading already covers this strike.',
  },
  'bw-079-1-claim-gum': {
    before: 45,
    fr: 'Aucun filet de gomme ne couvre les issues. La fuite ne teste donc pas un encerclement complet.',
    en: 'No gum net covers the exits. The escape therefore does not test full containment.',
  },
  'bw-080': {
    before: 42,
    fr: 'Le combat avec le prince ne met pas Chrollo en position de couvrir une retraite.',
    en: 'The fight with the prince does not put Chrollo in a position to cover a retreat.',
  },
  'bw-080-1-claim-survival': {
    before: 47,
    fr: 'Hisoka est vivant au casino, avant toute issue connue de la revanche.',
    en: 'Hisoka is alive at the casino before any known outcome of the rematch.',
  },
  'bw-084': {
    before: 48,
    fr: 'Atteindre le pont laisse ouverte la cause d’une mort ultérieure.',
    en: 'Reaching the deck leaves the cause of any later death open.',
  },
  'bw-084-1-claim-survive': {
    before: 78,
    fr: 'Le trajet par l’escalier atteste sa survie immédiate, déjà comptée au 420.',
    en: 'The stairway escape establishes immediate survival, already credited at 420.',
  },
  'bw-084-1-claim-collapse': {
    before: 35,
    fr: 'La disparition des passerelles ne montre ni rupture du rite ni décès imputable à celle-ci.',
    en: 'The missing bridges show neither ritual collapse nor a death attributable to it.',
  },
  'bw-092': {
    before: 48,
    fr: 'Le dispositif militaire ne désigne aucun complice de Beyond.',
    en: 'The military deployment identifies no accomplice of Beyond.',
  },
  'bw-092-1-claim-cleapatro': {
    before: 48,
    fr: 'Aucun ordre de Beyond ne modifie la lecture judiciaire de la visite de Cleapatro.',
    en: 'No order from Beyond changes the legal explanation for Cleapatro’s visit.',
  },
  'bw-092-1-claim-kaiser': {
    before: 41,
    fr: 'Les soldats du pont ne relient Kaiser à aucune opération d’extraction.',
    en: 'The deck soldiers do not connect Kaiser to any extraction.',
  },
  'bw-098': {
    before: 39,
    fr: 'Le danger rencontré vient de Hisoka. Aucun ordre de Morena ne relie les scènes.',
    en: 'Hisoka poses the immediate danger. No order from Morena links the scenes.',
  },
  'bw-098-1-claim-guards': {
    before: 42,
    fr: 'Les patrouilles retrouvées mortes ne documentent pas l’affrontement attendu au retour.',
    en: 'The dead patrols do not document the predicted confrontation on return.',
  },
  'bw-098-1-claim-death': {
    before: 39,
    fr: 'Le prince arrive vivant sur le pont. La stratégie de Morena pourrait encore intervenir plus tard.',
    en: 'The prince reaches the deck alive. Morena’s strategy could still come into play later.',
  },
  'bw-100': {
    before: 52,
    fr: 'La présence de Hisoka est établie. La cible et l’intention du piège restent inconnues.',
    en: 'Hisoka’s presence is established. The trap’s target and intent remain unknown.',
  },
  'bw-100-1-claim-trap': {
    before: 52,
    fr: 'Le prince soupçonne Hisoka. Même si ce soupçon était fondé, rien ne désigne la Brigade comme cible.',
    en: 'The prince suspects Hisoka. Even if correct, that would not identify the Troupe as the target.',
  },
  'bw-103': {
    before: 42,
    fr: 'La survie du prince ne donne à Chrollo ni mobile nouveau ni occasion observée.',
    en: 'The prince’s survival gives Chrollo neither a new motive nor an observed opportunity.',
  },
  'bw-103-1-claim-motive': {
    before: 35,
    fr: 'Aucun élément du casino ne rattache les ravisseurs de Sarasa à la mafia du prince.',
    en: 'Nothing at the casino links Sarasa’s abductors to the prince’s mafia.',
  },
  'bw-103-1-claim-kill': {
    before: 42,
    fr: 'Échapper à Hisoka laisse entière la question d’une attaque de Chrollo.',
    en: 'Escaping Hisoka leaves a possible attack by Chrollo unresolved.',
  },
  'bw-109': {
    before: 42,
    fr: 'Deux esquives réussies constituent un précédent limité face à une affirmation universelle.',
    en: 'Two successful evasions provide limited precedent for a universal claim.',
  },
  'bw-109-1-claim-prevent': {
    before: 42,
    fr: 'Le prince change de trajectoire. Il ne subit aucun impact réellement fatal qui testerait une protection absolue.',
    en: 'The prince changes course. No actual fatal hit tests absolute protection.',
  },
  'bw-120': {
    before: 42,
    fr: 'Les accès coupés modifient les trajets possibles sans identifier l’architecte du rite.',
    en: 'The severed routes change travel options without identifying who planned the ritual.',
  },
  'bw-120-1-claim-venue': {
    before: 42,
    fr: 'L’état actuel des passerelles ne renseigne pas sur le choix initial du navire.',
    en: 'The current state of the bridges says nothing about the initial choice of ship.',
  },
  'bw-120-1-claim-escape': {
    before: 45,
    fr: 'Le trajet suivi est celui du prince. Aucune sortie de Beyond ne coïncide avec cette diversion.',
    en: 'The route belongs to the prince. No escape by Beyond coincides with this diversion.',
  },
  'bw-128': {
    before: 47,
    fr: 'Hisoka menace un prince, mais cet épisode ne fixe aucune hiérarchie pour le dénouement.',
    en: 'Hisoka threatens a prince, but this episode establishes no hierarchy for the finale.',
  },
  'bw-128-1-claim-prince': {
    before: 52,
    fr: 'Se placer derrière le prince ne manifeste aucune réaction spécifique à sa bête.',
    en: 'Moving behind the prince shows no specific reaction to his beast.',
  },
  'bw-128-1-claim-final': {
    before: 47,
    fr: 'Un adversaire de passage peut aussi interrompre une fuite. Le duel situe la menace sans annoncer un affrontement final.',
    en: 'A passing opponent can also interrupt an escape. The duel establishes a threat without foreshadowing a final showdown.',
  },
  'bw-039': {
    before: 45,
    fr: 'La manipulation des perceptions au casino ne teste pas le contrôle des mensonges par la bête gardienne.',
    en: 'Perception changes at the casino do not test the guardian beast’s lie detection.',
  },
  'bw-039-1-claim-doubt': {
    before: 45,
    fr: 'Le faux corps ne constitue pas un mensonge verbal cru par le prince.',
    en: 'The false body is not a spoken lie believed by the prince.',
  },
  'bw-039-1-claim-truth': {
    before: 50,
    fr: 'Le soupçon sur les patrouilles ne confronte pas la bête à une vérité contestée.',
    en: 'Suspicion about the patrols does not confront the beast with a disputed truth.',
  },
  'bw-104': {
    before: 35,
    fr: 'Alerte lexicale écartée. La mort prévue vise le prince. Ni pacte avec Illumi ni attaque commune contre Chrollo.',
    en: 'Keyword match dismissed. The predicted death concerns the prince. No pact with Illumi or joint attack on Chrollo appears.',
  },
  'bw-132': {
    before: 75,
    fr: 'Le faux corps confirme le décalage. Le nombre de cycles et la continuité du Zetsu ne sont pas mesurés au casino.',
    en: 'The false body confirms the discrepancy. Cycle count and continuous Zetsu are not measured at the casino.',
  },
  'bw-132-1-claim-eyes': {
    before: 75,
    fr: 'Le déplacement est compatible avec le test de Theta sans isoler l’instant où les yeux se rouvrent.',
    en: 'The move fits Theta’s test without isolating the instant the eyes reopen.',
  },
  'bw-132-1-claim-window': {
    before: 75,
    fr: 'La séquence ne fournit pas de seconde mesure de la fenêtre définie au 387.',
    en: 'The sequence provides no second measurement of the window defined in 387.',
  },
  'bw-132-1-claim-chain': {
    before: 78,
    fr: 'L’esquive peut tenir dans une seule vision. La relance reste étayée par le 419.',
    en: 'The dodge may fit in one vision. Restarting remains supported by 419.',
  },
  'bw-132-1-claim-body': {
    before: 52,
    fr: 'Le double vu par Hisoka ne permet pas de compter les cycles face à Benjamin.',
    en: 'The double seen by Hisoka cannot establish the number of cycles against Benjamin.',
  },
  'bw-132-1-claim-break': {
    before: 70,
    fr: 'Aucune rupture minutée du Zetsu ne permet de dater le retour de la perception normale.',
    en: 'No timed Zetsu release establishes when normal perception resumes.',
  },
  'bw-132-1-claim-attack': {
    before: 75,
    fr: 'Les morts sans coup de feu ne montrent pas le prince attaquant avec son aura pendant le Zetsu.',
    en: 'Deaths without gunfire do not show the prince attacking with aura during Zetsu.',
  },
  'bw-132-1-claim-risk': {
    before: 70,
    fr: 'Éviter le coup est prudent même si le risque exact reste inconnu. Le corps réel n’est pas frappé.',
    en: 'Dodging is prudent even if the precise risk is unknown. The real body is not hit.',
  },
  'bw-136': {
    before: 70,
    fr: 'Le casino confirme que le prince a quitté vivant la scène de l’exécution, déjà établie au 418.',
    en: 'The casino corroborates the prince leaving the execution alive, already established in 418.',
  },
  'bw-136-1-claim-witness': {
    before: 70,
    fr: 'Hisoka fournit un parallèle au faux corps sans accès supplémentaire au point de vue de Benjamin.',
    en: 'Hisoka supplies a parallel false body without further access to Benjamin’s perspective.',
  },
  'bw-136-1-claim-alive': {
    before: 75,
    fr: 'L’arrivée sur le pont prolonge la survie observée après les coups sans constituer une nouvelle exécution.',
    en: 'Reaching the deck extends the observed survival after the blows without constituting another execution.',
  },
  'bw-011': {
    before: 65,
    fr: 'Aucune action sur le pont ne modifie les indices antérieurs d’une détention anticipée.',
    en: 'No action on deck changes earlier indications of anticipated detention.',
  },
  'bw-011-1-claim-capture': {
    before: 70,
    fr: 'La fuite du prince ne renseigne pas sur les intentions de Beyond lors de sa reddition.',
    en: 'The prince’s escape says nothing about Beyond’s intentions when surrendering.',
  },
  'bw-011-1-claim-agents': {
    before: 70,
    fr: 'Aucune coordination nouvelle avec Saiyu, Cleapatro ou Kaiser ne ressort de la scène.',
    en: 'The scene reveals no new coordination with Saiyu, Cleapatro or Kaiser.',
  },
  'bw-013': {
    before: 41,
    fr: 'Le lien indirect avec Beyond ne fournit aucune preuve de filiation de Fugetsu.',
    en: 'The indirect connection to Beyond provides no evidence of Fugetsu’s parentage.',
  },
  'bw-013-1-claim-kaiser': {
    before: 39,
    fr: 'Aucune instruction de Cleapatro à Kaiser ne vient relier leurs interventions distinctes.',
    en: 'No instruction from Cleapatro to Kaiser links their separate actions.',
  },
  'bw-040': {
    before: 42,
    fr: 'Le pouvoir utilisé au casino ne révèle aucune origine humaine liée à une sanction.',
    en: 'The casino ability reveals no human origin tied to punishment.',
  },
  'bw-040-1-claim-conversion': {
    before: 42,
    fr: 'Aucun menteur transformé ne peut être identifié dans le mécanisme du faux corps.',
    en: 'No transformed liar can be identified in the false-body mechanism.',
  },
  'bw-105': {
    before: 42,
    fr: 'Kalluto ne participe pas à la rencontre. Le rôle envisagé dans la traque reste ouvert.',
    en: 'Kalluto does not take part in the encounter. The proposed role in the hunt remains open.',
  },
  'bw-105-1-claim-death': {
    before: 42,
    fr: 'La mort anticipée est celle du prince. La Brigade ne porte aucun coup fatal à Hisoka dans cette scène.',
    en: 'The predicted death is the prince’s. The Troupe deals no fatal blow to Hisoka in this scene.',
  },
  'bw-121': {
    before: 37,
    fr: 'La situation sur le pont ne relie pas le départ de la Brigade au projet de Beyond.',
    en: 'The deck situation does not link the Troupe’s departure to Beyond’s plan.',
  },
  'bw-121-1-claim-response': {
    before: 37,
    fr: 'La présence de la cible à bord reste compatible avec la chasse. Elle ne date pas la décision d’embarquer.',
    en: 'The target’s presence aboard fits the hunt. It does not date the decision to board.',
  },
}
