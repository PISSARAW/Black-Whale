# P24 · Relire les passages du catalogue avec un LLM

Le calcul ordinaire fonctionne hors ligne. Il rejoue les observations relues de `src/lib/server/theories/feasibility/llm-reviewed.json` dans le moteur existant. Les chemins ci-dessous partent de `apps/web`.

## Essayer un modèle

Utiliser un serveur compatible Chat Completions avec sortie JSON, capable de recevoir les 292 énoncés et leurs critères de vérification à chaque appel. Exemple avec un serveur local déjà démarré, en remplaçant le nom du modèle.

```sh
export BW_LLM_URL=http://127.0.0.1:8080/v1/chat/completions
export BW_LLM_MODEL=nom-du-modele
node scripts/build-theory-history.mjs --llm
```

Pour un service distant, choisir une URL HTTPS autorisée à recevoir les textes et injecter si nécessaire le secret `BW_LLM_KEY` dans l’environnement. Aucun appel par défaut. Le modèle reçoit les passages admissibles encore sans correspondance, avec leurs identifiants, et les cibles. Le texte provient du catalogue éditorial, sans lecture des planches.

La commande traite le dernier chapitre. Définir `BW_LLM_FROM=340` pour reprendre tout le catalogue. Chaque lot contient au plus 12 passages d’un même chapitre et 12 000 caractères de passages. Le plafond de cinq requêtes par défaut peut être adapté avec `BW_LLM_MAX_CALLS`. Si le plafond est insuffisant, la commande indique le nombre d’appels nécessaires avant tout envoi. Ce plafond ne limite pas le coût par jeton.

## Vérifier et intégrer

1. Dans `build/llm-preview` (ou sous `BLACK_WHALE_WEB_OUTPUT`), examiner les entrées `records` de `theory-llm-proposals.json` et les effets dans `theory-pending-review.json`. Vérifier le succès de la commande avant de lire les fichiers, qui peuvent dater d’un essai précédent.
2. Relire le passage complet pour vérifier les sujets, la chronologie, les négations et la distinction entre réalité et perception. Une citation exacte et des mots communs ne garantissent pas la justesse de l’interprétation. Les indices `context` restent sans effet sur le score. Seuls les faits reconnus et associés aux champs de la cible entrent dans le calcul.
3. Ajouter uniquement les entrées vérifiées au tableau de `llm-reviewed.json`, sans doublons. Conserver la provenance et l’empreinte. Une modification du texte ou de son rattachement invalide l’entrée.
4. Relancer `node scripts/build-theory-history.mjs` et comparer les verdicts, scores et prévisions avant revue du changement. Le mode modèle refuse `--freeze`.

## Point de départ au chapitre 420

La lecture assistée dans la session de développement a produit 33 observations sur 32 passages distincts parmi les 631 sans correspondance P23. Le connecteur HTTP a été testé avec un serveur simulé. Aucun fournisseur réel n’a traité l’ensemble du corpus.

Les 30 indices et 3 faits concernent 29 hypothèses. Les extractions passent de 55 à 58 et couvrent 53 champs distincts contre 51 auparavant. Les 292 hypothèses rejouées restent indéterminées. Les compteurs `semanticTargets` et `enriched` décrivent respectivement les cibles annotées et les enrichissements structurés par rapport à P22. Ils peuvent se recouper.
