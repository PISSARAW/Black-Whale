# Black Whale — dossier d’architecture

**État examiné le 6 décembre 2026.** Copie de travail de `codex/roster-production-release`, basée sur `a7d12b0d80843efd367a4e0f8d2547e24d635042`. Le dépôt local contenait des changements en cours. Les cartes incluent le code présent, notamment les ajouts cinéma et média hors commit. La carte d’ensemble et l’[inventaire par chemin](inventaire.txt) ont été actualisés le 7 décembre 2026. Les dossiers d’audit conservent leurs constats du 6 décembre.

## Carte d’ensemble

Black Whale réunit une archive narrative, une visite 3D du navire, des modes jouables et une chaîne de production audiovisuelle. Deux applications SvelteKit partagent le modèle métier et PostgreSQL. Le web assemble les projections et exécute certains modes dans le navigateur. Les services de simulation et de compétition ont des mécanismes de persistance distincts. Clash et Arena ont des arbitres distincts et partagent une partie de leurs données de coups et du Nen. Les rigs et scènes du Tour relient plusieurs modes et démos.

```mermaid
flowchart LR
    DATA[Catalogue éditorial JSON] --> CONTRACTS[Contrats et validation]
    CONTRACTS --> COMPILER[Compilateur du canon]
    ABILITIES[Modules de capacités] --> COMPILER
    COMPILER --> DB[(PostgreSQL)]
    COMPILER --> GENERATED[Registres TypeScript générés]
    DATA --> WEB[Web public SvelteKit]
    DB <--> ADMIN[Back-office SvelteKit]
    DB --> CANON[Moteur canon et projections]
    CANON --> WEB
    CANON --> SIM[Branches et simulation]
    ABILITIES --> NEN[Moteur Nen]
    NEN --> SIM
    SIM <--> DB
    SIM --> WEB
    GENERATED --> WEB
    WEB --> BROWSER[Navigateur, archive et modes]
    BROWSER <-->|HTTP et SSE Clash| PVP[Services PvP en mémoire]
    PVP --> FILES[Volume Clash des compétitions et saisons]
    OLLAMA[Ollama facultatif] --> WEB
    TOUR[Scène et rigs du Tour] --> BROWSER
    TOUR --> MEDIA[Démos et production média]
    MEDIA --> STATIC[Médias publiés]
    STATIC --> WEB
```

Les flèches représentent des flux de données ou de commandes. Les détails d’exécution et de persistance sont dans les cartes ci-dessous.

## Parcours de lecture

| Carte                                                 | Pour retrouver                                                                                                   |
| ----------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| [Applications web et admin](applications.md)          | SSR, langues, spoilers, recherche, archive, carte 2D, visite, autres modes, cinéma, authentification et édition. |
| [Combat et services réseau](combat.md)                | Entrées et frames, rendu, Clash, Arena 3D, replays, PvP, rollback, compétition et Qwen.                          |
| [Packages et données](donnees-et-moteurs.md)          | Graphe des neuf packages, schéma SQL, validation, compilations, projection canon, Nen et simulation.             |
| [Exploitation](exploitation.md)                       | Vite/Turbo, conteneurs, CI/CD, inférence, sauvegarde, restauration et couverture des checks.                     |
| [Médias et outils](medias-et-outils.md)               | Projets de films, fixtures visuelles, scripts, rigs et chaîne de rendu.                                          |
| [Index des routes](routes.md)                         | Chaque entrée SvelteKit, son fichier, ses verbes exportés et actions.                                            |
| [Inventaire par chemin et statut Git](inventaire.txt) | Chaque fichier versionné ou non ignoré visible lors du relevé.                                                   |

## Équipe de revue

Les [cinq missions d’architecture web et leurs dossiers de recherche](expertises/README.md) complètent cette cartographie pour la revue de Black Whale. Le [plan issu de leur audit croisé](audit/README.md) rassemble les constats et les priorités de livraison.

## Décisions à instruire

| Sujet                  | Ce que montre le code                                                                                                                                                                                            | Question à trancher                                                                                           |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Autorité du canon      | Les parcours croisent JSON embarqué, JSON relu sur disque, projections SQL et écritures éditoriales directes. Le service filtre les réponses selon la révision du canon publiée en SQL.                          | Quelle source fait foi par entité et comment publier ou invalider une modification ?                          |
| Simulation persistée   | La projection mémoire avance avant l’écriture SQL du pas. Les branches ont des événements et des snapshots réhydratables.                                                                                        | Quelle garantie d’atomicité et de concurrence faut-il par branche, et comment reprendre après échec ?         |
| Persistance de Clash   | Les salons actifs résident en mémoire. Compose conserve les fichiers de compétition et de saison dans le volume `clash_data`.                                                                                    | Quels états doivent survivre au redéploiement et quels objectifs fixent la topologie multi-instance ?         |
| Contrat Clash/Arena    | Les deux arbitres divergent sur espace, formats et replays. Arena adapte des movesets et règles Nen de Clash. Clash exige son ruleset courant à l’import.                                                        | Quel noyau partager et quelles compatibilités garantir aux replays et traces existants ?                      |
| Visibilité et spoilers | Les projections SSE de Clash filtrent côté serveur. Le transport expérimental de rollback est désactivé sur le web. Le cinéma applique la limite aux pages, au flux RSS et aux sous-titres servis par une route. | Quelles données peuvent franchir chaque frontière réseau ou éditoriale ?                                      |
| Reproductibilité média | Les démos utilisent des entrées Vite, pilotes Chromium, scripts Python, FFmpeg et parfois sources vocales/poids locaux. Une part des sources est hors commit.                                                    | Quels films requièrent un pipeline reproductible et quels artefacts sources doivent accompagner une version ? |

## Périmètre du relevé

- L’en-tête de l’inventaire indique le nombre de fichiers présents, non suivis et supprimés au moment du relevé. Les sources, tests, configurations, documents et ressources versionnées sont relevés à l’unité. L’analyse fonctionnelle est organisée par sous-système, point d’entrée et flux.
- Les dépendances installées, compilations locales, exports ignorés, secrets et dumps privés sont hors périmètre. Les binaires sont inventoriés comme ressources. Les cartes décrivent l’infrastructure déclarée par le dépôt, sans mesure live de l’environnement déployé.
- Les [ADR et cartes historiques](../README.md) demeurent des références pour les intentions. La lecture du code a notamment constaté que l’Arène est aussi accessible en PvP et que le ruleset de replay Clash a évolué depuis les descriptions historiques.

## Vérifications exécutées

| Vérification              | Résultat dans cette copie de travail                                                                                                                           |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Packages                  | 1 522 tests réussis dans 48 fichiers.                                                                                                                          |
| Admin                     | 35 tests réussis dans cinq fichiers.                                                                                                                           |
| Rollback Clash            | 92 tests réussis. Les 40 scénarios de la suite longue sont désactivés sans `ROLLBACK_LONG=1`.                                                                  |
| Canon et génération Hatsu | `canon-lint` réussi. Le contrôle Hatsu a confirmé 85 profils, 85 manifestes, 85 présentations et 37 contrats d’arène avec la condition Node `development`.     |
| Documentation             | Les liens du dossier et son inventaire ont été contrôlés. `pnpm doc-lint` passe depuis que les exports locaux de `output/` sont exclus du relevé documentaire. |

Le relevé des migrations, des flux de déploiement, des sauvegardes et de la production média est statique. Les tests E2E, la suite web complète et les vérifications live de production restent hors exécution de cette revue.
