---
titre: Continuité des corps et des consciences
etage: 2
couvre:
  - apps/web/src/lib/identity/continuity.ts
depend-de: [03-l-identite]
revu-le: 2026-12-31
empreinte: 8722ae9
decisions: [adr-006]
---

# Continuité des corps et des consciences

`continuity.ts` définit les données que la page peut afficher pour un corps ou une
conscience. Les composants peuvent importer ces types sans charger le client de base de
données. La lecture des relations et le filtrage par chapitre appartiennent à
`../server/identity-records.ts`.

## Interpréter une période

Une fin absente signifie que le lecteur ne connaît aucune fin à ce stade. Une rupture
peut avoir déjà été publiée au-delà de son chapitre. Éviter de conclure que l’occupation
se poursuit avec certitude ou de compléter le lien depuis une autre fiche.

## Vérifier

`../server/identity-records.test.ts` vérifie l’ordre des événements par chapitre puis
par séquence. En cas de changement du contrat, contrôler aussi les intervalles qui
traversent la limite de lecture.

[Carte de référence · L’identité](../../../../../docs/carte/03-l-identite.md)
