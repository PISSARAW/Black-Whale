# Hunter Earth • registre de travail

Audit du 27 décembre 2026, base 3eba922d. Le catalogue contient 81 chapitres (340–420),
168 événements et 73 lieux. Les lieux utilisent des identifiants de pont, des accès et
des parents, sans référentiel géographique mondial. Conserver black-whale-1 comme
liaison avec Ship et Tour. Le catalogue du navire reste propriétaire de ses pièces.
Les 127 lignes du CSV HxH-lieux sont des pistes secondaires. Une ligne relative
ne localise pas nécessairement son parent. Ne pas convertir son numéro de lecture
en première apparition.

## Couverture

Les six fichiers numérotés passent en revue les chapitres 1–420. Pour 1–339,
recherche de noms et d'indices de trajet dans les résumés HxHWiki (rubrique Plot
beats incluse), pour 340–420 dans data/chapters et data/events. Un résultat
vide signifie seulement que le filtre lexical n'a rien retrouvé. Les termes
ambigus, les flashbacks et les noms absents des résumés exigent une relecture.
Les deux souvenirs de Kurapika ont leurs propres clés. Les pages des cartes
restent à contrôler dans une édition identifiée. Aucune planche vérifiée.
Une piste de carte peut aussi désigner une carte évoquée dans un dialogue.

## Compilation

Depuis packages/canon-compiler après la construction des dépendances :

```sh
pnpm exec tsx src/geography/compile.ts ../../data/geography > /tmp/earth.json
pnpm exec vitest run test/geography.spec.ts
```

Le TSV UTF-8 utilise des champs sans tabulation interne, une ligne par fiche.
Les identifiants he-NNN sont stables, indépendants du tri. Les alias séparés
par / sont consultables sans accents. Les relations héritent de la source de
leur fiche. Les textes bruts restent disponibles pour corriger les transcriptions.
Ne jamais envoyer le registre éditorial au navigateur. La projection publique
devra appliquer le plafond du lecteur à chaque propriété, y compris les alias.

PostGIS reste différé. Pour cette taille et des coordonnées encore inconnues,
le contrôle en mémoire suffit. Évaluer un index GiST quand des mesures de
requêtes par emprise le justifieront. Ne pas déclarer ces coordonnées en WGS84.
Les champs normalisés se rapportent à une image, les mètres à une origine locale.
