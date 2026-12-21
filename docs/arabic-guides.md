# Guides arabes et suivi de visibilité

Le répertoire `/ar/guides` relie neuf guides aux outils existants. Les pages de destination sont en arabe. Les interfaces de jeu conservent leurs langues actuelles. Les noms arabes des 100 cartes à emplacement imposé sont des traductions éditoriales. Leur numéro fait le lien avec le catalogue français.

Les chapitres 340 à 358 sont synthétisés dans `arabicGuides/chapters.ts`. Pour 359 à 420, le texte vient de `data/reading/international/ar.json`. À chaque mise à jour, contrôler les seuils des révélations, les références et la concordance entre le HTML, les données structurées et `/ar/guides/answers.json`. Les seuils des hypothèses renvoient aux versions du registre de théories.

## Mesure P11

Le panel facultatif `arabic-guides` garde les 30 requêtes initiales dans le groupe baseline. Les 470 autres couvrent les 81 chapitres, les 14 princes et 38 sujets déclinés en sept formulations. Les requêtes sont équipondérées. Elles ne mesurent ni le trafic ni la demande réelle.

Le workflow Black Whale visibility accepte la variable de dépôt `VISIBILITY_PANEL=arabic-guides`. Le choix affecte aussi les collectes programmées si elles sont activées. Pour un essai isolé, utiliser le collecteur local avec SERPAPI_KEY déjà configurée. Chaque requête externe peut être facturée. Le mode sample en demande deux par fournisseur.

```sh
VISIBILITY_PANEL=arabic-guides VISIBILITY_PROVIDERS=google VISIBILITY_SAMPLE=true VISIBILITY_MAX_REQUESTS=2 node scripts/visibility/collect.mjs
```

Pour une campagne complète, retirer VISIBILITY_SAMPLE et prévoir 500 requêtes par fournisseur. Google et Bing ciblent le marché saoudien par défaut. Les moteurs IA suivent les citations via le rapport existant. Ils ne sont pas inclus dans le classement concurrentiel.

Dans `visibility-results`, observations.json contient le meilleur rang dans les dix premiers résultats par canal et competition.json agrège les présences par moteur. EBW regroupe le domaine principal et le sous-domaine Greed Island. Le total direct concurrent regroupe le hub, hunterexam.online et le compte X identifié. Les reprises TwStalker et BushraBook sont à part. Une requête compte au plus une fois par groupe. Un rang nul indique une absence dans les résultats organiques reçus, parfois moins de dix. Consulter failures.json et le total observé avant toute comparaison. Archiver les résultats avant la collecte suivante.
