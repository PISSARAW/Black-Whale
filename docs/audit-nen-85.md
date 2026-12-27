# Audit des 85 Hatsus

Le tableau suit l’ordre du catalogue. La colonne centrale indique la règle à préserver ou la limite des informations disponibles. Elle ne constitue pas une attestation que chaque variante est reproduite en jeu. Les conditions documentées dans le dépôt ont été confrontées aux modules et à leurs adaptateurs. Les recoupements externes sont partiels.

## Ce qui a été testé

Le test `catalogue-canon.spec.ts` confronte la liste de `canonCases.ts` au registre. Pour 84 techniques, il exécute l’action indiquée, vérifie la catégorie de l’événement attendu puis retire le pouvoir et vérifie le refus sans événement. Pour la Bête de Camilla, il vérifie un déclencheur inconnu sans effet. Des tests distincts exercent notamment le vol, le prêt, les marques, le Zetsu et la surveillance. Les 85 jeux de paramètres sont également passés dans le parseur des formulaires. Dans le navigateur, les formulaires de Parallel Future, Skill Hunter, Secret Window, Cat’s Name et Stealth Dolphin ont été ouverts dans une branche locale. Parallel Future y a été exécuté avec le Zetsu et les yeux fermés. Sur Greed Island, le script `check-nen-hatsu.mjs` exerce les quatre techniques et vérifie le passage du poing sur un sol continu et son refus sur un trajet interrompu, en exploration et en duel.

Un test d’entrée ne vérifie ni toutes les combinaisons ni le rendu de chaque mode.

## Lecture des modes

Les simulations et l’entraînement donnent accès au catalogue. Le tableau recense les sélections spécialisées déclarées pour les duels d’Arène, l’infiltration, la stratégie, la chasse, l’enquête et Greed Island. Un tiret indique qu’aucune de ces six sélections n’a été identifiée. L’accès réel dépend encore de la scène, des personnages et du chapitre. Les animations de Tour, de Voyage et les coups de Clash ont leurs propres adaptations. Elles n’ont pas toutes été rejouées manuellement. Les durées de jeu, les dégâts et les tirages de décor ne sont pas des valeurs canoniques.

| Nº | Hatsu | Condition et effet à respecter | Action exercée | Modes spécialisés | Chapitres repères |
|---:|---|---|---|---|---|
| 1 | Bungee Gum | Ancrer l’aura adhésive puis la tendre. La limite de dix mètres concerne le fil détaché. | `attach` | Arène, Infiltration, Chasse | 55, 62, 353, 357 |
| 2 | Texture Surprise | Appliquer une texture sur un support. L’apparence change, la matière reste intacte. | `apply` | Infiltration | 55, 106, 357 |
| 3 | Emperor Time | Yeux écarlates. Efficacité maximale dans les niveaux acquis, une heure de vie par seconde, même pendant la perte de conscience. | `activate` | Arène, Stratégie, Enquête | 83, 84, 364, 369 |
| 4 | Steal Chain | L’index prélève une capacité détenue par la victime. Une seule prise, drainage maintenu pour le Zetsu. | `steal` | Arène, Stratégie | 361, 364, 388 |
| 5 | Chain Jail | Brigade uniquement sous serment mortel. La chaîne immobilise et impose le Zetsu. | `bind` | Arène, Stratégie | 84, 85, 114 |
| 6 | Dowsing Chain | La chaîne donne un indice de localisation ou de mensonge. Une erreur reste possible. | `dowse` | Infiltration, Stratégie, Chasse, Enquête, Greed Island | 68, 348, 359, 360 |
| 7 | Aura Manipulation | Renforcement physique par l’aura. Les coefficients sont propres au jeu. | `reinforce` | Arène, Stratégie | 361, 373 |
| 8 | Erigeron | Stimuler la croissance du vivant. La rapidité dépend du sujet. | `grow` | Arène, Stratégie | 388 |
| 9 | Transformation into a boat or vehicle | Bateau ou voiture, cinq passagers au plus. Les passagers alimentent le déplacement. | `transform` | — | 361 |
| 10 | Little Eye | Lier un petit animal pour le piloter et partager ses perceptions. | `attach` | Infiltration, Stratégie, Enquête | 361, 364, 367, 368, 369 |
| 11 | Cross Game | Avertissement ignoré puis carton jaune pour immobiliser. Ne pas extrapoler les autres sanctions. | `yellow-card` | Arène | 343 |
| 12 | Sacrificial Curse | La mort du porteur déclenche la malédiction. L’issue précise reste inconnue. | `mark` | — | 401, 413, 415 |
| 13 | Benjamin Baton | Hériter après la mort d’un soldat loyal et admissible, uniquement des capacités détenues. | `muster-army` | Stratégie | 373, 417 |
| 14 | Bohemian Rhapsody | Après la mort de Benjamin, fusion avec la Bête et transmission dans la parenté. | `merge` | — | 417 |
| 15 | Air Blow | Tentative depuis la paume gauche. La puissance et le résultat restent incertains. | `fire` | Stratégie | 364 |
| 16 | Combo Master | Le déchiffrage est cumulatif. Une interruption annule seulement la fabrication. | `conjure` | — | 413, 415 |
| 17 | Secret Window | Écoute à travers les obstacles ou suivi après contact. La troisième fonction reste inconnue. | `deploy-wandering` | Arène, Infiltration, Stratégie, Enquête | 373 |
| 18 | Culdcept | Une capture manquée ne remet aucune capacité. La réussite n’est pas garantie. | `capture-failed` | Stratégie | 411 |
| 19 | Stand By Me | Prêt observé. La fonction de la capacité transmise reste inconnue. | `lend` | — | 414 |
| 20 | Laplace Devil | Fermer les yeux en Zetsu pour anticiper dix secondes. Sortir du Zetsu ou du champ dissipe l’illusion. | `open-window` | Arène, Chasse | 387, 418, 419, 420 |
| 21 | The Boy Who Shoots the Arrow: Grimmel the Dissonance | Porteurs de plumes réunis et volonté commune pour l’armure et la flèche de transfert. | `raise-cohort` | — | 382, 386, 404, 411, 413, 417 |
| 22 | Without You | La mort d’une jumelle déclenche la manifestation protectrice pour la survivante. | `manifest` | — | 383, 400, 411 |
| 23 | Magical Worm | L’aller vise un lieu visité. Le retour dépend de l’autre jumelle. | `dig` | — | 374, 376, 383, 400 |
| 24 | Contagion | Contagion par salive et recrutement sous conditions. Le réseau est limité à 22 infectés. | `open-network` | Stratégie | 378, 407, 408, 409, 410 |
| 25 | Cat's Name | Mort effective de Camilla par un meurtrier identifié. Sa vie permet la résurrection. | `arm` | Stratégie | 373, 416 |
| 26 | Skill Hunter | Voir, questionner, obtenir une réponse et faire toucher l’empreinte en moins d’une heure. Retrait chez la victime. | `steal` | Arène, Infiltration | 98, 351, 352, 357 |
| 27 | Double Face | Marquer une page volée pour l’utiliser livre fermé ou avec une seconde page. | `bookmark` | — | 351, 352 |
| 28 | Indoor Fish | Les poissons agissent en espace clos. L’ouverture met fin à leur maintien. | `release` | — | 97 |
| 29 | Fun Fun Cloth | Envelopper la cible dans le tissu pour réduire et transporter son contenu. | `wrap` | — | 77, 99 |
| 30 | Teleport | Déplacement d’autrui observé. Distance et contraintes complètes inconnues. | `displace` | — | 106 |
| 31 | The Sun and Moon | Contact de deux marques opposées pour exploser. La mort n’est pas automatique. | `mark-sun` | — | 351, 352, 354, 355, 356 |
| 32 | Order Stamp | Tampon sur une marionnette avec tête puis ordre simple. Un cadavre réel est exclu. | `animate` | — | 352, 353, 354, 356 |
| 33 | Convert Hands | Le sens de la copie d’apparence dépend de la main utilisée. | `swap` | — | 352, 353 |
| 34 | Love Dial 6700 | Critères puis numéro à composer. Les restrictions d’appel restent applicables. | `dial` | — | 406 |
| 35 | Lovely Ghostwriter | Identité complète et données de naissance pour la prophétie d’autrui. Pas d’autoprédiction. | `predict` | — | 96, 104, 105 |
| 36 | Gallery Fake | Copie par contact, inerte dans le cas d’un humain. Ne donne pas sa capacité. | `copy-a-person` | — | 111, 352, 354, 357 |
| 37 | Black Voice | Une antenne doit rester implantée par cible, deux au maximum. | `plant-antenna` | — | 98, 226, 227, 351, 352, 357 |
| 38 | Silent Majority | Hôte et victime distincts. La poupée prépare l’attaque des serpents. | `summon` | Enquête | 369, 370, 371 |
| 39 | Battle Cantabile: Prologue | Danse et mélodie font apparaître tenue et lance. | `perform` | Arène | 227 |
| 40 | Battle Cantabile: Jupiter | Danse et mélodie matérialisent la sphère poursuivant la cible. | `perform` | Arène | 227 |
| 41 | Battle Cantabile: Metamorphosen | Conversation avec le modèle. La durée dépend du temps passé avec lui. | `transform` | — | 377, 405 |
| 42 | Blinky | Aspiration de matière admissible, exclusion des êtres vivants et constructions de Nen. | `absorb` | Arène, Infiltration | 76, 77, 228 |
| 43 | Double Machine Gun | Émission de projectiles d’aura par les doigts. | `fire` | Arène | 75, 76 |
| 44 | Ripper Cyclotron | Les rotations du bras accumulent de la puissance avant le coup. | `wind-up` | Arène | 226 |
| 45 | Pain Packer | La douleur effectivement subie alimente l’armure et la riposte. | `wear` | Arène | 228, 229 |
| 46 | Rising Sun | Libérer la chaleur correspondant à la charge de l’armure puis consommer la charge. | `ignite` | — | 229 |
| 47 | Surveillance Paper Dolls | Poser un fragment pour écouter la cible par une figurine de papier. | `plant` | Infiltration | 225 |
| 48 | Dance of the Serpent's Bite | Un fragment implanté guide les autres morceaux vers le point marqué. | `mark` | Arène | 226 |
| 49 | Nen Stitches | Les fils rapprochent les tissus sectionnés. Une suture ne régénère pas le membre. | `thread` | Arène | 55, 76 |
| 50 | Aura Projectile | Le projectile teste le Zetsu de l’élève. | `test` | — | 385, 387 |
| 51 | Needle People | Les aiguilles implantées commandent les victimes, avec de graves séquelles. | `plant-needle` | Arène, Infiltration | 328, 329, 330 |
| 52 | Enchanting Music | La musique doit être entendue pour agir sur les sens et les émotions. | `play` | Arène, Greed Island | 77, 120, 383 |
| 53 | Magical Esthetician Cookie | Invoquer Cookie. Trente minutes de Piano Massage valent huit heures de sommeil. | `summon` | Greed Island | 171, 201 |
| 54 | Body Transformation | La transformation modifie le corps et la force disponible. | `maintain-youthful-form` | — | 137, 177 |
| 55 | Hanzo Skill 4 | La conscience quitte le corps immobile pour explorer puis le réintègre. | `project` | Arène | 372, 374, 375 |
| 56 | Predator | Analyse personnelle d’une capacité pour former un prédateur spécialisé. | `analyse` | Arène | 381, 388 |
| 57 | Biohazard | L’objet animé conserve sa fonction dans la forme animale. | `animate` | Arène, Infiltration, Stratégie | 390, 391, 398 |
| 58 | Spatial Teleportation | Passage depuis une pièce fermée vers un lieu déjà visité. | `anchor` | — | 378, 379, 393 |
| 59 | Great Hiker | La qualité du poème module l’effet. Le mot de saison est facultatif. | `compose` | — | 68, 402 |
| 60 | Remote Punch | Le coup se propage par une surface continue. | `punch` | Arène, Greed Island | 325, 347 |
| 61 | Priest Staff | Matérialiser et allonger le bâton pour retenir Kanzai. La frappe contre un adversaire reste une hypothèse. | `conjure` | — | 321 |
| 62 | Three Monkeys | Chaque singe retire un sens déterminé après avoir atteint la cible. | `send-mizaru` | — | 349 |
| 63 | Snake Arm | Le bras transformé en serpents permet une attaque à distance. | `transform` | Arène | 319 |
| 64 | Bird Manipulation | Commander des oiseaux pour distribuer des messages. | `gather-flock` | — | 320 |
| 65 | Transport Portals | Transport progressif de fret par relais. Aucun saut instantané. | `open-relay` | — | 359 |
| 66 | Yomotsu Hegui | Préparation prolongée puis sacrifice dirigé vers la cible. La proximité influence la malédiction. | `prepare` | — | 389, 416 |
| 67 | Holy Chain | Le pouce accélère la guérison de son propre corps, sans ressusciter. | `heal` | Arène | 84 |
| 68 | Judgment Chain | Yeux écarlates et règle imposée au cœur. La transgression déclenche la sanction. | `plant` | — | 84, 117, 119 |
| 69 | Stealth Dolphin | Sous Emperor Time, analyser puis prêter une prise pour un usage. La consommation restitue la capacité. | `lend` | Infiltration | 361, 364, 368, 369, 388 |
| 70 | Moonlight Act | Accord volontaire sur les termes, la durée, la récompense et la sanction. | `sign` | — | 401 |
| 71 | Body and Soul | Coup et question pour obtenir une réponse. Le savoir de la cible reste la limite. | `interrogate` | Arène, Infiltration, Enquête | 390, 392, 405 |
| 72 | Bloody Mary | Une plaie fournit le sang contrôlé pour l’entrave ou la recherche. | `bleed` | Arène, Infiltration | 390, 391 |
| 73 | A Battle of Wits: LSDF | Dans la cachette, en présence de Morena, les gardes expulsent selon l’infraction. | `arm` | — | 399 |
| 74 | Damage: Sweet Home | Au moment du dégât, prise à droite et transfert par contact à gauche. | `link` | — | 399 |
| 75 | Door | Le passage physique d’un seuil orienté déclenche le transport. | `open-door` | — | 393, 394, 398, 399 |
| 76 | I’m Coming to Get You | Main droite transformée en marteau, perceuse ou hache. Tirage et dégâts du décor propres au jeu. | `transform` | Arène | 391 |
| 77 | Camilla's Guardian Coercion | Déclencheur de la coercition inconnu. Refus sans événement en simulation stricte. | `arm` | — | 375 |
| 78 | Guardian Coins | Production quotidienne. La valeur passe de 1 à 10 après dix jours et revient à 1 au transfert. | `mint` | — | 374, 390, 404 |
| 79 | Three-Lie Transformation | Mensonges successifs, blessure puis infection et avertissement. Transformation finale annoncée. | `mark` | — | 362, 385, 386 |
| 80 | Collaborative Drug Synthesis | Une collaboration est nécessaire à la synthèse. Le répertoire chimique reste ouvert. | `synthesise` | — | 375 |
| 81 | Eye-wogs | Lecture du livre puis collecte d’aura contre bonheur. Tabou non révélé. | `attach` | — | 375 |
| 82 | Desire Trap | Le désir matérialisé sert d’appât. Le satisfaire déclenche le piège. | `bait` | — | 375 |
| 83 | Diffusive Aura Smoke | Exposition progressive à la fumée, puis propagation par les sujets acquis. | `diffuse` | — | 381 |
| 84 | Are You Free? | La sollicitation se répète avant acceptation et prise de contrôle. | `solicit` | — | 360, 361, 368 |
| 85 | Room 1013 Isolation | La pièce isolée permet de sortir. Le retour conduit à une copie vide. | `isolate` | — | 374, 375, 415 |

## Concordance avec les chapitres

Les numéros servent à retrouver les scènes et les explications. Les onze renvois précédemment marqués ont été recoupés avec des descriptions des scènes. Ces sources secondaires ne remplacent pas une vérification de chaque planche. La [liste officielle de VIZ](https://www.viz.com/shonenjump/chapters/hunter-x-hunter) restreint l’accès à une partie du texte. Le relevé utilise aussi les résumés du dépôt et des sources secondaires.

- [Chapitre 343](https://voraciousdrake.wordpress.com/2026/11/04/hxh-343-recruitment/) — l’avertissement interdit l’approche et la violence. En duel, se rapprocher du point où se tenait le lanceur ou préparer une attaque représente la désobéissance. Un simple deuxième clic est insuffisant.
- [Chapitre 373](https://supercorona.wordpress.com/2021/05/22/hunter-x-hunter-chapter-373-inheritance/) — la mort de Musse relie Secret Window, Cat’s Name et Benjamin Baton.
- [Chapitre 370](https://supercorona.wordpress.com/2021/05/21/hunter-x-hunter-chapter-370-observation/) — le pantin, les quatre serpents, le drainage et le retour de malédiction.
- [Chapitre 381](https://supercorona.wordpress.com/2021/05/24/hunter-x-hunter-chapter-381-predation/) — Rihan consomme une manifestation précise et se prive de Nen pendant 48 heures.
- [Chapitre 404](https://www.hxhwiki.com/chapters/404) — la pièce passe de 1 à 10. Les paliers ultérieurs et l’éveil restent incertains.
- [Chapitre 406](https://voraciousdrake.wordpress.com/2024/11/09/hxh-406-sacred-treasures/) — Love Dial produit un numéro de 6 à 20 chiffres et donne des indications de proximité. Le simulateur choisit un numéro à six chiffres et quatre appels par jour. Le duel de Clash garde son quota réduit à deux appels. La réponse privée du combiné ne livre plus les coordonnées de l’adversaire. Ces choix et les pourcentages de l’interface sont des adaptations.
- [Chapitre 415](https://voraciousdrake.wordpress.com/2026/07/24/hxh-415-veracious-fake/) — les compteurs affichés de 365 et 700 jours sont des estimations pour une malédiction précise. Le simulateur les traite comme deux étapes successives. La durée totale n’est pas confirmée.
- [Chapitre 418](https://voraciousdrake.wordpress.com/2026/08/21/hxh-418-supposition/) et [chapitre 419](https://voraciousdrake.wordpress.com/2026/08/27/hxh-419-practice/) — dix secondes de prévision, objets libres et rayon d’environ 36 mètres. L’arène représente la divergence par une esquive. Les simulations demandent la distance au point initial et une action de clôture.

## Les onze renvois réexaminés

Les chapitres d’apparition de la technique et ceux de son emploi par un autre personnage peuvent différer. Une référence à une tentative interrompue ne confirme aucun effet sur la cible.

| Hatsu | Scène recoupée | Conséquence pour le jeu |
|---|---|---|
| Air Blow | [364, Vincent face à Bill](https://akitoshilaoshi.com/hunter-hunter-364/) | La tentative est interrompue. Aucun effacement de Nen sur le site, dans la visite ou dans Voyage. Le blocage de zone en stratégie reste une convention tactique. |
| Indoor Fish | [97, fenêtre ouverte](https://anna-movies.com/hunterhunter/manga-chapter-97) | Les blessures se manifestent à la fin de l’effet sur la victime initiale. La gravité des morsures n’est pas calculée. |
| Fun Fun Cloth | [77, Owl et la voiture](https://hunterxhunter.telepedia.net/wiki/Chapter_77), [99, Chrollo contre les Zoldyck](https://anna-movies.com/hunterhunter/manga-chapter-99) | Le porteur déplace le contenu effectivement enveloppé. Le déballage ne permet pas de substituer une autre cible. |
| Teleport | [106, Nobunaga écarté de Hisoka](https://anna-movies.com/hunterhunter/manga-chapter-106) | La cible et la destination doivent exister. Traverser un mur ou se téléporter soi-même reste hypothétique. |
| Black Voice | [98, contrôle d’un mafieux](https://anna-movies.com/hunterhunter/manga-chapter-98), [226, cible déjà manipulée](https://anna-movies.com/hunterhunter/manga-chapter-226), [226–227, autopilot](https://en-academic.com/dic.nsf/enwiki/2441503/8582261) | Une antenne par personne. L’ordre ne peut pas changer de destinataire. Le retrait met fin au lien. L’usage de Chrollo est postérieur à la première démonstration de Shalnark. |
| Ripper Cyclotron | [226, quinze rotations contre la fourmi](https://anna-movies.com/hunterhunter/manga-chapter-226) | Quinze est un exemple de charge excessive. Les seuils de quatre et sept tours ont été retirés du site. La jauge de Voyage distingue trois intensités. Dans l’Arène, un coup peut dépenser une ou deux rotations. Le déclenchement automatique à la troisième est une règle de jeu. |
| Surveillance Paper Dolls | [225, écoute de la Brigade](https://anna-movies.com/hunterhunter/manga-chapter-225) | Un fragment est posé sur la cible. La figurine reçoit ce qui a été entendu. Le moteur vérifie l’identité de la cible. |
| Magical Esthetician Cookie | [171, invocation et 201, Piano Massage](https://hissatuwaza.kill.jp/setume/hunter.htm), [201, entraînement](https://anna-movies.com/hunterhunter/manga-chapter-201) | Distinguer l’invocation du massage. Greed Island donne le bonus après trois secondes de jeu sans interruption, soit trente minutes simulées. |
| Body Transformation | [137, forme réduite](https://note.com/light_clover2567/n/nc2274d129f3b), [177, combat contre Bara](https://anna-movies.com/hunterhunter/manga-chapter-177) | La levée de la forme réduite restitue la force physique de Biscuit. Le chapitre 137 est un repère visuel, pas la révélation du mécanisme. |
| Priest Staff | [321, Saiyu retient Kanzai](https://anna-movies.com/hunterhunter/nen-ability-priest-staff-3510-1-1) | Le bâton doit être invoqué avant d’être allongé. Une frappe ne provoque plus automatiquement une blessure mortelle. |
| Bird Manipulation | [320, distribution des bulletins](https://angelsworld.blog65.fc2.com/blog-entry-481.html) | La livraison exige une volée, un pli et une destination. La surveillance reste hypothétique. |

## Couverture des variantes

- `action-matrix.spec.ts` appelle les 443 actions distinctes offertes par les 85 modules sur les branches canon et simulation. Chaque action utilise la situation initiale de son Hatsu, puis la même situation après retrait de la capacité. Ces contrôles confrontent planification et exécution. Une action refusée faute de prérequis n’est pas un parcours réussi de cette variante.
- `success.spec.ts` vérifie 321 réussites en simulation sur 84 Hatsus. Parmi elles, 307 réussissent aussi en canon et 14 exigent une hypothèse refusée en canon. Les 179 actions qui demandent une préparation supplémentaire utilisent `preparations.ts`, `variantFacts.ts` et `tableScene.ts`. Les autres produisent déjà des événements au départ.
- `expectedOutcomes.ts` fixe la séquence attendue des événements et effets. `positiveTransitions.spec.ts` vérifie des changements d’état précis. `variantRoundtrip.test.ts` rejoue les 321 parcours avec le décodage du formulaire de simulation, la planification et l’exécution en mémoire. Ces tests ne pilotent pas le navigateur.
- Les 122 autres actions comprennent 118 refus explicites, notamment des déclenchements qui ne peuvent pas être commandés manuellement. Quatre restent indéterminées. Il s’agit du troisième hibou de Secret Window et des trois actions de la Bête de Camilla (`arm`, `guess-the-conditions`, `stay-dormant`). Cette dernière est le seul module sans réussite démontrable.
- `production.test.ts` exerce les 37 contrats d’Arène des deux côtés du duel. Les contrats qui demandent une scène particulière doivent rester bloqués en duel ordinaire. `chapterInteractions.test.ts` vérifie sept comportements sur le site.
- `references.spec.ts` exécute treize scénarios avec conservation des effets pour les onze techniques ci-dessus. Il vérifie notamment les réinvocations, les substitutions de cible, les fins d’effet et les interruptions.
- `modeVariants.test.ts` soumet les techniques de la visite aux trois commandes, avec et sans objet. Il vérifie aussi les coûts en infiltration, les variantes de portée et d’héritage en stratégie et les réponses de l’enquête dans les deux langues. Un rapport de refus est une réponse valide pour une scène incompatible.
- `bayRuleAudit.test.ts` cherche un chemin vers chaque réaction des 83 exercices à cibles de Voyage, rejoue les choix et vérifie chaque issue aléatoire du dernier geste. Blinky et Bungee Gum ont des commandes distinctes. Les permutations entre plusieurs tirages successifs ne sont pas exhaustives.
- `check-nen-hatsu.mjs` exerce les quatre techniques de Greed Island en exploration et en duel. Il couvre le terrain continu ou interrompu, les interruptions en Zetsu ou par déplacement, l’épuisement des indices de divination et la récupération après une séance complète.

## Combinaisons de commandes, cibles et terrains

Depuis `apps/web`, lancer `pnpm test:nen-matrix` avec Chromium de Playwright, ou `NEN_BROWSER_CHANNEL=chrome pnpm test:nen-matrix` avec Chrome installé. Depuis `apps/greed-island`, lancer `node scripts/check-nen-hatsu.mjs`.

Le navigateur monte les composants Svelte de production dans une page isolée. La navigation et les données de page sont simulées, sans connexion à une partie réelle. Les nombres de clics, de formulaires et de tests se recoupent. Ils ne constituent pas un nombre de variantes distinctes.

| Surface | Cas vérifiés |
| --- | --- |
| Catalogue | 85 fiches dans les deux langues. 852 clics sur les commandes visibles, avec contrôle du blocage et de la sélection. Les actions cachées ne doivent pas apparaître. |
| Simulation | 321 parcours réussis avec 552 formulaires en comptant les étapes préalables. Comparaison des valeurs saisies, des valeurs de confirmation et des paramètres transmis. Little Eye utilise le même identifiant d’animal à la pose et au pilotage. |
| Visite | 6 272 clics en deux langues sur les roues spécialisées avec et sans cible physique, cible humaine, refus, In et effets à relâcher. Pour 84 profils, le contrôleur vérifie aussi trois gestes, cinq situations de visée et quatre états du monde, soit 5 040 cas. |
| Site et carte | 1 700 clics sur objet, personnage, Araignée, élément exempté ou navigation. La visite et l’arène sont incluses pour vérifier que les effets du site ne prennent pas la main. Des séquences vérifient Double Face, Chain Jail et la pièce de Zhang Lei. |
| Infiltration | 18 configurations de mission, 13 techniques, trois surfaces de contrefaçon et quatre identités. 324 parcours dans Chrome, complétés par les témoins locaux, lointains ou hors salle, les passages, le prêt, le vol et le Zetsu. |
| Chasse | 216 situations sur trois terrains. Ten et Zetsu, présence ou absence de sol identifié, mouvement, repos et seuil de dix secondes. |
| Enquête | 336 essais de panneau, avec les sept sujets, six techniques, deux langues, deux réserves d’aura et deux budgets de vie. Un deuxième clic ne doit pas facturer deux fois la même découverte. |
| Stratégie | 432 ordres dans le navigateur, avec localisation, certitude, affiliation, corps ou personnage et trois héritages. Les tests de résolution séparent aussi la connaissance du Nen de la confirmation de la cible. |
| Arène | 37 contrats, quatre zones du corps, deux côtés et quatre configurations de portée ou d’obstacle. Chain Jail est également lancée par la commande spéciale contre chacun des 40 combattants et une cible inconnue. |
| Combat | 8 074 boutons de l’arsenal des 40 combattants, des deux côtés, à proximité et à distance, en duel et en scénario préparé, en pause et en jeu. Les adversaires sont appariés par rotation. |
| Voyage | Pour les 83 exercices à cibles, exploration des états qui changent une condition ou un fait. Chaque cible est essayée après les différentes issues, avec contrôle des refus, interruptions et commandes exclusives. Les commandes particulières de Blinky et Bungee Gum gardent leurs tests dédiés. |
| Greed Island | 32 orientations depuis chaque lieu praticable, pont ouvert et fermé. 384 trajectoires continues et 672 interrompues en exploration. En duel, seules les cibles sur un sol praticable servent d’adversaire. Les huit ensembles de cartes et les quatre techniques sont contrôlés. |

Le test de stratégie appelle le traitement des ordres et ceux d’arène, de Voyage et de Greed Island appellent les commandes de jeu. Ils ne pilotent pas tous les écrans en 3D. Les situations sont regroupées par conditions observables. Les trajectoires continues, toutes les paires de combattants et les suites arbitrairement longues ne sont pas exhaustives.

Le [chapitre 351](https://mangahelpers.com/t/erinyes/releases/42463) décrit un marque-page et une page ouverte. Dans la visite, le troisième geste de la première page partage désormais son alternance de main. Au [chapitre 404](https://voraciousdrake.wordpress.com/2024/10/26/hxh-404-intent/), le changement de porteur ramène la pièce à sa valeur initiale. Le second clic du même porteur condense les dix jours observés. La durée du clic, les distances en arène et le budget de vie d’une partie sont des conventions de jeu.

## Vérifications des scénarios de réussite

Les liens suivants renvoient à des traductions commentées ou à des synthèses de chapitres.

- [Bashô, chapitre 402](https://voraciousdrake.wordpress.com/2024/10/13/hxh-402-letter/) peut purifier par la lumière. Le mot de saison renforce la prière sans être obligatoire.
- [Phinks, chapitre 226](https://anna-movies.com/hunterhunter/nen-ability-ripper-cyclotron-2099-1-1) juge quinze rotations excessives pour son adversaire. Ce nombre ne fixe pas un seuil universel.
- [Contagion, chapitre 409](https://voraciousdrake.wordpress.com/2026/09/28/hxh-409-negotiations-part-3/) demande le Oui, le baiser et un meurtre observé commis par Morena ou un membre. L’ordre est libre. Au niveau 20, le jeu enregistre l’éveil personnel sans inventer le pouvoir du membre.
- [Magical Worm, chapitre 383](https://comic-rashinban.otojiblog.com/hunterhunter-kacho-fugetsu/?PageSpeed=noscript) réserve le retour à Kacho après l’aller de Fugetsu. Dans la visite, trois secondes de soin ininterrompu de Cookie représentent les trente minutes du massage et huit heures de sommeil. Le soin ne réinitialise pas le tunnel.
- [Combo Master, chapitre 415](https://voraciousdrake.wordpress.com/2026/07/24/hxh-415-veracious-fake/) distingue les 365 jours de décodage de la malédiction de Beyond des 700 jours du contre.

## Adaptations testées

Le test `chapter-variants.spec.ts` enchaîne plusieurs actions avec conservation des effets pour Love Dial, Cross Game, Silent Majority, Combo Master et les Bêtes de Zhang Lei, Momoze et Salé-Salé. Il vérifie aussi que les deux masques de Convert Hands changent les bonnes apparences et disparaissent ensemble, et que Hanzo reprend possession de son corps après une interruption ou un rappel. Dans l’arène, le premier geste de Kalluto pose le fragment et le suivant le consomme. La portée de huit unités et les délais de récupération sont des choix de jeu.

Dans Voyage, onze secondes de drainage et dix jours de conservation d’une pièce sont condensés dans les actions du canot. Le choix de contraindre l’équipier avec la Bête de Camilla reste sans effet. Un volontaire peut aider au treuil indépendamment du Nen.

## Points de contrôle et limites

- Les [ordres aux marionnettes au chapitre 352](https://www.hxhwiki.com/chapters/352), [la mort de Camilla au chapitre 373](https://www.hxhwiki.com/chapters/373) et [l’expérience de Tserriednich au chapitre 387](https://www.hxhwiki.com/chapters/387) ont été recoupés sur des résumés.
- Le [compte rendu du chapitre 369](https://supercorona.wordpress.com/2021/05/21/hunter-x-hunter-chapter-369-limits/) distingue l’évanouissement de Kurapika d’une désactivation automatique.
- Les notices sur [Musse](https://hunterworld.tokyo/en/musse/) et [Padaille](https://xyz.stars.ne.jp/hunterguide/character-heillyfamily-padaille.html) permettent de distinguer les usages montrés des variantes ludiques.
- Les autres descriptions s’appuient principalement sur le catalogue, les références de chapitre et les fiches du dépôt. Les indications de chapitre héritées du dépôt demandent encore une vérification sur l’édition originale. Les paramètres saisis dans les simulations représentent parfois des faits déclarés par le joueur, par exemple la fermeture des yeux ou un contact.
