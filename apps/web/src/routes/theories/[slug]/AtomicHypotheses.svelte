<script lang="ts">
  import type { ReviewedHypothesis } from '$lib/server/theories/hypothesisReviews'
  let {
    points,
    fr,
    chapterHref,
  }: { points: ReviewedHypothesis[]; fr: boolean; chapterHref: (path: string) => string } = $props()
  const lang = $derived(fr ? 'fr' : 'en')
  const labels = {
    supported: { fr: 'Étayée', en: 'Supported' },
    contradicted: { fr: 'Contredite', en: 'Contradicted' },
    undecided: { fr: 'Indécidable', en: 'Undecided' },
  }
</script>

<section aria-labelledby="independent-checks">
  <h2 id="independent-checks">
    {fr ? 'Hypothèses confrontées au manga' : 'Hypotheses checked against the manga'} · {points.length}
  </h2>
  <p>
    {fr
      ? 'Explore Black Whale examine chaque piste séparément à votre chapitre de lecture. Un indice peut étayer une hypothèse sans la prouver. Les objections sont celles de la rédaction. Une question reste indécidable si les scènes disponibles ne permettent pas de trancher.'
      : 'Explore Black Whale checks each claim separately up to your reading limit. Evidence can support a claim without proving it. The counterarguments are our editorial assessments. A question remains undecided when available scenes cannot settle it.'}
  </p>
  <ol>
    {#each points as point (point.id)}
      <li id={point.id}>
        <small>{fr ? 'Dès le chapitre' : 'From chapter'} {point.since}</small>
        <h3><a href={'#' + point.id}>{point.claim[lang]} <span aria-hidden="true">#</span></a></h3>
        {#if point.review}
          <div class="finding">
            <strong class={point.review.verdict}>{labels[point.review.verdict][lang]}</strong>
            {#each point.review.references as ref (ref.number)}
              {#if ref.path}
                <a href={chapterHref(ref.path)}>Ch. {ref.number}</a>
              {:else if ref.number === 'volume-0'}
                <span
                  >{fr ? 'Volume 0 · Le passé de Kurapika' : 'Volume 0 · Kurapika’s Memories'}</span
                >
              {:else}
                <span>Ch. {ref.number}</span>
              {/if}
            {/each}
          </div>
          <p>{point.review.reason[lang]}</p>
          <div class="objection">
            <strong>{fr ? 'Objection ou limite' : 'Counterargument or limitation'}</strong>
            <p>{point.review.objection[lang]}</p>
          </div>
        {:else}
          <p>
            {fr
              ? 'Aucune analyse disponible à ce chapitre.'
              : 'No review available at this chapter.'}
          </p>
        {/if}
        <p><strong>{fr ? 'Critère de vérification' : 'Test'}</strong> · {point.test[lang]}</p>
      </li>
    {/each}
  </ol>
</section>

<style>
  ol {
    padding-inline-start: 1.75rem;
  }
  li {
    padding: 1rem 0;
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
  .objection {
    border-inline-start: 3px solid var(--line-subtle);
    padding-inline-start: 0.9rem;
    margin: 0.9rem 0;
  }
  .objection strong {
    font-size: 0.9rem;
  }
  .finding {
    display: flex;
    align-items: center;
    gap: 0.4rem 0.8rem;
    flex-wrap: wrap;
    font-size: 0.9rem;
    margin: 0.6rem 0;
  }
  .finding strong {
    border: 1px solid var(--line-subtle);
    border-radius: 0.4rem;
    padding: 0.15rem 0.5rem;
  }
  .supported {
    background: rgba(42, 172, 119, 0.16);
  }
  .contradicted {
    background: rgba(223, 83, 91, 0.16);
  }
  .undecided {
    background: rgba(130, 140, 165, 0.12);
  }
  a {
    color: inherit;
    text-underline-offset: 0.2em;
  }
  h3 a {
    text-decoration: none;
  }
  h3 a:hover,
  h3 a:focus-visible {
    text-decoration: underline;
  }
</style>
