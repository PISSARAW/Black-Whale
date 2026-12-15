# P11 — Perception du Nen dans la visite

## Essai dans le passage central

1. Ouvrir `/fr/tour?world=free&space=tier-4-central-passage` puis le panneau **Nen**.
2. Activer **Ten**, puis **Ren** près de la foule. Les passagers à moins de six mètres dans la même salle se crispent. L'intensité de Ren varie avec la réserve.
3. Revenir à **Ten**, activer **Gyo** puis **En**. Refermer le panneau. Le cadran tourne avec la caméra. Chaque point représente un contact, les flèches indiquent une différence de hauteur supérieure à 65 cm. Le nombre varie au passage des voyageurs.
4. Désactiver Gyo puis le réactiver. La trace de Ren reste dans la salle pendant 90 secondes de simulation. Une application de Shu laisse aussi une trace sur le lieu d'application. Les traces locales survivent au rechargement de la sauvegarde, avec une limite de 32 traces. La visite canonique reste en lecture seule.

![Cadran En et trace de Ren sur mobile](boat-p11-mobile.png)

## Ce que la simulation distingue

- **En** tient compte de la hauteur sur le pont actif. Le cadran retient les 32 contacts les plus proches et indique le total. La foule fournit des contacts anonymes à partir des figurants rendus. Elle ne modifie ni les données du World Model ni les résultats de la carte.
- **Zetsu** masque la signature d'aura. Un corps dans le En d'un observateur peut encore attirer son attention. La vigilance progresse sur trois niveaux. Après une perte de contact, l'observateur utilise Gyo et balaie du regard la dernière position détectée pendant quatre à huit secondes. Il reste sur son trajet habituel.
- **Pression** ajoute un signal sonore et une pulsation visuelle quand un personnage proche manifeste Ren dans la salle. Une brève vibration dépend de la prise en charge du navigateur et d'une interaction récente. Le réglage de mouvements réduits neutralise les nouvelles pulsations et la vibration.
- **Bêtes gardiennes** surveillent leur pièce, s'orientent vers une aura manifeste proche et oscillent si elles flottent. Les formes portées restent attachées. Aucun pouvoir inédit n'est attribué à une bête.
- **Chronologie** reprend les personnages disponibles dans le mode de positionnement P10. Les traces locales sont isolées par événement, chapitre et limite de lecture. Les cadrages manga et les concerts conservent leur mise en scène.

## Validation

Le contrôle Chromium en qualité réduite a couvert Ten, Ren, Gyo et En avec la foule, aux formats 920 × 620 et 390 × 844. La capture montre la visite mobile avec une trace et trois présences. Le nombre de contacts dépend du moment de la capture. PostgreSQL était indisponible localement. Les réactions des gardes et des bêtes sont couvertes par des tests de logique et restent à vérifier visuellement avec les personnages du catalogue.
