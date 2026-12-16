# Arena P0 · Audit jouable du 16 décembre 2026

Le duel solo fonctionne jusqu’à la revanche. La priorité est de rendre le
résultat lisible et d’expliquer les commandes réellement disponibles.

## Périmètre

Code local sur main à 7ce7c9c. Site public testé séparément sur
https://exploreblackwhale.com/arena et /fr/arena. Révision déployée inconnue.
Chromium headless, SwiftShader, proxy réseau, profil vierge. Les essais tactiles
émulent un écran de téléphone dans Chromium. Ils ne valident pas Safari iOS.
Aucune modification de la production, aucune invitation envoyée.

## Observations reproductibles

1. Ouvrir Free combat, garder le duel par défaut en salle de banquet, lancer et
   entrer. La distance initiale est de 22,64 m. Presser F puis J. L'écart passe
   sous 2,5 m. Le score évolue, le duel se termine à 1–3 et un replay de 4,4 s
   de simulation apparaît. Fight again rétablit 0–0 et 22,64 m. Un second duel
   a atteint le même verdict. Aucune exception JavaScript observée.
2. Sur /fr/arena en 390 × 844 tactile, ouvrir Campagne. Fondations est accessible,
   les quatre autres missions sont verrouillées. Entrer dans Fondations et toucher
   Ruée. L'écart passe de 22,64 à 2,12 m, puis le score atteint 0–2. Essai arrêté
   avant le verdict. Aucun débordement horizontal du document. Les onze commandes
   visibles du bandeau de Nen mesurent chacune 58 × 45 pixels CSS.

## Anomalies à traiter

### Haute priorité · Verdict inaccessible en haut du panneau

Après un duel, remettre le défilement du panneau à zéro. Le titre et le score
existent dans le DOM mais sont au-dessus de la zone défilable. Le bouton de
revanche est plus bas et reste accessible par défilement. Le tableau donne la
position verticale du titre par rapport au bord supérieur du panneau en pixels
CSS, sur le même résultat redimensionné.

| Fenêtre    | Actuel | Essai local avec safe center |
| ---------- | -----: | ---------------------------: |
| 1366 × 768 |   −171 |                           40 |
| 800 × 500  |   −267 |                           40 |
| 390 × 844  |   −195 |                           40 |
| 844 × 390  |   −267 |                           40 |

Dans apps/web/src/routes/arena/arena.css, le centrage vertical de .verdict
sur un conteneur flex débordant coupe le début du contenu. L'essai temporaire
de justify-content: safe center dans le navigateur replace aussi le score à
64 px sur les quatre formats. Le code livré du jeu reste inchangé.
Critère de sortie pour P1 : titre et score visibles immédiatement, revanche
accessible au toucher et au clavier, même après ouverture du débrief.

### Priorité moyenne · Consignes tactiles et objectif

Sur téléphone, Fondations affiche ZQSD, F, clic, J, Espace et R. Le briefing
indique la victoire en trois points sans expliquer le geste de Ryu attendu.
Adapter ArenaBriefing.svelte aux commandes tactiles et au défi sélectionné.
Vérifier qu'un débutant peut identifier Ruée, Frapper, Garde et le réglage
du Ryu avant de démarrer.

## Mesures et limites

- Une navigation initiale a atteint DOMContentLoaded en 16,63 s. Le réseau
  intermédiaire et le chargement à froid influencent ce chiffre. Il ne mesure
  pas le délai avant contrôle effectif.
- Entre le clic de lancement et le briefing, deux observations de 0,96 et
  1,09 s. Le décor pouvait encore être en construction.
- Pendant le premier échange en 1366 × 768, 11 rappels requestAnimationFrame
  sur 13,45 s entre premier et dernier rappel, soit environ 0,74 intervalle/s.
  Rendu logiciel avec tests concurrents. Cette mesure ne permet pas de conclure
  sur les FPS du jeu sur GPU. La boucle limite le rattrapage à 0,2 s par image.
- À compléter sur machine de référence et téléphone physique, cinq essais à
  froid et cinq à chaud, temps jusqu'à la première action effective, médiane
  et 95e percentile des temps d'image durant 60 s. Tester séparément les cinq
  salles, le son, la souris capturée, le PvP et la compréhension par des joueurs.

## Vérification

Depuis apps/web, exécuter `pnpm exec vitest run src/lib/arena/ src/lib/combat/ --maxWorkers=2 --minWorkers=1`.
326 tests réussis dans 62 fichiers. Le script distinct test:arena-ui échoue
à la ligne 48 sur tether.player absent. Sa fixture monte FightScene de Clash
et ne visite pas /arena. Investiguer ce test séparément.

Depuis la racine, avec Chrome installé, lancer le parcours solo sur la cible choisie.

```sh
BLACK_WHALE_PRODUCTION_URL=https://exploreblackwhale.com pnpm exec playwright test -c playwright.production.config.ts arena.production.spec.ts --reporter=html
```

Le test joint arena-audit.json au rapport. Une valeur titleOffset négative
avec scrollTop nul signale le défaut. La mesure est informative tant que le
correctif n'est pas livré. Pour reproduire le banc utilisé ici, adapter le
chemin Chromium et le proxy et choisir 800 × 500 dans la configuration locale.
