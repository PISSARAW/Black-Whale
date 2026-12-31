---
titre: Métadonnées publiques et partage
etage: 2
couvre:
  - apps/web/src/lib/seo/*.ts
depend-de: [09-la-facade-web]
revu-le: 2026-12-31
empreinte: cca21a9
decisions: [adr-006]
---

# Métadonnées publiques et partage

`schema.ts` établit l’identité du site, de l’éditeur et de l’œuvre dans les données
structurées. `../components/Seo.svelte` les intègre à la page localisée.
Pour une image de résultat erronée, ouvrir `appCard.ts` et contrôler les paramètres reçus.

## Conserver la même identité

Deux langues décrivent le même éditeur. Les titres et adresses peuvent varier selon
la langue sans changer les identifiants de référence. Une carte de défi reçoit aussi
des données de l’URL. Les paramètres doivent être validés avant affichage ou reprise
du scénario. `resultShare.ts` gère le partage et ses solutions de repli.

## Vérifier

`schema.test.ts` compare les références dans les deux langues. `appCard.test.ts`
exerce les scores hors limites et l’isolation des réponses par chapitre.
`resultShare.test.ts` distingue annulation du partage et refus d’accès au presse-papiers.

[Carte de référence · La façade web](../../../../../docs/carte/09-la-facade-web.md)
