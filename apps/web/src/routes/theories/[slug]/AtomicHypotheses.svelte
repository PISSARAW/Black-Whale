<script lang="ts">
  import type { AtomicHypothesis } from '$lib/server/theories/atoms/model'
  let { points, fr }: { points: AtomicHypothesis[]; fr: boolean } = $props()
  const lang = $derived(fr ? 'fr' : 'en')
</script>

<section aria-labelledby="independent-checks">
  <h2 id="independent-checks">
    {fr ? 'Hypothèses à vérifier' : 'Hypotheses to test'} · {points.length}
  </h2>
  <p>
    {fr
      ? 'Explore Black Whale propose de vérifier chaque piste séparément. Certaines se contredisent. Le score de la fiche ne vaut pas pour chacune d’elles.'
      : 'Explore Black Whale proposes testing each idea separately. Some are competing explanations. The overall score does not apply to individual claims.'}
  </p>
  <ol>
    {#each points as point (point.id)}
      <li id={point.id}>
        <small>{fr ? 'Dès le chapitre' : 'From chapter'} {point.since}</small>
        <h3><a href={'#' + point.id}>{point.claim[lang]} <span aria-hidden="true">#</span></a></h3>
        <p><strong>{fr ? 'À vérifier' : 'Check'}</strong> · {point.test[lang]}</p>
      </li>
    {/each}
  </ol>
</section>

<style>
  ol {
    padding-inline-start: 1.75rem;
  }
  li {
    padding: 0.75rem 0;
    border-top: 1px solid var(--line-subtle);
    scroll-margin-top: 6rem;
  }
  li:target {
    outline: 2px solid currentColor;
    outline-offset: 0.25rem;
  }
  small,
  p,
  span {
    color: var(--text-secondary);
  }
  p {
    max-width: 70ch;
    margin: 0.4rem 0;
  }
  h3 {
    font-size: 1.05rem;
    margin: 0.25rem 0;
  }
  a {
    color: inherit;
    text-decoration: none;
  }
  a:hover,
  a:focus-visible {
    text-decoration: underline;
    text-underline-offset: 0.2em;
  }
</style>
