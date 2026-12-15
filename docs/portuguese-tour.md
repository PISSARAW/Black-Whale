# Visite du Black Whale en portugais

Le [guide de visite](https://exploreblackwhale.com/pt-br/black-whale/tour) suit le préfixe du guide de lecture brésilien. Les formulations du Brésil et du Portugal renvoient à une seule réponse par question. Après publication, contrôler les liens de [l’index des sources](https://exploreblackwhale.com/pt-br/llms.txt) puis la [visite libre](https://exploreblackwhale.com/pt-br/tour?world=free). Le salon 1014 reste masqué dans les fiches avant le chapitre 363. La scène 3D peut montrer des détails plus récents. Les vidéos existantes ont des fiches en portugais.

## Suivi facultatif

| VISIBILITY_PANEL           | Portée                                           | Requêtes par fournisseur |
| -------------------------- | ------------------------------------------------ | -----------------------: |
| portuguese-tour            | Visite, carte, images et navigation              |                       12 |
| portuguese-variants        | Six formulations brésiliennes et six portugaises |                       12 |
| portuguese-countries:BR,PT | Même jeu de requêtes au Brésil et au Portugal    |                       24 |
| portuguese-countries       | Neuf marchés avec les mêmes questions            |                      108 |

Les deux premiers panels acceptent Google, Bing, OpenAI et Perplexity. La formulation d’une question ne garantit pas la localisation du répondant. Les panels par pays utilisent seulement Google et Bing. Les marchés demandés sont BR, PT, AO, MZ, CV, GW, ST, TL et GQ. Un marché refusé ou non confirmé ne permet pas de conclure à une absence dans les résultats.

Une collecte réelle peut être facturée. Exemple pour deux marchés après configuration de SERPAPI_KEY dans l’environnement et validation du budget.

```sh
VISIBILITY_PANEL=portuguese-countries:BR,PT VISIBILITY_PROVIDERS=google,bing VISIBILITY_MAX_REQUESTS=48 node scripts/visibility/collect.mjs
```

Archiver visibility-results après chaque mesure. Comparer les rapports portuguese-countries.json avec `node scripts/visibility/country-trends.mjs avant.json apres.json`. Distinguer le classement du domaine de celui du parcours lusophone. Vérifier les citations dans les réponses des IA.

## Propositions pour les communautés

La [page de partage](https://exploreblackwhale.com/pt-br/black-whale/tour/share) propose cinq formats par lien. Les textes ci-dessous sont des brouillons. Vérifier les pages publiées, les consignes des auteurs et les règles des communautés avant toute diffusion. Éviter les commentaires promotionnels et les envois en série.

### Début de la traversée

[Résumé sur la Guerre de succession et le Continent sombre](https://www.youtube.com/watch?v=uUPq-9h0j-4)

> Oi! Sou o desenvolvedor do Explore Black Whale. Pensei em uma forma de ajudar quem acompanha o seu resumo a visualizar o navio de Kakin. Fizemos uma visita em 3D pelo navegador, com um guia em português. Você acha que um passeio pelo salão do banquete ajudaria a situar os passageiros na partida? A página explica quais distâncias são estimativas. A visita livre pode revelar detalhes de capítulos posteriores.
>
> https://exploreblackwhale.com/pt-br/black-whale/tour/banquet

### Les princes et leurs gardiens

[Présentation des bêtes gardiennes de Nen](https://www.youtube.com/watch?v=F-R1cAJet90)

> Olá! Desenvolvo uma reconstrução independente da Baleia Negra. Para acompanhar uma explicação sobre as bestas guardiãs, que tal mostrar onde ficam os aposentos dos príncipes? Preparei um guia do primeiro nível com imagens, referências ao mangá e acesso à visita em português. Se fizer sentido para o seu público, fique à vontade para compartilhar a página.
>
> https://exploreblackwhale.com/pt-br/black-whale/tour/tier-1

### Demande aux modérateurs au Portugal

> Olá! Sou o criador do Explore Black Whale. Posso abrir uma discussão sobre a diferença entre a planta do navio no manga e a nossa reconstrução em 3D? Identificaria a minha ligação ao projeto e assinalaria os spoilers. Posso enviar uma prévia à moderação antes de publicar.

Conserver hors du dépôt uniquement les liens effectivement vérifiés. Le [registre de liens](arabic-community-links.md) accepte aussi les destinations en /pt-br/. Utiliser `node scripts/visibility/community-links.mjs ~/liens-pt.json` pour contrôler le relevé.
