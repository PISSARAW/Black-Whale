---
titre: Résolution de l’identité
etage: 2
couvre:
  - packages/canon-engine/src/identity/*.ts
depend-de: [03-l-identite, 08-le-spoiler]
revu-le: 2026-12-31
empreinte: 1cb6981
decisions: [adr-006]
---

# Qui occupe ce corps

**Promet** de distinguer l’occupant, le propriétaire d’origine et le personnage reconnu par les témoins.
**Refuse** de déduire une occupation de la seule apparence.
**Entrée publique** — [IdentityEngine](index.ts), réexporté par [le moteur canonique](../index.ts).
**Carte** — [L’identité](../../../../docs/carte/03-l-identite.md).

`resolveIdentity` part d’un corps et d’un événement. `findBodyOf` part de la conscience.
Dans le premier sens, une apparence active influe sur `perceivedAs`.
Seule une conscience présente dont l’origine diffère du propriétaire rend `isDissonant` vrai.
[Le convertisseur](mapping.ts) traduit les lignes de stockage en objets du domaine.

[Les tests d’identité](../../test/identity-engine.spec.ts) isolent ces cas avec
« reports an empty body as perceived by its original owner » et
« ignores an occupancy that has already ended ».
