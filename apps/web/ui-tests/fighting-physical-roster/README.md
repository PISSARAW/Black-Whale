# Clash · Qualification visuelle et jouable

Depuis `apps/web`, avec Chromium Playwright installé ou `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` défini, lancer les étapes séparément. Archiver les rapports avec le SHA, le navigateur, le système et le GPU.

## P28 · Mesures reproductibles

```sh
CLASH_VISUAL=/tmp/visual.json node scripts/check-clash-quality.mjs
CLASH_VISUAL=/tmp/roster.json node scripts/check-clash-quality.mjs --full
```

Avec `--impacts-only`, le banc calcule les poses et projections à chaque pas et ne soumet au GPU que les deux impacts. Le p95 est alors désactivé.

Le contrôle court couvre trois attaquants. Le contrôle complet en couvre 40, chacun face au combattant situé 13 places plus loin dans la liste circulaire. Chaque scénario répète un léger puis un lourd en 640 × 360 et 360 × 640, avec et sans effets de concentration du Nen. Le sens et le choix de Ko ou Ryu alternent entre attaquants.

- Le contrôle échoue si les empreintes des pas divergent, si le rendu modifie le combat, si WebGL signale une erreur, si les deux impacts ou réactions manquent, si les volumes centraux se chevauchent ou si la tête, le torse ou le bassin sortent du cadre du banc.
- Examiner aussi `flags` par pas et par côté. Les seuils de tri sont provisoires. On signale un déplacement horizontal du même pied au sol supérieur à 0,025 unité, une rotation du buste supérieure à 45°, un déplacement de racine supérieur à 0,25 unité ou une distance de contact supérieure à 0,15 unité. Une poussée volontaire ou la longueur d’un accessoire peuvent expliquer un signal. Une valeur nulle de glissement JSON (`null`) indique un appui non comparable.
- `p95` mesure en millisecondes la préparation et la soumission CPU du rendu instrumenté. Le GPU peut terminer plus tard. Mesurer aussi la cadence dans le jeu sur appareil réel.

Ouvrir `compare.html` dans un navigateur. Charger deux captures locales du même replay, coupées au même pas initial. Avancer par intervalles de 1/60 s jusqu’aux pas signalés et vérifier le contact, le transfert du poids et la reprise de garde. La durée commune limite le curseur. La précision dépend de la cadence des captures.

## P29 · Couverture et décision

```sh
CLASH_MATRIX=/tmp/matrix.json node_modules/.bin/vitest run src/lib/fighting/clashQualification.test.ts
node_modules/.bin/vitest run --maxWorkers=1 --minWorkers=1 scripts/clash-review.test.mjs src/lib/fighting/{fightReplay*,fightPhase*,balanceAudit,signatureCombos*,duelCombo*,pvp/*,fightStandingMotion,fightAttackSupport,fightMotionDiagnostics,fightSurfaceContact,projectileResources,combatCamera}.test.ts
```

La matrice contrôle la reprise de garde en coin sur léger debout et bas, dans les deux sens pour 780 paires hors miroirs. Elle vérifie aussi la présence des conseils de réponse en français et anglais. Ces 3 120 échanges ne couvrent pas les duels complets ni tous les coups dans chaque paire.

Avant validation externe, consigner pour chaque essai le SHA, l’appareil, la résolution, le replay, le pas et le résultat observé.

- [ ] Rejouer une chaîne et un contre sur ordinateur et téléphone physiques. Mesurer les temps d’image à froid et après plusieurs manches.
- [ ] Comparer les captures avant et après sur les alertes et contrôler la caméra de jeu, les extrémités, les projectiles et les effets complets.
- [ ] Vérifier à deux clients distants la reconnexion, les corrections de position et le replay commun.
- [ ] Faire jouer des personnes extérieures sans aide. Leur demander qui a touché, quand elles peuvent agir et de reproduire la suite. Documenter les erreurs et rejouer les cas corrigés.

## Relevé initial sur la base de la PR 193

Sous Chromium avec rendu logiciel, les 160 variantes de `--full --impacts-only` passent les contrôles bloquants. Les alertes sont identiques dans les quatre variantes de chaque duel. Sur les 40 séquences distinctes, les mesures signalent 294 déplacements du pied le plus bas, 16 déplacements rapides de racine et aucune rotation du buste supérieure à 45°. Un appui au ras du sol peut aussi être en train de glisser volontairement sous une poussée.

Les 26 écarts ci-dessous dépassent le seuil de tri sur 80 frappes. Examiner d’abord le point choisi par la sonde, en particulier pour les techniques à distance, puis vérifier le contact visible. Le tableau est trié par distance décroissante en unités de scène.

| Attaquant  | Adversaire   | Pas | Écart |
| ---------- | ------------ | --: | ----: |
| luini      | hisoka       |  23 | 1,390 |
| beyond     | feitan       |  27 | 1,235 |
| gel        | yokotani     |  23 | 0,899 |
| bonolenov  | lynch        |  13 | 0,677 |
| benjamin   | hinrigh      |  26 | 0,592 |
| yokotani   | illumi       |  12 | 0,566 |
| voconte    | machi        |  24 | 0,529 |
| gel        | yokotani     |  12 | 0,513 |
| shizuku    | luini        |  25 | 0,488 |
| cluck      | tserriednich |  11 | 0,356 |
| zakuro     | musse        |  23 | 0,340 |
| kurapika   | kalluto      |  23 | 0,331 |
| halkenburg | voconte      |  26 | 0,320 |
| bonolenov  | lynch        |  25 | 0,318 |
| franklin   | basho        |  27 | 0,294 |
| cluck      | tserriednich |  23 | 0,264 |
| melody     | padaille     |  23 | 0,260 |
| longhi     | saiyu        |  23 | 0,253 |
| voconte    | machi        |  12 | 0,223 |
| luini      | hisoka       |  12 | 0,208 |
| theta      | rihan        |  23 | 0,205 |
| hanzo      | beyond       |  21 | 0,193 |
| kalluto    | gel          |  22 | 0,192 |
| hisoka     | bonolenov    |  22 | 0,170 |
| hinrigh    | bill         |  23 | 0,168 |
| padaille   | biscuit      |  26 | 0,161 |
