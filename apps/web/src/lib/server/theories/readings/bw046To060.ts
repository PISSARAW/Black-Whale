import { supported, undecided, type ReadingIndex } from './model'

export const bw046To060: ReadingIndex = {
  'bw-046-1-claim-treasure': [
    undecided(
      [406],
      'Chrollo distingue l’urne, la figure sacrée et l’épée. Il ne révèle pas si la figure peut accueillir le roi.',
      'Chrollo distinguishes the urn, sacred figure and sword. He does not reveal whether the figure can house the king.',
    ).withObjection(
      'Une figure permanente pourrait surveiller plusieurs règnes sans jamais accueillir le souverain vivant.',
      'A permanent idol could oversee several reigns without ever housing the living ruler.',
    ),
  ],
  'bw-046-1-claim-theft': [
    undecided(
      [351, 406],
      'Le livre contient des pouvoirs volés sans exemple du Nen propre au roi.',
      'The book stores stolen powers without an instance of the king’s own Nen.',
    ).withObjection(
      'Une fonction attachée à la royauté pourrait échapper aux conditions de vol d’une technique individuelle.',
      'An office tied to kingship could fall outside the theft rules for personal techniques.',
    ),
  ],
  'bw-046-1-claim-entry': [
    undecided(
      [349, 406],
      'Le rite implique l’urne. Le vol envisagé ne montre aucune admission automatique.',
      'The ritual involves the urn. The proposed theft shows no automatic admission.',
    ).withObjection(
      'Posséder l’urne après la sélection ne reproduit pas l’acte d’admission des candidats.',
      'Owning the urn after selection does not reproduce the candidates’ admission rite.',
    ),
  ],
  'bw-046-1-claim-shield': [
    undecided(
      [382, 406],
      'La bête de Nasubi arrête une balle. Aucune transmission de cette protection à Chrollo n’est établie.',
      'Nasubi’s beast stops a bullet. No transfer of protection to Chrollo is established.',
    ).withObjection(
      'Le bouclier pourrait reconnaître la personne de Nasubi même si un autre détient les insignes.',
      'The shield might recognize Nasubi personally even if someone else holds the regalia.',
    ),
  ],
  'bw-047-1-claim-upgrade': [
    undecided(
      [406],
      'Chrollo veut améliorer son livre. La restriction propre au chat reste inconnue.',
      'Chrollo wants to upgrade his book. A restriction specific to the cat remains unknown.',
    ).withObjection(
      'Le préalable du trésor pourrait viser une tout autre technique rare. Le chat pourrait suivre les règles ordinaires.',
      'The treasure requirement could concern a different rare technique. The cat might follow ordinary rules.',
    ),
  ],
  'bw-047-1-claim-target': [
    undecided(
      [373, 406],
      'La riposte serait utile, mais Love Dial ne nomme pas Camilla.',
      'The counter could help, but Love Dial does not name Camilla.',
    ).withObjection(
      'Une riposte qui impose de mourir expose Chrollo au risque que le livre se ferme avant son retour.',
      'A counter requiring death risks the book closing before Chrollo returns.',
    ),
  ],
  'bw-048-1-claim-order': [
    undecided(
      [357],
      'Les premières victimes sont deux membres. Hisoka ne promet aucun ordre pour les autres.',
      'Two members die first. Hisoka pledges no order for the rest.',
    ).withObjection(
      'Hisoka peut avoir frappé les deux premières cibles simplement parce qu’elles étaient accessibles.',
      'Hisoka may have struck the first two targets simply because they were accessible.',
    ),
  ],
  'bw-048-1-claim-witness': [
    undecided(
      [357],
      'Machi transmet la menace générale. Chrollo n’est pas placé devant chaque meurtre.',
      'Machi carries a general threat. Chrollo is not made to witness each killing.',
    ).withObjection(
      'Transmettre une menace peut disperser les adversaires et faciliter des duels individuels.',
      'Sending a threat could scatter opponents and make individual duels easier.',
    ),
  ],
  'bw-049-1-claim-delay': [
    undecided(
      [377],
      'Illumi annonce le contrat sans laisser passer d’occasion documentée.',
      'Illumi announces the contract without passing up a documented opportunity.',
    ).withObjection(
      'Le temps passé à chercher une cible cachée suffit à expliquer un délai sans report volontaire.',
      'Time spent locating a hidden target can explain delay without deliberate postponement.',
    ),
  ],
  'bw-049-1-claim-motive': [
    undecided(
      [377],
      'Les termes évoqués ne révèlent aucune préférence pour prolonger la relation.',
      'The terms reveal no preference for prolonging the relationship.',
    ).withObjection(
      'Attendre une occasion plus sûre servirait le contrat même en l’absence d’attachement personnel.',
      'Waiting for a safer opening would serve the contract even without personal attachment.',
    ),
  ],
  'bw-050-1-claim-leak': [
    undecided(
      [405],
      'La position de Hisoka au casino ne distingue pas information reçue et perception directe.',
      'Hisoka’s casino location cannot distinguish a tip from direct perception.',
    ).withObjection(
      'Hisoka pourrait déduire le danger de l’intensité des secousses et des réactions autour de lui.',
      'Hisoka could infer danger from tremor intensity and reactions around him.',
    ),
  ],
  'bw-050-1-claim-source': [
    undecided(
      [385, 405],
      'L’entraînement de Theta et la scène du casino ne montrent aucun canal commun.',
      'Theta’s training and the casino scene show no shared channel.',
    ).withObjection(
      'Un garde d’une autre suite pourrait percevoir les mêmes secousses et les rapporter directement.',
      'A guard in another suite could sense the same tremors and report them directly.',
    ),
  ],
  'bw-051-1-claim-delay': [
    undecided(
      [405, 406],
      'Dogman recherche une recrue et Chrollo utilise son téléphone. Aucun blocage mutuel n’est montré.',
      'Dogman seeks a recruit and Chrollo uses his phone. Neither is shown blocking the other.',
    ).withObjection(
      'L’échec du second appel peut à lui seul obliger Chrollo à changer de zone.',
      'The second call failing could by itself force Chrollo to change areas.',
    ),
  ],
  'bw-051-1-claim-deal': [
    undecided(
      [406, 408],
      'Les trésors motivent Chrollo et la destruction motive Morena. Aucun engagement réciproque n’apparaît.',
      'Chrollo seeks treasures and Morena destruction. No reciprocal commitment appears.',
    ).withObjection(
      'Détruire Kakin risque de rendre les trésors inaccessibles. Leurs intérêts peuvent donc s’opposer.',
      'Destroying Kakin could put the regalia out of reach, putting their interests at odds.',
    ),
  ],
  'bw-052-1-claim-loan': [
    undecided(
      [408],
      'Les niveaux ouvrent un pouvoir personnel. Aucun prêt entre recrues n’est décrit.',
      'Levels unlock personal powers. No loan between recruits is described.',
    ).withObjection(
      'Deux recrues peuvent développer des effets similaires sans qu’aucune perde temporairement le sien.',
      'Two recruits could develop similar effects without either temporarily losing theirs.',
    ),
  ],
  'bw-052-1-claim-kiss': [
    undecided(
      [408],
      'Morena présente l’infection par sa salive. Aucun transfert en sens inverse n’est établi.',
      'Morena describes infection through her saliva. No reverse transfer is established.',
    ).withObjection(
      'La salive de Morena peut transmettre le pouvoir dans un seul sens.',
      'Morena’s saliva could transmit power in only one direction.',
    ),
    undecided(
      [409],
      'Le baiser remplit une condition pour Borksen. Aucun pouvoir ne remonte vers Morena.',
      'The kiss meets a condition for Borksen. No power flows back to Morena.',
    ).withObjection(
      'Le contact a déjà une fonction dans le jeu. Un transfert supplémentaire devrait produire un effet distinct chez Morena.',
      'Contact already serves the game. An additional transfer should produce a distinct effect in Morena.',
    ),
  ],
  'bw-052-1-claim-inherit': [
    undecided(
      [378, 408],
      'Un nouveau foyer peut naître au niveau 100. La transmission de modifications reste inconnue.',
      'Level 100 permits a new group. Inheritance of modifications remains unknown.',
    ).withObjection(
      'Un nouveau foyer pourrait recopier les règles de base sans conserver les modifications de son fondateur.',
      'A new group might copy the base rules without preserving its founder’s modifications.',
    ),
  ],
  'bw-053-1-claim-mind': [
    undecided(
      [407, 408],
      'Les révélations viennent du jeu de cartes. La lecture forcée des pensées reste hypothétique.',
      'Disclosures arise from the card game. Forced mind reading remains hypothetical.',
    ).withObjection(
      'Une négociation peut forcer des aveux sélectifs tout en laissant les pensées privées.',
      'Negotiation can force selective admissions while leaving thoughts private.',
    ),
  ],
  'bw-053-1-claim-conflict': [
    undecided(
      [408],
      'Morena recherche le chaos sans incident attribuable à une pensée diffusée.',
      'Morena seeks chaos without an incident traced to a broadcast thought.',
    ).withObjection(
      'Les factions ont déjà des motifs de violence. Un conflit après une révélation pourrait avoir été planifié avant elle.',
      'Factions already have motives for violence. A clash after disclosure could have been planned earlier.',
    ),
  ],
  'bw-054-1-claim-card': [
    undecided(
      [409],
      'Morena associe le baiser à l’infection et énumère trois conditions pour devenir son allié. Le premier effet n’est pas mesuré séparément.',
      'Morena links kissing to infection and lists three conditions for joining her. The initial effect is not measured separately.',
    ).withObjection(
      'La carte donne accès au baiser. La tirer sans exécuter le gage pourrait ne produire aucun effet.',
      'The card grants access to the kiss. Drawing it without performing the request might do nothing.',
    ),
    undecided(
      [409, 410],
      'Le niveau zéro de Borksen montre que son recrutement reste incomplet. Il ne tranche pas la question d’une infection préalable par le baiser.',
      'Borksen’s level zero shows incomplete recruitment. It does not settle whether the kiss already infected her.',
    ).withObjection(
      'Le niveau zéro peut marquer une candidature incomplète sans infection exploitable. Le baiser ne démontre à lui seul aucun suivi actif.',
      'Level zero could mean incomplete enrollment without usable infection. The kiss alone demonstrates no active tracking.',
    ),
  ],
  'bw-054-1-claim-exit': [
    undecided(
      [409],
      'La partie continue sans sortie par X observée.',
      'The game continues without an observed X exit.',
    ).withObjection(
      'Une sortie valide pourrait effacer les effets du jeu même après le contact physique.',
      'A valid exit could clear game effects even after physical contact.',
    ),
    undecided(
      [410],
      'La triche restreint le choix à oui ou non. Le scénario de sortie par X n’est pas testé.',
      'Cheating restricts the choice to Yes or No. Exit through X remains untested.',
    ).withObjection(
      'Un suivi réservé aux membres actifs exclurait une joueuse sortie avant le recrutement complet.',
      'Tracking limited to active members would exclude someone who left before full recruitment.',
    ),
  ],
  'bw-055-1-claim-rule': [
    undecided(
      [390],
      'La relation de Zhang Lei avec Onior n’établit pas une règle généalogique pour trois clans.',
      'Zhang Lei’s relationship with Onior establishes no genealogical rule for three families.',
    ).withObjection(
      'Le vocabulaire familial peut traduire une relation de patronage plutôt qu’une filiation commune aux trois clans.',
      'Family language can express patronage rather than shared ancestry across three clans.',
    ),
  ],
  'bw-055-1-claim-father': [
    undecided(
      [384],
      'Les liens du prince avec les Hei-Ly ne donnent pas sa filiation biologique.',
      'The prince’s Hei-Ly ties disclose no biological parentage.',
    ).withObjection(
      'La protection politique d’un clan peut être transmise avec le rang du prince sans parenté.',
      'Political patronage of a family can pass with princely rank without kinship.',
    ),
  ],
  'bw-055-1-claim-killer': [
    undecided(
      [378],
      'Morena dirige déjà le groupe. La direction seule ne permet pas de lui attribuer le meurtre.',
      'Morena already leads the group. Leadership alone cannot identify the killer.',
    ).withObjection(
      'Une purge menée par ses partisans pourrait porter Morena au pouvoir sans qu’elle frappe elle-même.',
      'A purge by followers could install Morena without her striking personally.',
    ),
  ],
  'bw-056-1-claim-framing': [
    undecided(
      [401, 412],
      'Les scènes d’exposition familiale ne fournissent aucune comparaison systématique des cadrages des reines.',
      'Family disclosures give no systematic comparison of how queens are framed.',
    ).withObjection(
      'Un montage alternant deux secrets familiaux peut rapprocher les thèmes sans annoncer une parenté.',
      'Editing between two family secrets could connect themes without implying kinship.',
    ),
  ],
  'bw-056-1-claim-father': [
    undecided(
      [401, 412],
      'Oito révèle sa sœur. Longhi ne rattache aucune des deux à Beyond.',
      'Oito reveals her sister. Longhi connects neither to Beyond.',
    ).withObjection(
      'Une intervention de Beyond dans la succession pourrait passer par une autre branche royale, sans lien avec Oito.',
      'Beyond could intervene through a different royal branch unrelated to Oito.',
    ),
  ],
  'bw-057-1-claim-makaha': [
    undecided(
      [401],
      'Longhi invoque ses échanges familiaux sans donner de version antérieure permettant de mesurer leur influence.',
      'Longhi recounts family exchanges without an earlier account to measure their influence.',
    ).withObjection(
      'Makaha et Longhi auraient pu tirer séparément les mêmes conclusions de leurs expériences familiales.',
      'Makaha and Longhi could independently reach similar conclusions from family experience.',
    ),
  ],
  'bw-057-1-claim-scope': [
    undecided(
      [401],
      'Longhi reconnaît une hypothèse sur le prince. Le plan réel du père demeure incomplet.',
      'Longhi acknowledges an inference about the prince. Her father’s actual plan remains incomplete.',
    ).withObjection(
      'L’incertitude de Longhi peut tout autant lui faire sous-estimer le nombre de cibles.',
      'Longhi’s uncertainty could just as easily make her underestimate the number of targets.',
    ),
  ],
  'bw-058-1-claim-secret': [
    supported(
      [401],
      'Longhi doit reconstituer le but du sort et ignore sa cible précise.',
      'Longhi must reconstruct the curse’s purpose and lacks its precise target.',
    ).withObjection(
      'Longhi peut connaître certaines conditions tout en les taisant pour garder un avantage dans la négociation.',
      'Longhi may know some terms but withhold them for bargaining leverage.',
    ),
  ],
  'bw-058-1-claim-terms': [
    supported(
      [401],
      'Moonlight Act fixe les obligations, la durée et les sanctions convenues avec Kurapika.',
      'Moonlight Act sets obligations, duration and penalties agreed with Kurapika.',
    ).withObjection(
      'Des clauses explicites dans cet accord peuvent relever d’un choix de Longhi plutôt que d’une exigence universelle.',
      'Explicit terms in this agreement may reflect Longhi’s choice rather than a universal requirement.',
    ),
  ],
  'bw-059-1-claim-mark': [
    undecided(
      [383, 400],
      'Kacho pousse sa sœur. Le contact ne date pas l’apparition de la marque.',
      'Kacho pushes her sister. Contact does not date the mark.',
    ).withObjection(
      'Le passage forcé par la porte pourrait laisser une trace au même endroit que la poussée.',
      'Forced passage through the door could leave a mark at the point of the push.',
    ),
  ],
  'bw-059-1-claim-afterlife': [
    undecided(
      [383],
      'Le décès et le geste se suivent. La copie apparaît sans isoler le déclencheur.',
      'Death follows the push. The copy appears without isolating the trigger.',
    ).withObjection(
      'La mort de la première jumelle pourrait suffire à déclencher la copie même sans dernier contact.',
      'The first twin’s death could trigger the copy even without final contact.',
    ),
  ],
  'bw-060-1-claim-offer': [
    undecided(
      [402],
      'Fugetsu distribue les lettres. La livraison ne démontre aucun contrat d’espionnage.',
      'Fugetsu distributes letters. Delivery demonstrates no spying agreement.',
    ).withObjection(
      'Les lettres pourraient seulement influencer les alliances en révélant des secrets déjà connus de Kacho.',
      'The letters could simply influence alliances by disclosing secrets Kacho already knew.',
    ),
  ],
  'bw-060-1-claim-price': [
    undecided(
      [402],
      'Le haïku protecteur de Basho ne prouve pas une contrepartie exigée par Kacho.',
      'Basho’s protective haiku does not establish a price demanded by Kacho.',
    ).withObjection(
      'Protéger la messagère peut relever de la compassion ou de la prudence diplomatique.',
      'Protecting the messenger could reflect compassion or diplomatic caution.',
    ),
  ],
}
