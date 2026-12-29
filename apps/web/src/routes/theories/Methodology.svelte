<script lang="ts">
  import { locale } from '$lib/i18n'
  let { documentLink }: { documentLink: (path: string) => string } = $props()
  const fr = $derived($locale === 'fr')
</script>

<details class="method">
  <summary>{fr ? 'Données et méthodologie' : 'Data and methodology'}</summary>
  <a href={documentLink('/theories/feed.xml')} data-sveltekit-reload>RSS</a>
  <a href={documentLink('/theories/graph.jsonld')} data-sveltekit-reload
    >{fr ? 'Graphe de connaissances' : 'Knowledge graph'} (JSON-LD)</a
  >
  <a href={documentLink('/theories/catalog.json')} data-sveltekit-reload>API JSON</a>
  <p>
    {fr
      ? 'Les fiches résument des propositions de fans. La rédaction propose les critères de vérification. Les sources externes peuvent contenir des spoilers.'
      : 'These entries summarize fan proposals. The editorial team adds the tests. External sources may contain spoilers.'}
  </p>
  <details>
    <summary
      >{fr
        ? 'Comment lire le score de plausibilité ?'
        : 'How does the plausibility score work?'}</summary
    >
    <p>
      {fr
        ? 'Ce score éditorial ne mesure pas une probabilité. Le bilan des scènes reste vide sans indice orienté. Sinon, il part de 50. Chaque scène favorable ajoute 10 points, chaque objection en retire 10. Les lectures opposées d’une même scène s’annulent. Les éléments de contexte ne comptent pas.'
        : 'This editorial score is not a probability. The scene assessment stays blank without directional evidence. Otherwise it starts at 50. Each supporting scene adds 10 points and each objection subtracts 10. Opposing readings of one scene cancel. Context adds no points.'}
    </p>
    <p>
      {fr
        ? 'Le bilan compte chaque scène une seule fois et reste entre 10 et 90 tant que la théorie est ouverte. Une hypothèse nécessaire réfutée suffit pour obtenir 0. Il faut toutes les confirmer pour obtenir 100. Des preuves directes incompatibles suspendent le score de l’hypothèse concernée.'
        : 'Each scene counts once in this assessment. Open theories stay between 10 and 90. One refuted requirement gives 0. All claims must be confirmed for 100. Conflicting direct evidence suspends the affected claim’s score.'}
    </p>
    <p>
      {fr
        ? 'Les hypothèses centrales tiennent compte du manga, des objections, du World Model et de leurs liens. Pour les théories ouvertes, leur note et le bilan des scènes ont le même poids. Si une seule note existe, elle suffit. Le détail figure sur chaque fiche.'
        : 'Central claims reflect manga evidence, objections, the World Model and related claims. For open theories their rating and the scene assessment have equal weight. If only one exists it stands alone. Each page explains the calculation.'}
    </p>
  </details>
  <details>
    <summary
      >{fr
        ? 'Comment les théories liées évoluent-elles ?'
        : 'How do linked theories change?'}</summary
    >
    <p>
      {fr
        ? 'Une théorie ne peut dépasser le score de sa condition nécessaire la plus faible. Une condition réfutée entraîne la réfutation des théories qui en dépendent. Si une condition est indéterminée, le score reste en attente, sauf réfutation.'
        : 'A theory cannot score higher than its weakest requirement. A refuted requirement rules out dependent theories. An unresolved requirement suspends scoring unless the theory is already refuted.'}
    </p>
  </details>
</details>

<style>
  .method {
    font-size: 0.9rem;
    margin: 1rem 0;
  }
  .method > summary {
    color: var(--text-secondary);
    margin-bottom: 0.75rem;
  }
  .method a {
    display: inline-block;
    margin: 0 12px 6px 0;
    color: var(--accent-gold-bright);
  }
  .method details {
    margin: 12px 0;
  }
  .method summary {
    cursor: pointer;
  }
  .method p {
    color: var(--text-secondary);
  }
</style>
