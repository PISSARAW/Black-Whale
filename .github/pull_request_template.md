## Comportement attendu

Décrire le parcours modifié, les cas limites et la preuve de non-régression.

## Revue SOLID

- [ ] Chaque module a une responsabilité identifiable. Un changement de stockage ou de rendu reste local à son adaptateur.
- [ ] Une nouvelle variante peut remplacer l’ancienne et passer les mêmes tests de contrat.
- [ ] Le métier définit les seules opérations dont il a besoin. Les dépendances concrètes sont assemblées à la frontière de l’application.

## Revue KISS

- [ ] L’action modifie une seule source de vérité. Les vues en dérivent leur état.
- [ ] Chaque abstraction répond à un besoin observé. Les cas simples ont un chemin de lecture direct.

## Vérification

- [ ] Les tests couvrent les parcours concernés et les limites de divulgation.
- [ ] Les rendus avant et après ont été comparés sur ordinateur et mobile.
