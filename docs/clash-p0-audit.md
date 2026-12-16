# Black Whale Clash — audit P0 du 16 décembre 2026

Révision de départ `19176ae`, règles `clash-combat-122`, Node 24.24.0 sous Linux.
Périmètre du P0 : simulation, entrées, replays, animations physiques et rendu du duel.
Le gameplay reste inchangé. Les essais ne couvrent ni la latence physique, ni une saison PvP, ni l'équilibrage des 780 paires.

## Horloge et réactivité

- `apps/web/src/lib/fighting/fightClock.ts` fixe le pas à 1/60 s et la mémoire des commandes à quatre pas. Ces quatre pas définissent une fenêtre de validité.
- `fightMatchRuntime.ts` accepte jusqu'à 64 entrées en attente. Il traite la file au prochain pas complet, avant la simulation. Une commande peut ensuite rester en mémoire durant une récupération.
- `apps/web/src/routes/fighting/fightingLifecycle.ts` et le runtime plafonnent le temps écoulé à 50 ms. Un blocage de 100 ms laisse donc 50 ms hors simulation. Ce choix limite le rattrapage à trois pas sur le chemin normal. Vérifier la réactivité à basse cadence avant de modifier ce plafond.
- Le pas fixe ne garantit pas 60 images affichées par seconde. Le délai jusqu'au prochain pas, le démarrage du coup et la présentation de l'image doivent être mesurés séparément.

## Simulation et replays

Premier passage sous charge concurrente avec Vitest. Le chronomètre entoure uniquement l'appel au pilote direct, y compris les diagnostics, l'enregistreur et les contrôles d'intégrité. La lecture parallèle, la création de la bande et le rendu sont hors chronomètre. Les cinq effets attendus se sont manifestés. Les deux chemins ont terminé sans erreur avec la même empreinte finale sur chaque bande produite pendant cet essai.

| Scénario            | Appels | P95 en ms | Maximum en ms | Appels > 16,67 ms |
| ------------------- | -----: | --------: | ------------: | ----------------: |
| Projectiles         |  1 200 |      5,60 |         47,47 |                13 |
| Prédiction du futur |  1 200 |     18,61 |         88,88 |                70 |
| Post-mortem         |  1 200 |      5,21 |         46,80 |                13 |
| Gardes              |  1 200 |      8,18 |         49,45 |                16 |
| Transformation      |  1 200 |      2,81 |         29,48 |                 3 |

Deuxième passage sans Vitest ni compilation concomitante. Même protocole et cinq nouveaux accords direct/replay.

| Scénario            | P95 en ms | Maximum en ms | Appels > 16,67 ms |
| ------------------- | --------: | ------------: | ----------------: |
| Projectiles         |      1,08 |          8,60 |                 0 |
| Prédiction du futur |      3,28 |         35,30 |                 2 |
| Post-mortem         |      0,79 |          5,42 |                 0 |
| Gardes              |      0,79 |         16,47 |                 0 |
| Transformation      |      0,67 |          5,97 |                 0 |

La prédiction reste la plus coûteuse dans les deux essais. Seuls deux appels sur les 6 000 du deuxième passage dépassent le budget d'une image. Le P95 indique le temps sous lequel se situent 95 % des appels. Une exécution partagée ne suffit pas à attribuer les pics à une fonction. Profiler séparément la génération des états futurs, les copies immuables et le calcul des empreintes. Garder les contrôles de replay pendant toute optimisation.

## Animations

`rosterMotionScorecard.ts` classe les 360 mouvements physiques des 40 combattants en source dédiée. Moyenne de la grille interne de présentation : 9,03/10. Ce score décrit les poses renseignées. Il ne mesure ni la fluidité perçue ni la puissance des coups.

- Quatre attaques de Chrollo (standingLight, standingHeavy, lowLight, airLight) et lowLight de Musse ne définissent aucune clé explicite du bas du corps selon cette grille. Vérifier les appuis et les transitions en vidéo avant toute modification. La posture de base peut fournir une partie du mouvement.
- Les cinq attaques lourdes de Feitan échouent au critère de pose identique aux bornes 0 et 1. Dans `feitanStrikeTimeline.ts`, le mouvement continue à 0,85 puis en récupération. Évaluer la continuité d'un geste mobile séparément du maintien statique.
- Le test `kurapikaChains.test.ts:52` attend une géométrie extrudée. Le modèle appelle la fonction commune de Tour, `chainTipKit.ts:77`, qui construit un tube fermé. Vérifier la silhouette et la présence du vide central, puis aligner le test et la spécification graphique. Ne pas modifier le modèle partagé pour satisfaire uniquement un nom de classe.

## Reproduction

Depuis la racine après installation avec pnpm 9.4.0, génération Prisma et compilation des dépendances du web :

```sh
cd apps/web
pnpm exec svelte-kit sync
node --import tsx scripts/audit-clash-p0.ts
node --import tsx scripts/report-roster-motion-scorecard.ts
pnpm exec vitest run --minWorkers=1 --maxWorkers=1 --no-isolate src/lib/fighting/{fightResponseDiagnostics,rosterMotionScorecard,kurapikaChains,fightClock,fightPerformanceStress,fightPoseClock}.test.ts src/routes/fighting/fightingLifecycle.test.ts
```

Le script P0 renvoie une erreur si un effet manque, si un lecteur ne termine pas, si une vérification échoue ou si les états finaux divergent. Les temps restent indicatifs.

## Contrôles et écarts

- 422 tests réussis sur 423 dans les sept fichiers ciblés. L'unique échec porte sur la géométrie des maillons. La suite large a été interrompue pour libérer la mémoire de compilation du banc graphique. Aucun taux de réussite global n'est déduit de cette exécution partielle.
- Le script racine `scripts/report-command-qualification.ts` nécessite la résolution de l'alias SvelteKit `$lib`. Même avec `TSX_TSCONFIG_PATH=apps/web/tsconfig.json`, le répertoire par défaut `apps/web/ui-tests/fighting-reference/reference/v122` est absent. La dernière archive numérotée, v77, est rejetée avec `invalid-replay`. Conserver cette archive historique. Constituer une référence 122 revue séparément avant de modifier les fenêtres de commandes.
- Le fichier JS principal du banc de production mesure 6 141 020 octets minifiés (1 528 243 avec gzip local). Ce chiffre concerne le banc isolé. Pour conclure sur le chargement public, mesurer les requêtes réelles de la route et le temps jusqu'au premier duel.

## Diagnostic graphique

Depuis `apps/web`, avec un exécutable Chromium compatible :

```sh
PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/tmp/chromium \
FIGHT_PERF_DIAGNOSTIC=1 FIGHT_PERF_SECONDS=8 FIGHT_PERF_WARMUP=3 \
FIGHT_PERF_SOURCEMAP=0 FIGHT_PERF_CASES=kurapika-desktop,kurapika-live \
node scripts/check-fighting-performance.mjs
```

Le mode facultatif SwiftShader utilise le processeur. Il vérifie que la scène fonctionne et fournit des échantillons. Le rapport conserve `pass=false` pour empêcher toute qualification matérielle. Le mode Metal habituel garde ses contrôles. Fenêtre de 1 280 × 900, zone de combat haute de 560 pixels, 3 s de chauffe et 8 s demandées par cas.

| Cas                                | Intervalles | Appels de dessin médians | Triangles médians | Images/s logicielles |
| ---------------------------------- | ----------: | -----------------------: | ----------------: | -------------------: |
| Arène, replay, DPR 1               |          20 |                    3 034 |           293 964 |                 2,75 |
| Banquet, direct avec effets, DPR 2 |          22 |                      724 |           331 036 |                 3,33 |

Les deux scènes se chargent. Aucune bande graphique complète n'a été vérifiée sur ces fenêtres courtes. La capture de l'arène montre un second cadrage à droite lors d'un impact. Isoler la contribution de cette vue, du public et des effets avec la même bande, la même salle et la même densité de pixels. Plusieurs facteurs varient ici. Ne pas extrapoler ces fréquences à un Mac ou un téléphone.

## Ordre proposé pour P1

1. Restaurer une référence de commandes compatible et résoudre le désaccord de géométrie avant de changer les timings.
2. Sur GPU matériel, rejouer trois fois la même séquence avec puis sans incrustation. Relever les appels de dessin, les intervalles P95/P99 et les images lentes. Critères existants : au moins 59 images/s, P95 ≤ 17,5 ms et P99 ≤ 20 ms.
3. Mesurer le délai entrée → premier pas appliqué → image visible à 30, 60 et 120 Hz, en distinguant les actions bloquées et les actions disponibles. Vérifier les replays après chaque changement.
