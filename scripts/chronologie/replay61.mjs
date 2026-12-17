import assert from 'node:assert/strict'
import { propagate } from './constraints.mjs'

// Second review. The event catalogue dates opening captions, sometimes shared
// by several locations. These windows date the specific actions named below.
const notes = {
  407: [
    'Le signalement commence à 13 h. Les 328 mots jusqu’aux consignes de sécurité prennent environ 109 à 164 s. Les soldats peuvent parler pendant la captivité de Borksen.',
    'En remontant depuis la sirène, on retranche les deux blocs de dialogue. Le dernier contact vers 12 h 30 laisse assez de temps pour un transfert, sans en fixer la durée.',
  ],
  408: [
    'Les 1 977 mots du récit occupent 659 à 989 s de parole. On autorise cinq minutes de silences en plus. Le début du récit borne aussi la fin des règles du jeu.',
  ],
  409: [
    'Entre le baiser et la déduction, le mélange des cartes peut accompagner les 392 mots. La secousse suit l’élimination des autres niveaux. Aucun délai supplémentaire pour le mélange.',
    'Les consignes aux trois niveaux inférieurs précèdent la négociation du Marché dans ce scénario. Les deux autres annonces passent pendant la réponse. Le baiser est le point commun aux deux calculs.',
  ],
  410: [
    'Du raisonnement sur la cachette au oui, on laisse 129 à 255 s. Le compte à rebours final fait partie de cet échange et ne décale pas la réponse une seconde fois.',
    'Du bilan des disparitions au rapport sur Zhang Lei, environ 183 mots, soit au moins 61 s. On teste un rapport unique avec 417.4 malgré la divergence sur les escadrons.',
    'Une arrivée à 14 h 55 laisse environ quarante minutes depuis le signal. Le rapport de Chiyamasi doit déjà être parvenu à Benjamin si les deux chapitres reprennent le même échange.',
  ],
  411: [
    'Les 60 premiers mots de l’appel prennent 20 à 30 s. La réponse de Benjamin peut donc rester dans la minute de 8 h.',
    'La réception est simultanée à l’appel. Si le locuteur commence à 8 h pile, la conversation de 67 mots peut finir vers 8 h 00 min 22 à 34 s.',
    'Les 105 mots à partir de la question de Kaiser prennent 35 à 53 s. On conserve le repère collectif de 8 h sans attendre la fin de l’appel.',
    'Avant le cours, compter au moins 64 s pour environ 194 mots avec Fukataki, puis au moins une minute de trajet. Le début de cet échange recule donc avant 8 h 58.',
    'La séance de 9 h borne le départ de Sarahell en amont. L’annonce de 9 h 15 en 1014 laisse quinze minutes à la présentation des participants.',
    'La porte sépare Oito du groupe. Sa présence peut couvrir le début du cours comme son interruption. Le texte ne donne aucun instant d’entrée dans cette pièce.',
  ],
  412: [
    'Le report est prononcé après environ 39 à 60 s de dialogue à compter de 9 h 15, avec une marge de réaction. Dix heures désigne la reprise annoncée.',
    'Environ 97 mots, soit 32 à 49 s, précèdent la consigne à Shimanu. Le retour en arrière du J10 reste indépendant de tous les trajets du J12.',
    'Le salut du juge ne fournit aucun trajet depuis la 1014. Le nombre de dossiers ne mesure pas une durée de lecture pendant cet entretien.',
  ],
  413: [
    'Les 42 mots sur la flamme occupent environ 14 à 21 s chez Nasubi. Aucune transmission à la 1009 ne permet de reporter ce délai sur Halkenburg.',
    'Le tir précède la réflexion. L’ordre de Benjamin peut tomber pendant celle-ci. On ne séquence donc pas les deux pensées.',
    'Les 27 mots des premiers ordres, puis les 165 mots de l’accusation et de la défense, imposent au moins 64 s avant l’explication de la marque.',
    'Les quelque 453 mots de l’explication et des instructions demandent au moins 151 s avant le déploiement. Les nausées allongent éventuellement la scène.',
    'La radio reçue par le groupe de Marayam fixe le départ du déploiement. Dix minutes restent avant que les soldats postés devant la 1009 annoncent leur attente.',
    'Le signal relie la table de Morena, la détention et les suites. Les deux contrôles souhaités en quinze minutes donnent un objectif à 14 h 30, sans preuve de réussite.',
  ],
  414: [
    'Les cinq minutes restantes incluent l’alerte de Rice et la réaction de Luzurus. La neutralisation rapportée ensuite ne date pas la fuite.',
    'On date ici le relais à Luzurus. Au moins 11 s pour les 33 mots échangés en amont, si l’attaque débute à 14 h 10 pile. Les 173 mots suivants exigent encore au moins 57 s avant la proclamation.',
    'Déjà sur place à 14 h 10, les soldats peuvent agir dès 14 h 15. Le délai de recherche en 1009 commence au signal.',
    'Des amis de Kurapika au parent d’Oito, 85 mots demandent au moins 28 s avant la préparation du message, en retenant le J12.',
  ],
  415: [
    'Le raccord avec la poste suppose que la mention de mercredi soit erronée. Les 25 minutes jusqu’à la proclamation incluent la rédaction des cartes.',
    'On date la remise, après au moins 95 s de parole depuis 13 h 50. La marge de cinq minutes couvre aussi l’échange inaudible. Aucun délai postal ajouté.',
    'La demande de couper le son et l’ordre de Benjamin peuvent tenir dans la même minute. La demande ne fixe pas le moment du premier tir.',
    'La répétition entendue en 1003 précède le placement avec Balsamilco. Le délai jusqu’à la salle à manger reste inconnu.',
    'Le Zetsu continue pendant le signal. Le test de la bouteille est antérieur, les instructions à Salkov viennent ensuite.',
    'On date l’ordre à Tubeppa après 26 mots aux chercheurs. Si elle reste pour les 277 mots suivants, prévoir au moins 92 s puis 30 s de marche avant la rencontre.',
    'Le départ supposé de Tyson doit laisser au moins 30 s de marche avant le dialogue en 1001. Aucun échange ne donne la vitesse de son escorte.',
    'Le rapport de Ridge suppose Kanjidol déjà maîtrisé. Le signal date le rapport dans cette lecture, le geste lui-même peut être antérieur.',
    'Les 45 mots sur l’évacuation et Fugetsu prennent 15 à 23 s. La consigne peut être donnée en marchant, sans aller rejoindre Fugetsu.',
    'Les sept mots à la radio prennent environ 2 à 4 s avant la réaction de Biscuit. On date la réception, quinze minutes avant la proclamation.',
    'Le confinement est constaté 20 minutes après le signal. Les cartes ont déjà changé de mains dans le scénario du J12. Oito ne confirme pas leur livraison.',
  ],
  416: [
    'Première injonction dans la minute de la sirène. Les 84 mots avant Moswana prennent 28 à 42 s, plus au maximum 30 s de réactions dans ce scénario.',
    'Après le geste, compter 148 mots sur place, puis 53 en route vers la 1004 et 74 à la porte et à l’intérieur. On superpose le rapport en route à une marche de 15 à 300 s.',
    'Les 86 mots à Salkov puis les 74 mots de la confrontation doivent tenir avant le tir. Les instructions peuvent commencer pendant que Benjamin est encore avec Camilla.',
    'Le tir termine les deux parcours. On ajoute au plus 60 s pour les réactions et le franchissement de la porte, en plus de la marche et des dialogues.',
  ],
  417: [
    'Le premier commentaire suit le tir de 0 à 5 s. On réserve ensuite 212 mots en 1004 avant le départ vers la 1001.',
    'Avant l’aérosol, on superpose les 237 mots du rapport à la marche de 30 à 300 s, puis on compte 229 mots en présence des princes. Marge totale de réaction de 60 s.',
    'Après l’entrée en 1009, la découverte doit laisser au moins une minute pour le réveil et le transfert avant la détention commune.',
    'Le soldat confirme la détention avant les 29 derniers mots du rapport et les 229 mots en 1001. La mise en détention précède donc l’aérosol d’au moins 86 s. La conversation peut continuer ensuite.',
    'Après la pulvérisation, environ 429 mots avant le rapport de fuite, soit au moins 143 s. La reprise du chapitre 410 pourrait être le même rapport avec deux versions des ordres.',
    'Le recours envisagé au ministère suppose le rapport déjà reçu. Faute de cartouche pour cette pensée, on conserve cinq minutes de part et d’autre de l’arrivée.',
  ],
  418: [
    'Après le test de la bouteille, le prince constate que dix secondes se sont écoulées dans le monde réel. Le début du test précède donc la sirène d’au moins dix secondes.',
    'Même coup de feu qu’en 416.3. On date le tir apparent, indépendamment du moment où le prince en a eu la prévision.',
    'Le contrôle des occupants puis la négociation sur le cercueil suivent le tir. On conserve entre 15 s et 5 min avant la discussion de la veillée.',
    'Environ 429 mots jusqu’au départ, soit au moins 143 s. On conserve le plafond de quinze minutes pour les contrôles et les silences. Le transfert prévu à 6 h est futur.',
  ],
  419: [
    'Après la sortie, le prince teste la limite de portée. Les 35 à 36 m sont mesurés depuis l’activation. Les 10 à 180 s restent une hypothèse de déplacement.',
    'Le constat de portée précède les quatre victimes. On garde 10 à 180 s pour l’approche et l’action, sans multiplier le même intervalle par quatre.',
    'Entre les victimes et le test suivant, 2 à 90 s dans le modèle. Les dix secondes de la nouvelle lecture commencent ensuite.',
    'Les repères de 2 à 10 s appartiennent à une seule lecture. On conserve 102 à 202 s au total jusqu’au verrouillage, distinct de la sirène de 14 h 15.',
    'La passerelle fermée motive le détour. On garde 20 à 420 s jusqu’au casino, sans supposer que le rayon du pouvoir mesure le couloir.',
  ],
  420: [
    'Les corps peuvent être visibles dès le seuil ou après inspection. On laisse 0 à 60 s après l’arrivée, sans attribuer au prince le temps des combats précédents.',
    'Le bruit du jeu précède l’apparition de Hisoka. Les 5 à 180 s couvrent la recherche. La portée du Nen ne fournit aucune vitesse de déplacement de Hisoka.',
    'La vision peut commencer au contact ou dans la minute suivante. La blessure anticipée ne crée aucun délai de soins dans le trajet réel.',
    'Le prince vérifie les sorties puis emprunte l’escalier. On conserve 15 à 300 s après la vision. Le gain horaire vient du tir et de la veillée en amont.',
  ],
}

// Seconds between actions, not between chapter headings. An omitted maximum
// means that dialogue only gives a lower bound. Keep old assumptions explicit.
export const replayEdges = [
  ['407.1', '408.0', 514, 1072],
  ['408.0', '413.5', 659, 1289],
  ['413.5', '409.1', 140, 271],
  ['409.1', '409.0', 130, 256],
  ['409.0', '410.0', 129, 255],
  ['410.1', '417.4', 61],
  ['417.4', '410.2', 0],
  ['411.0', '411.1', 0, 0],
  ['411.3', '411.4', 64 + 60],
  ['411.4', '412.0', 939, 1019],
  ['413.2', '413.3', 64],
  ['413.3', '413.4', 151],
  ['413.4', '413.5', 900, 900],
  ['414.0', '414.1', 11],
  ['414.1', '413.5', 57],
  ['414.2', '413.5', 300, 300],
  ['414.3', '415.0', 28],
  ['415.0', '415.1', 95, 443],
  ['415.2', '416.0', 0, 59],
  ['415.3', '417.3', 0],
  ['415.4', '416.2', 0],
  ['413.5', '415.5', 8],
  ['415.5', '417.1', 92 + 30 + 76],
  ['415.6', '417.1', 30 + 76],
  ['416.0', '416.1', 28, 72],
  ['416.1', '416.3', 49 + Math.max(17, 15) + 24, 74 + Math.max(27, 300) + 37 + 60],
  ['416.2', '416.3', 28 + 24],
  ['416.3', '418.1', 0, 0],
  ['416.3', '417.0', 0, 5],
  ['417.0', '417.1', 70 + Math.max(79, 30) + 76, 106 + Math.max(119, 300) + 115 + 60],
  ['417.2', '417.3', 60, 1200],
  ['417.3', '417.1', 86],
  ['417.2', '417.4', 30, 1200],
  ['417.1', '417.4', 143],
  ['417.4', '417.5', 0],
  ['418.0', '413.5', 10],
  ['418.1', '418.2', 15, 300],
  ['418.2', '418.3', 143, 900],
  ['418.3', '419.0', 10, 180],
  ['419.0', '419.1', 10, 180],
  ['419.1', '419.2', 2, 90],
  ['419.2', '419.3', 102, 202],
  ['419.3', '419.4', 20, 420],
  ['419.4', '420.0', 0, 60],
  ['420.0', '420.1', 5, 180],
  ['420.1', '420.2', 0, 60],
  ['420.2', '420.3', 15, 300],
]

export function replay61(rows) {
  const windows = new Map()
  for (const [chapter, items] of Object.entries(notes)) {
    items.forEach((note, i) => {
      const id = chapter + '.' + i
      const r = rows.get(id)
      const { lo, hi } = r.sequence.action ?? r.model ?? r
      r.replay = { note, previous: [lo, hi] }
      // The caption dates the attack, not the subsequent relay to Luzurus.
      windows.set(id, { day: r.day, lo, hi: id === '414.1' ? rows.get('413.5').lo : hi, why: '' })
    })
  }
  assert.equal(windows.size, 61)
  propagate(windows, replayEdges)
  for (const [id, { lo, hi }] of windows) {
    // All differences are integral. The rounded midpoint of two feasible
    // schedules is itself feasible, including the shared shot and phone call.
    Object.assign(rows.get(id).replay, { lo, hi, example: Math.floor((lo + hi) / 2) })
  }
}
