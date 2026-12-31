---
titre: Composants communs des pages
etage: 2
couvre:
  - apps/web/src/lib/components/*.svelte
  - apps/web/src/lib/components/*.test.ts
depend-de: [09-la-facade-web]
revu-le: 2026-12-31
empreinte: 23d9187
decisions: [adr-006]
---

# Composants communs des pages

Ouvrir `Seo.svelte` pour la composition des métadonnées d’une page,
`SocialLinks.svelte` pour les liens de l’éditeur et `SpoilerFilter.svelte` pour
le choix du dernier chapitre lu. Les commandes de la visite ont leur
[fiche propre](tour/README.md).

## Préserver la navigation sans JavaScript

Le formulaire du filtre envoie la limite à `/spoiler-limit` et conserve le chemin
localisé et la recherche dans `redirectTo`. Le serveur lit ensuite le cookie avant
de charger les données. Une simple mise à jour visuelle du compteur laisserait
les pages suivantes afficher le mauvais contenu.

## Vérifier

`SocialLinks.test.ts` contrôle les profils dans le pied de page et la page de
présentation sans JavaScript. `VerticalVideo.test.ts` vérifie le consentement avant
chargement d’un lecteur tiers et la disparition des vidéos hors limite.

[Carte de référence · La façade web](../../../../../docs/carte/09-la-facade-web.md)
