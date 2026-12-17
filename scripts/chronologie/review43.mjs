import assert from 'node:assert/strict'
import { propagate } from './constraints.mjs'
import { replayEdges } from './replay61.mjs'

// A continuous reading is optional. Preserve the wider replay for comparison.
// In particular, do not substitute the time of a witness for an arrival.
const notes = {
  407.1:
    'Le contrôle des soldats à 13 h ne passe jamais dans la cachette. Le contact de 12 h 30 est antérieur à toute la fenêtre calculée. Les règles exposées par Morena restent le seul chronomètre.',
  '408.0':
    'La dernière carte jouée laisse Non et Retour quand la sirène interrompt la réflexion de Borksen. Le chapitre 409 reprend le début de cette annonce. Aucun second préambule à soustraire.',
  409.1:
    'Les 223 mots à la table avant le niveau 1 dépassent les 53 mots diffusés pour le niveau 2. Les 30 derniers mots à la table peuvent chevaucher les 36 du niveau 1. On conserve les pauses du jeu.',
  '409.0':
    'Le baiser est hors champ. Le décompte à zéro est ultérieur à la secousse. Même avec le nombre de cartes restantes, on ne peut pas mesurer le temps du contact.',
  '410.0':
    'À la fin de la partie, la carte est glissée, retournée puis froissée. Le décompte de trois à zéro est déjà compris dans le dialogue. La pensée de refus ne retarde pas le oui à voix haute.',
  410.1:
    'On date le bilan des trois disparitions. Même rapport sur Zhang Lei en 410 et 417 si les versions divergent seulement sur les escadrons. Pour les 183 mots avant ce rapport, 61 à 92 s de parole et jusqu’à 2 min pour la fouille et la liaison radio.',
  411.3:
    'Fukataki entend le départ avant le cours et Sarahell est reconnue en 1014. Ni la durée de son contrôle à l’entrée ni une éventuelle attente en avance ne sont connues.',
  411.5:
    'Sarahell situe le bébé dans la chambre principale. On date cette observation pendant la présence d’Oito. Au moins 145 mots de Kurapika depuis 9 h et encore 501 mots sélectionnés avant la réaction de 9 h 15. Les apartés simultanés sont exclus.',
  '412.0':
    'La protestation de Slakka enchaîne directement sur la révélation de Kurapika. Lecture continue des 119 mots à 2–3 mots/s, avec au plus 15 s pour le rire et les réactions avant le report.',
  412.1:
    'La préparation du repas demandée à Shimanu ne précise ni le service ni l’heure du repas. Le délai approximatif de 48 heures reste la seule ancre de ce souvenir du J10.',
  412.2:
    'Beyond dit avoir attendu le juge. Il ne chiffre pas cette attente. Les pensées de Kurapika en 1014 ne sont pas un déplacement du juge. Le rapprochement avec 10 h reste fragile.',
  413.1:
    'Benjamin réagit à la secousse et Halkenburg pense à sa stratégie, déjà attaché. On peut synchroniser la secousse, pas le début de cette pensée avec les paroles de Nasubi.',
  413.2:
    'Les dix heures de Benjamin sont arrondies à neuf heures et demie au chapitre 410. En testant un arrondi à la demi-heure, il s’est écoulé 15 à 45 min depuis les symptômes, à quelques secondes près pour l’ordre initial.',
  413.3:
    'Entre le premier ordre pour la 1009 et la marque de Furykov, 192 mots donnent 64 à 96 s. On teste au plus 90 s supplémentaires pour les nausées, l’examen des fioles et la réflexion.',
  414.1:
    'Bharate repère les soldats, Rice appelle et Luzurus réclame de l’eau. Les 33 mots avant le rapport occupent 11 à 17 s. On admet 30 s supplémentaires pour gagner la porte si Bharate réagit dès 14 h 10.',
  414.3:
    'Oito laisse en suspens sa proposition postale. Si la question de Kurapika sur le magasin la reprend à 13 h 50, les 85 mots précédents occupent 28 à 43 s, plus 15 s de réaction au maximum.',
  415.1:
    'La conversation inaudible coupe le passage entre rédaction et remise. Les 58 mots avec Babimyna suivent la demande. Les huit cartes adressées ne prouvent pas que huit textes ont été rédigés sur place.',
  415.5:
    'Si Rihan attend les 35 mots de l’alerte initiale, puis prononce les 26 mots aux chercheurs, il ordonne le départ après 20 à 31 s de voix et au plus 15 s de réaction.',
  415.6:
    'Le soldat confirme la présence des deux princes dès la première réponse. Tyson doit donc avoir marché avant les 231 mots restants du rapport et les 229 mots de l’entretien. On réserve 30 s au trajet.',
  415.7:
    'Ridge répond après 34 mots de Basho et des gardes sur les disparus. On situe son témoignage au moins 11 s après la sirène si leur échange commence au signal. La contention de Kanjidol est antérieure au témoignage.',
  415.8:
    'Le soldat adresse 24 mots à Seiko, puis elle parle de Fugetsu. Seiko peut déjà marcher en répondant. L’ordre de garder Fugetsu au ministère ne localise pas Seiko au ministère.',
  416.1:
    'Avant Moswana, compter 47 mots diffusés, 29 à la porte puis 84 face à Camilla. Si Benjamin écoute le message entier, le premier ordre à l’intérieur tombe 24 à 42 s après le signal, ultimatum inclus.',
  416.2:
    'Le chapitre 418 restitue l’avertissement de Vantine avant la demande du pistolet. Environ 84 mots depuis la sirène, puis 86 avec Salkov et 74 à la porte et en 1004. On teste une minute de battement après la demande en plus du dialogue.',
  416.3:
    'Si le groupe fait son rapport de 53 mots pendant une marche continue, on autorise jusqu’à une minute de marche silencieuse après la fin de ce rapport. Restent les 74 mots de la confrontation et la marge de réaction.',
  '417.0':
    'Les deux coups de pied sont postérieurs au premier commentaire. Le rapprochement du chapitre 418 avec le tir de 416 recale donc ce commentaire sans y ajouter les gestes.',
  417.1:
    'En 1001, la réponse sur la présence des deux princes précède le rapport sur les autres suites. On laisse au plus 60 s de marche sans parole au-delà des 237 mots échangés en route, puis les 229 mots sur place.',
  417.2:
    'Yushohi a déjà détecté une seule personne par son En avant le signal. Dans le scénario d’une entrée immédiate à deux, on réserve 10 à 60 s pour forcer la porte et atteindre la chaise. Le contrôle d’identité vient ensuite.',
  417.3:
    'Le questionnaire d’identité est achevé et le placement avec Coventoba acquis quand le soldat en parle. Les 54 mots de cette fin de rapport et les 229 mots en 1001 laissent au moins 94 s avant la pulvérisation.',
  417.4:
    'On distingue les 75 mots après l’aérosol, les 30 mots des soldats et les 354 mots à partir de Balsamilco. Si les annonces de sécurisation sont successives, compter au moins 153 s. Le déplacement peut recouvrir les annonces.',
  417.5:
    'Benjamin envisage déjà une succession exceptionnelle avant de se présenter à Mizaistom en 410. Si 417 développe cette même pensée, elle précède le début de l’entretien de 14 h 55. La durée du raisonnement reste inconnue.',
  '418.0':
    'On date le début de la série. La question sur le résultat, la réponse et la demande d’eau totalisent 27 mots avant la nouvelle fermeture des yeux, puis dix secondes passent réellement. Les 2,92 s mesurent l’essai précédent.',
  418.1:
    'Le pistolet demandé à Salkov ne sert finalement pas à provoquer Benjamin. Le tir est celui du chapitre 416. La vision ne constitue pas un second départ de coup.',
  418.2:
    'Salkov écoute Benjamin lui dicter son témoignage avant de lire le testament. Si la lecture attend la fin des ordres en 1004, les 212 mots de Benjamin et des témoins prennent au moins 70 s après le premier commentaire.',
  418.3:
    'Le contrôle nominatif finit pendant la dispute entre Salkov et Vantine. On ne rajoute pas une fouille complète aux 429 mots. Si le départ suit la lecture sans ellipse, 215 s de parole au maximum et deux minutes de gestes.',
  '419.0':
    'Le bruit augmente près de la limite. Si le prince parcourt environ 36 m à pied depuis le point d’activation, à 1–2 m/s, compter 18 à 36 s et jusqu’à 30 s d’arrêt. Un départ déjà décentré invalide cette distance.',
  419.1:
    'Le signal se coupe, la porte claque et les soldats crient. Si le contact est immédiat, on teste 10 à 30 s depuis le constat de portée. Les quatre victimes précèdent l’activation.',
  419.2:
    'La première salve précède l’activation. Les dix secondes de la vision ne sont pas dix secondes d’attente réelle avant la lecture. On teste 2 à 15 s pour la salve et la mise en Zetsu.',
  419.3:
    'Les survivants témoignent après la sortie du champ et les nouveaux tirs. Le calcul conserve les 102 à 202 s du test à l’alerte. La consigne ultérieure au casino ne redémarre pas ce délai.',
  419.4:
    'On teste une seule diffusion continue. Le verrouillage de 47 mots en 419 est suivi de 53 mots en 420. Si le prince franchit le seuil pendant cette diffusion, son trajet tient dans 50 s, plus 15 s de battement.',
  '420.0':
    'Les corps sont repérés après les consignes. Dans la lecture sans répétition, les 100 mots des deux chapitres prennent 33 à 50 s depuis l’alerte. On ajoute jusqu’à 15 s entre messages et 30 s pour observer la salle.',
  420.1:
    'Après avoir vu plusieurs corps, le prince repère le joueur encore hors de portée. La distance restante pour le rejoindre est inconnue. On conserve la plage de marche, décalée par la diffusion.',
  420.2:
    'Le prince déclenche son pouvoir dès qu’il sent Hisoka derrière lui. On teste 0 à 5 s pour cette réaction. La seconde occurrence de la question de Hisoka ouvre la scène réelle.',
  420.3:
    'Les 24 mots réels de Hisoka prennent 8 à 12 s. Le prince esquive pendant qu’il parle. On ne les additionne donc pas aux 15 s minimales de fuite. La réserve calculée avec un rapport de 23 pour 1 ne donne pas une heure.',
}

// Additional edges only. Old bounds and all 18 single-minute witnesses stay
// in the graph even when hidden from the list of the 43 remaining scenes.
export const edges43 = [
  ...replayEdges,
  ['410.1', '417.4', 61, 212],
  ['411.4', '411.5', 48, 900 - 167],
  ['411.4', '412.0', 939, 975],
  ['413.2', '417.4', 900, 2700 + 15],
  ['413.2', '413.3', 64, 186],
  ['414.0', '414.1', 11, 47],
  ['414.3', '415.0', 28, 58],
  ['413.5', '415.5', 20, 46],
  ['415.5', '417.1', 92 + 30 + 153],
  ['415.6', '417.1', 30 + 153],
  ['413.5', '415.7', 11],
  ['413.5', '416.0', 24, 42],
  ['413.5', '416.2', 28],
  ['416.2', '416.3', 52, 80 + 60],
  ['416.1', '416.3', 90, 74 + 27 + 60 + 37 + 60],
  ['417.0', '417.1', 225, 106 + 119 + 60 + 115 + 60],
  ['413.5', '417.2', 10, 60],
  ['417.3', '417.1', 94],
  ['417.1', '417.4', 153],
  ['417.5', '410.2', 0],
  ['418.0', '413.5', 19],
  ['417.0', '418.2', 70],
  ['418.2', '418.3', 143, 335],
  ['418.3', '419.0', 18, 66],
  ['419.0', '419.1', 10, 30],
  ['419.1', '419.2', 2, 15],
  ['419.3', '419.4', 20, 65],
  ['419.3', '420.0', 33, 95],
  ['420.1', '420.2', 0, 5],
]

export function review43(rows) {
  const windows = new Map()
  for (const r of rows.values()) {
    if (!r.replay) continue
    const { lo, hi } = r.replay
    assert.equal(Boolean(notes[r.id]), Math.floor(lo / 60) !== Math.floor(hi / 60), r.id)
    windows.set(r.id, { day: r.day, lo, hi, why: '' })
  }
  assert.equal(Object.keys(notes).length, 43)
  propagate(windows, edges43)
  for (const [id, note] of Object.entries(notes)) {
    const { lo, hi } = windows.get(id)
    rows.get(id).review43 = { lo, hi, example: Math.floor((lo + hi) / 2), note }
  }
}
