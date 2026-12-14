# Vérification jouable des cartes matérialisables

L’audit exécute **144 parcours** avec les fonctions qui servent à jouer. Il part d’une expédition préparée au début de chaque cas, obtient la carte par une mécanique du jeu, la range si elle est en attente, utilise **Gain**, puis exécute l’action proposée par l’objet ou sa station. Pour les actions à plusieurs étapes, il sélectionne les repères du décor, vise les objets ou joueurs, attend les échéances et vérifie les résultats enregistrés. La vérification dans le navigateur couvre également chaque numéro.

Les parcours ci-dessous couvrent **17 récompenses ou échanges**, **6 captures**, **3 objets convertis dans le terrain** et **118 tirages de Loterie 1032**. Le tirage est contrôlé pendant le test pour reproduire une issue normalement aléatoire. Le résultat cité est celui observé pendant le parcours, et des résultats secondaires ou paramétrés peuvent varier en jeu.

## Vérification dans le navigateur

Les 144 entrées ont également été jouées dans Chromium avec une scène WebGL active. Le test prépare les prérequis, place le joueur au point de départ du cas et désigne l’objet ou la cible présents dans la scène. Les boutons, le rangement, Gain, les formulaires et les actions au sol sont ceux du jeu. L’audit rejoue le tirage pour les 118 issues de Loterie et les parcours dédiés pour les 26 autres cartes. Il contrôle les effets et l’état du classeur qui en résultent.

## Relecture des voies d’obtention

- Le quiz donne des indices pour 001 et 006, dont un ancien du village et une fleur. Le déroulé complet de leurs quêtes reste ouvert. Le trio possède déjà le 025 au moment où le chapitre 151 décrit son emploi à Dorias. [Journal des scènes](scenes.md) · [Ch. 151 et 183, index VIZ](https://www.viz.com/shonenjump/chapters/hunter-x-hunter?locale=en)
- L’échange attesté à Dorias est le 064 contre le 027. Le jeu propose aussi 064 et 066 parmi les gains de la machine, une voie d’expédition vérifiée avec le 025. L’obtention initiale de ces deux cartes par le trio reste ouverte. [Journal des scènes](scenes.md)
- La carte 100 figure en usage au chapitre 151. Le chapitre 185 établit le choix de 081 dans le coffret et sa matérialisation hors de l’île. Ces scènes documentent des usages et laissent ouverte la première acquisition de ces exemplaires. [Cartes libres](libres.md) · [Journal des scènes](scenes.md)
- Le départ par le port utilise en jeu le paiement évoqué dans le récit. Le moyen employé par Killua avec le responsable appartient à une autre circonstance de la scène. [Journal des scènes](scenes.md) · [Épisode 65, Nippon TV](https://www.ntv.co.jp/hunterhunter/story/065.html)

## Règles secondaires rejouées

Les tests vérifient notamment le débit de 003 sur l’horloge de l’île, le délai de rangement de 60 s et le plafond de 017, les dix flèches de 086, le rang minimal de l’offrande de 096 et la projection astrale de 019 à son échéance. Ils vérifient aussi 025 avec Loterie et avec les machines de Dorias, la poudre d’or de 046 et la ration du chien 098 sur deux jours, le contre de 073 et la combinaison du coffret 081–084–002/1039. Les usages secondaires exposés dans le décor comprennent le réglage de 021, les tirages de 056, l’apprentissage de 051 et le retrait des fortunes de 076 et 078.

## Écarts entre les règles attestées et l’expédition

- Pour beaucoup de cartes, les sources donnent l’effet et la forme, mais laissent l’obtention individuelle ouverte. La Loterie est la voie testée lorsque le lieu ou la méthode d’obtention reste indéterminé. [Fiches Nippon TV](https://www.ntv.co.jp/hunterhunter/dictionary/gi.html) · [Manifestations et obtentions attestées](scenes.md)
- À Soufrabi, quinze membres d’un salon peuvent s’inscrire à l’épreuve. Huit d’entre eux jouent sur le même terrain face à l’équipe de Razor. Le match tactique est disponible en solo avec des coéquipiers simulés. Le quiz mondial synchronise les 100 questions d’un salon de joueurs. Les questions non montrées dans le manga sont écrites à partir du catalogue. Le créneau de marée du matin est fixé à 6–8 h dans cette simulation. Les œufs utilisent une attente accélérée qui représente l’incubation quotidienne. Les effets sociaux de très longue durée et les souvenirs sont représentés par les états et les données de l’expédition. [Règles des imposées](imposees.md)
- Les modèles et gestes originaux représentent les notices et les scènes. Les sources qui décrivent seulement un résultat laissent à l’adaptation les détails du volume, des couleurs, de l’animation et des sons. [Relevé des manifestations](matieres-en-scene.md)

## Contrôle reproductible

Depuis `apps/greed-island`, lancer `pnpm check:cards` pour le moteur ou `pnpm check:cards:browser` pour Chromium. Ce dernier prépare une copie temporaire du jeu. `GREED_CHROMIUM` peut désigner un exécutable Chromium déjà installé. Le script échoue si un numéro manque, si la carte ne peut être obtenue par la voie testée, si l’objet ou sa station ne répond pas, ou si un résultat attendu ne se produit pas. Les parcours restent isolés d’une sauvegarde réelle.

| Nº | Carte | Voie jouée | Observation en jeu |
|---|---|---|---|
| 000 | Bénédiction du souverain | Quête, récompense ou comptoir | Le château et ses 10 000 habitants reconnaissent le souverain. |
| 001 | Parcelle de forêt | Loterie 1032 | Un oiseau des brumes s’est familiarisé avec toi. |
| 002 | Parcelle de littoral | Quête, récompense ou comptoir | La grotte s’est reconfigurée. Retrouve le passage vers la surface. |
| 003 | Cruche d’eau intarissable | Loterie 1032 | La cruche a fourni 2 L d’eau. |
| 004 | Source thermale de beauté | Loterie 1032 | Bain thermal · activité en cours. |
| 005 | Grotte de disparition | Loterie 1032 | La cavité a débouché dans un secteur désert de l’île. |
| 006 | Source à alcool | Loterie 1032 | Fermentation de la source · activité en cours. |
| 007 | Pierres de grossesse | Loterie 1032 | Pierre de 3 kg · Fille · activité en cours. |
| 008 | Étang mystérieux | Loterie 1032 | Reproduction dans l’étang · activité en cours. |
| 009 | Arbre d’abondance | Loterie 1032 | 2 fruits récoltés · poire. |
| 010 | Guide de voyage doré | Loterie 1032 | Le guide indique Goreinu, à Soufrabi à 18 h. |
| 011 | Balance dorée | Loterie 1032 | La balance penche vers « Explorer Masadora ». |
| 012 | Dictionnaire doré | Loterie 1032 | Mot doré · Portée · activité en cours. |
| 013 | Livret d’épargne de chance | Loterie 1032 | Un coup de chance a été mis en réserve. |
| 014 | Ciseaux coupe-liens | Loterie 1032 | Le portrait est découpé. Cette personne n’apparaîtra plus devant toi. |
| 015 | Génie capricieux | Loterie 1032 | Sur les 1 000 vœux distincts, le génie a choisi : Cataloguer · Machine de chirurgie du savant fou , Protéger · Œuf de grand dirigeant , Observer · Dinosaure miniature. |
| 016 | Conseil du roi des fées | Loterie 1032 | Termine le plat d’Antokiba, puis vends la carte au comptoir. |
| 017 | Souffle de l’Archange | Quête, récompense ou comptoir | L’Archange apparaît et son souffle rétablit toute ta santé. |
| 018 | Clin d’œil du diablotin | Loterie 1032 | Euphorie · Intensité 1 |
| 019 | Oreiller de projection astrale | Loterie 1032 | Projection astrale · Le corps reste sur place |
| 020 | Horloge de l’humeur | Loterie 1032 | L’aiguille est réglée sur midi · calme. |
| 021 | Lunettes à rayons X | Loterie 1032 | Vision aux rayons X · Première couche : contours et reliefs |
| 022 | Toraemon | Loterie 1032 | Toraemon révèle 2 objet(s) dans sa poche. |
| 023 | Livre improvisé | Loterie 1032 | Le marchand sans ombre suit les traces d’un animal qui change de forme à chaque croisement. |
| 024 | Télévision des « et si » | Loterie 1032 | Documentaire · Acheter un paquet · activité en cours. |
| 025 | Dé du risque | Loterie 1032 | Étoile · grande chance sur le prochain jeu de hasard. |
| 026 | Sept nains travailleurs | Loterie 1032 | Travail des nains · Récolter · activité en cours. |
| 027 | Carnet de laissez-passer | Quête, récompense ou comptoir | Le billet ouvre l’accès à ce lieu. |
| 028 | Télécommande des sentiments | Loterie 1032 | Sentiment réglé · lat → mot · confiance 7/10 |
| 029 | Bons de réservation forcée | Loterie 1032 | Paquet ouvert · Purification, Force magnétique, Corruption. |
| 030 | Coussin à faveurs | Loterie 1032 | Latarza indique un repère de sa ville. |
| 031 | Cartes postales aller-retour pour les morts | Loterie 1032 | Réponse de Un habitant disparu de l’île · activité en cours. |
| 032 | Bonbons imitateurs | Loterie 1032 | Voix imitée · Voix de Latarza |
| 033 | Biscuits hormonaux | Loterie 1032 | Transformation hormonale · Féminine |
| 034 | Questionnaire universel | Loterie 1032 | Latarza répond sincèrement : « Je t’ai vu avec 0 cartes. » |
| 035 | Chat caméléon | Loterie 1032 | Chat caméléon est en place. |
| 036 | Salle de réparation | Loterie 1032 | Réparation de Bloc rocheux · activité en cours. |
| 037 | Œuf de grand athlète | Loterie 1032 | Éclosion · athlétisme · activité en cours. |
| 038 | Œuf de grand artiste | Loterie 1032 | Éclosion · arts · activité en cours. |
| 039 | Œuf de grand politicien | Loterie 1032 | Éclosion · politique · activité en cours. |
| 040 | Œuf de grand musicien | Loterie 1032 | Éclosion · musique · activité en cours. |
| 041 | Œuf de grand pilote | Loterie 1032 | Éclosion · pilotage · activité en cours. |
| 042 | Œuf de grand écrivain | Loterie 1032 | Éclosion · écriture · activité en cours. |
| 043 | Œuf de grand joueur | Quête, récompense ou comptoir | Éclosion · jeu · activité en cours. |
| 044 | Œuf de grand acteur | Loterie 1032 | Éclosion · interprétation · activité en cours. |
| 045 | Œuf de grand dirigeant | Loterie 1032 | Éclosion · gestion · activité en cours. |
| 046 | Fille à la poudre d’or | Quête, récompense ou comptoir | Environ 500 g d’or sont récupérés dans l’eau du bain. |
| 047 | Fille qui dort pour vous | Loterie 1032 | Sommeil délégué · Reste actif pendant 24 h |
| 048 | Fille aux parfums | Loterie 1032 | Fille aux parfums est en place. |
| 049 | Sirène miniature | Loterie 1032 | Sirène miniature est en place. |
| 050 | Dinosaure miniature | Loterie 1032 | Croissance d’une génération de dinosaures · activité en cours. |
| 051 | Dragon miniature | Loterie 1032 | Dragon miniature est en place. |
| 052 | Criquets à perles | Loterie 1032 | Une perle est ajoutée au carnet de ressources. |
| 053 | Grand lucane blanc royal | Quête, récompense ou comptoir | Sortie du lucane au crépuscule · activité en cours. |
| 054 | Papillon millénaire | Loterie 1032 | La prospérité du papillon accompagne désormais ta famille. |
| 055 | Boutique de vengeance | Loterie 1032 | Sanction du gérant · Le rival est écarté de l’échange pendant une heure |
| 056 | Studio des souvenirs | Loterie 1032 | 1 tirage(s) développé(s) à partir des souvenirs. |
| 057 | Agence des refuges secrets | Loterie 1032 | Pièce secrète est en place. |
| 058 | Vidéoclub des secrets | Loterie 1032 | Projection privée · ce joueur dissimule 4 carte(s) dans ses affaires. |
| 059 | École de langues instantanées | Loterie 1032 | Étude · français · activité en cours. |
| 060 | Livraison des objets perdus | Loterie 1032 | Livraison de Bloc déposé · activité en cours. |
| 061 | Bilan médical à pièces | Loterie 1032 | Bilan · aucune anomalie détectée. |
| 062 | Club du roi | Loterie 1032 | Club du roi · ordre exécuté : Ouvrir la salle. Un jour s’est écoulé dehors. |
| 063 | Restaurant virtuel | Loterie 1032 | Satiété illusoire · Ragoût |
| 064 | Philtre d’amour de la sorcière | Loterie 1032 | Attachement enchanté · Latarza |
| 065 | Potion de rajeunissement de la sorcière | Loterie 1032 | Nouveau profil du personnage · 19 ans. |
| 066 | Pilules amaigrissantes de la sorcière | Loterie 1032 | Nouveau profil du personnage · 59 kg. |
| 067 | Pilules de croissance du doyen | Loterie 1032 | Nouveau profil du personnage · 166 cm. |
| 068 | Pilules de vigueur du doyen | Loterie 1032 | Vigueur accrue · Endurance augmentée |
| 069 | Produit repousse-poils du doyen | Loterie 1032 | Pousse sur la tête et les mains. |
| 070 | Fortifiant musculaire du savant fou | Loterie 1032 | Cycle de sept prises quotidiennes · activité en cours. |
| 071 | Phéromones du savant fou | Loterie 1032 | Phéromones incontrôlées · Latarza |
| 072 | Machine de chirurgie du savant fou | Loterie 1032 | Le visage est remodelé. |
| 073 | Jade des ténèbres | Loterie 1032 | Jade des ténèbres · Le prochain malheur sera détourné |
| 074 | Aigue-marine du sage | Loterie 1032 | Goreinu devient un allié durable. |
| 075 | Alexandrite de la chance | Quête, récompense ou comptoir | Un événement exceptionnel t’a fait découvrir une perle. |
| 076 | Rubis errant | Loterie 1032 | Rubis errant · fortune portée au compte de l’expédition. |
| 077 | Émeraude de beauté | Loterie 1032 | Des spécialistes se rassemblent et transforment ton apparence. |
| 078 | Saphir de solitude | Loterie 1032 | Saphir de solitude · fortune portée au compte de l’expédition. |
| 079 | Diamant arc-en-ciel | Loterie 1032 | Latarza accepte la demande. L’alliance est inscrite dans le carnet. |
| 080 | Pierre de lévitation | Loterie 1032 | Pierre de lévitation · Une personne soulevée |
| 081 | Planète bleue | Loterie 1032 | Planète bleue est exposée. Sa composition demeure inconnue. |
| 082 | Bâton du jugement | Loterie 1032 | Latarza reçoit la calamité et se retrouve à Shiso. |
| 083 | Épée de vérité | Quête, récompense ou comptoir | Régénération de la lame au fourreau · activité en cours. |
| 084 | Collier du Paladin | Quête, récompense ou comptoir | Le Collier dissipe Fille à la poudre d’or. Fille qui dort pour vous réapparaît. |
| 085 | Armure de substitution | Loterie 1032 | L’armure annule le coup de l’arme matérialisée. |
| 086 | Arc de la frustration | Loterie 1032 | Sortie · 9 flèche(s) restante(s). |
| 087 | Bouclier de la foi | Loterie 1032 | Le Bouclier de la foi écarte les sorts concernés à 20 m. |
| 088 | Marteau éternel | Loterie 1032 | Jet de pierre · Carte détruite · Pistage. |
| 089 | Gantelet du percepteur | Loterie 1032 | Livre improvisé sacrifiée. Prélèvement · 1 carte(s) à ranger. |
| 090 | Casque de mémoire | Loterie 1032 | Motaricke est maintenant dans ton registre de rencontres. |
| 091 | Roi du plastique | Loterie 1032 | Automobile est en place. |
| 092 | Billet de substitution | Loterie 1032 | Substitution · Latarza |
| 093 | Encyclopédie de la vie | Loterie 1032 | Encyclopédie · Motaricke est maintenant dans ton registre de rencontres. |
| 094 | Épée du bandit | Loterie 1032 | Vol ciblé · Carte prise · Pistage. |
| 095 | Cape du secret | Loterie 1032 | équipé |
| 096 | Serpent de clairvoyance | Loterie 1032 | Le serpent avale Fille à la poudre d’or et recrache Clairvoyance. |
| 097 | Appareil photo 3D | Loterie 1032 | Reproduction · Bloc déposé est en place. |
| 098 | Chien d’argent | Loterie 1032 | Le Chien d’argent produit 1 kg d’argent. |
| 099 | Panda domestique | Loterie 1032 | Cuisine du Panda · activité en cours. |
| 100 | Carte de l’île vierge | Loterie 1032 | Carte mise à jour · 1 ville(s) relevée(s). |
| 101 | Carte de l’île détaillée | Loterie 1032 | La carte détaillée repère les villes et les spécialités, dont les sorts de Masadora. |
| 102 | Bon d’échange | Quête, récompense ou comptoir | Le bon est validé. Range le Souffle de l’Archange. |
| 110 | Invitation du souverain | Quête, récompense ou comptoir | L’invitation montre Limeiro et le badge ouvre l’accès au château. |
| 163 | Villageois malades | Quête, récompense ou comptoir | Les villageois demandent de l’aide et des médicaments contre leur malédiction. |
| 263 | Villageois guéris | Quête, récompense ou comptoir | Les villageois reconnaissent le porteur qui a levé leur malédiction. |
| 266 | Billet de passage | Quête, récompense ou comptoir | Elena valide le billet et ouvre la sortie. |
| 527 | Géant cyclope | Capture sur le terrain | le cyclope est en place. |
| 585 | Cheval à bulles | Capture sur le terrain | le cheval à bulles est en place. |
| 598 | Chef de la meute | Capture sur le terrain | le chef de la meute est en place. |
| 607 | Billet de 10 000 J | Loterie 1032 | Billet de 10 000 J est en place. |
| 673 | Marimotchi | Capture sur le terrain | Marimotchi en mouvement est en place. |
| 697 | Lézard mélanine | Capture sur le terrain | le lézard mélanine est en place. |
| 711 | Rat télécommande | Capture sur le terrain | Le rat déplace Bloc déposé avec son Nen. |
| 1217 | Galgaida | Quête, récompense ou comptoir | Repas de Galgaida · Rassasié |
| 10388 | Gardien | Quête, récompense ou comptoir | Gardien en faction est en place. |
| 14170 | Essence | Loterie 1032 | Un litre de carburant est prêt pour le Roi du plastique. |
| 21449 | Pierre | Conversion d’un objet dans le décor | Pierre lancée est en place. |
| 25003 | Bloc rocheux | Conversion d’un objet dans le décor | Bloc rocheux est en place. |
| 25008 | Gros rocher | Conversion d’un objet dans le décor | Gros rocher est en place. |
| 12322 | Lampe de poche | Loterie 1032 | Lampe de poche · Éclairée · pile restante 50 min |
| 12354 | Ordinateur portable | Loterie 1032 | Terminal · 120000 J, 0 cartes imposées et 1 villes visitées. |
| 12458 | Chronomètre | Loterie 1032 | Le chronomètre est lancé. |
| 13221 | Pelle | Loterie 1032 | Terre déblayée est en place. |
| 13332 | Corde | Loterie 1032 | Lien · Deuxième bloc et Bloc déposé est en place. |
| 13596 | Longue-vue | Loterie 1032 | La longue-vue révèle un repère de Masadora. |
| 13669 | Ballon de football | Loterie 1032 | Ballon après le tir est en place. |
| 15979 | Jarre | Loterie 1032 | Jarre pleine est en place. |
| 15980 | Jarre brune | Loterie 1032 | Jarre brune pleine est en place. |
| 16445 | Brouette | Loterie 1032 | Brouette chargée est en place. |
| 17421 | Oreiller | Loterie 1032 | Tu as dormi huit heures. |
| 17423 | Couette | Loterie 1032 | Tu as dormi huit heures. |
| 18232 | Serviette | Loterie 1032 | Séché · La serviette a absorbé l’eau. |
| 18790 | Masque | Loterie 1032 | Masque ajusté · Porté |
| 21132 | Flèche | Loterie 1032 | Flèche ordinaire dans la marque est en place. |
| 21229 | Arbre | Loterie 1032 | Arbre est en place. |
| 21244 | Cactus | Loterie 1032 | Cactus est en place. |
| 21673 | Lierre | Loterie 1032 | Lierre est en place. |
| 21761 | Verre | Loterie 1032 | Tu bois. Une éventuelle voix imitée disparaît. |
| 21983 | Fourchette | Loterie 1032 | Repas consommé · Rassasié |
| 21987 | Assiette | Loterie 1032 | Assiette garnie est en place. |
| 23665 | Brique | Loterie 1032 | une brique est en place. |
| 23669 | Grand pavé | Loterie 1032 | un grand pavé est en place. |
| 23670 | Pavé | Loterie 1032 | un pavé est en place. |
